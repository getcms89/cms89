import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileModule, createTestDom } from './helpers/svelte.js';
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));
const sources = ['a', 'b', 'c'].map((letter) => '/media/images/' + letter.repeat(64) + '.png');
const items = sources.map((src, index) => ({
    id: src.split('/').at(-1),
    kind: 'image',
    name: 'Photo ' + (index + 1),
    src,
    width: 1200,
    height: 800,
    bytes: 4200,
    mimeType: 'image/png',
    folderId: null,
    createdAt: '2026-01-01T12:00:00Z',
    usages: [],
}));
let compiled, dom, window, api;
const mounted = new Set();
function button(target, label) {
    const node = [...target.querySelectorAll('button')].find(
        (node) => node.getAttribute('aria-label') === label || node.textContent.trim() === label,
    );
    assert.ok(node, 'Button exists: ' + label);
    return node;
}
function mount({
    document = { type: 'doc', version: 1, content: [{ type: 'paragraph' }] },
    config = {},
    index = null,
    range = { from: 1, to: 1 },
    validateDocument,
} = {}) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    let closed = 0;
    const media = {
        list: async () => ({ items, total: items.length, offset: 0 }),
        folders: async () => [],
        item: async (id) => items.find((item) => item.id === id),
    };
    const result = api.mountGallery(target, {
        document,
        media,
        config,
        index,
        range,
        onclose: () => {
            closed++;
        },
        ...(validateDocument ? { validateDocument } : {}),
    });
    const handle = {
        ...result,
        target,
        get closed() {
            return closed;
        },
    };
    mounted.add(handle);
    return handle;
}
before(async () => {
    compiled = await compileModule({
        source: [
            "import {mount,unmount,flushSync} from 'svelte';",
            "import GalleryDialog from '/frontend/cms/GalleryDialog.svelte';",
            "import {createEditor} from '/frontend/editor/core/create-editor.js';",
            "export function mountGallery(target,props){const element=document.createElement('div');target.append(element);const editor=createEditor({element,document:props.document});const component=mount(GalleryDialog,{target,props:{...props,editor}});flushSync();return {editor,destroy:async()=>{await unmount(component);editor.destroy();}};}",
        ].join('\n'),
    });
    dom = createTestDom('https://cms.test/admin/editor/new');
    window = dom.window;
    api = await compiled.load();
});
afterEach(async () => {
    for (const item of mounted) {
        await item.destroy();
        item.target.remove();
    }
    mounted.clear();
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await compiled?.cleanup();
    }
});
test('one library visit selects several images, then order and presentation commit as one editor change', async () => {
    const item = mount();
    await settle();
    button(item.target, 'Choose Photo 1').click();
    button(item.target, 'Choose Photo 2').click();
    await settle();
    button(item.target, 'Add 2 images').click();
    await settle();
    assert.equal(item.target.querySelectorAll('.gallery-editor-images>li').length, 2);
    const first = item.target.querySelector('.gallery-editor-images input');
    first.value = 'A mountain';
    first.dispatchEvent(new window.Event('input', { bubbles: true }));
    const caption = item.target.querySelectorAll('.gallery-editor-images input')[1];
    caption.value = 'A memorable day';
    caption.dispatchEvent(new window.Event('input', { bubbles: true }));
    button(item.target, 'Move image 1 later').click();
    await settle();
    const layout = item.target.querySelector('.gallery-editor-options select');
    layout.value = 'slideshow';
    assert.equal(layout.value, 'slideshow');
    layout.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    button(item.target, 'Insert gallery').click();
    await settle();
    assert.equal(item.closed, 1);
    const gallery = item.editor.getJSON().content[0];
    assert.equal(gallery.type, 'gallery');
    assert.equal(gallery.attrs.layout, 'slideshow');
    assert.deepEqual(
        gallery.attrs.images.map((image) => image.src),
        [sources[1], sources[0]],
    );
    assert.equal(gallery.attrs.images[1].alt, 'A mountain');
    assert.equal(gallery.attrs.images[1].caption, 'A memorable day');
    assert.equal(item.target.querySelector('iframe'), null);
    item.editor.commands.undo();
    assert.equal(item.editor.getJSON().content[0].type, 'paragraph');
});
test('cancelling a new gallery preserves its slash text and local image choices never modify the document', async () => {
    const document = {
        type: 'doc',
        version: 1,
        content: [{ type: 'paragraph', content: [{ type: 'text', text: '/gallery' }] }],
    };
    const item = mount({ document, range: { from: 1, to: 9 } });
    await settle();
    button(item.target, 'Choose Photo 1').click();
    await settle();
    button(item.target, 'Add 1 image').click();
    await settle();
    assert.equal(item.editor.getText(), '/gallery');
    button(item.target.querySelector('.gallery-editor-dialog'), 'Cancel').click();
    await settle();
    assert.equal(item.closed, 1);
    assert.equal(item.editor.getText(), '/gallery');
});
test('host document limits reject the gallery without changing document or dismissing settings', async () => {
    const item = mount({ validateDocument: () => false });
    await settle();
    button(item.target, 'Choose Photo 1').click();
    await settle();
    button(item.target, 'Add 1 image').click();
    await settle();
    button(item.target, 'Insert gallery').click();
    await settle();
    assert.equal(item.closed, 0);
    assert.equal(item.editor.getJSON().content[0].type, 'paragraph');
    assert.match(item.target.querySelector('[role=alert]').textContent, /size limit/);
});
test('saving unchanged local settings closes without adding an undo step', async () => {
    const attrs = { images: [{ src: sources[0], alt: '', caption: '' }], layout: 'grid', columns: 3, lightbox: true };
    const item = mount({ document: { type: 'doc', version: 1, content: [{ type: 'gallery', attrs }] }, index: 0 });
    await settle();
    button(item.target, 'Save gallery').click();
    await settle();
    assert.equal(item.closed, 1);
    assert.equal(item.editor.can().undo(), false);
});
test('returning from the gallery library cannot overwrite a replaced gallery', async () => {
    const attrs = { images: [{ src: sources[0], alt: '', caption: '' }], layout: 'grid', columns: 3, lightbox: true };
    const item = mount({
        document: { type: 'doc', version: 1, content: [{ type: 'gallery', attrs }] },
        index: 0,
        config: { galleryLibraryUrl: '/galleries' },
    });
    await settle();
    button(item.target, 'Save as reusable gallery').click();
    await settle();
    item.editor.commands.setContent({ type: 'doc', content: [{ type: 'gallery', attrs: { ...attrs, columns: 4 } }] });
    button(item.target, 'Create a page-only gallery').click();
    await settle();
    button(item.target, 'Save gallery').click();
    await settle();
    assert.equal(item.editor.getJSON().content[0].attrs.columns, 4);
    assert.equal(item.closed, 0);
    assert.match(item.target.querySelector('[role=alert]').textContent, /changed/);
});
