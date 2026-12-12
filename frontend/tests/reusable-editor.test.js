import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileModule, createTestDom } from './helpers/svelte.js';
import { insertBlock, insertChoices } from './helpers/editor.js';

const paragraph = (text) => ({ type: 'paragraph', ...(text ? { content: [{ type: 'text', text }] } : {}) });
const documentWith = (text) => ({ version: 1, type: 'doc', content: [paragraph(text)] });
const handles = new Set();
const sideEffects = { fetch: 0, storage: 0, history: 0 };
const activeListeners = new Map();
let window, mountEditor, compiled, dom;

const installGlobal = (name, value) => dom.install(name, value);
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
function key(element, key, options = {}) {
    const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options });
    element.dispatchEvent(event);
    return event;
}
function createEditor(options = {}) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    let engine;
    const changes = [];
    const api = mountEditor(target, {
        initialDocument: documentWith(''),
        onChange: (value) => changes.push(value),
        onReady: (value) => {
            engine = value;
        },
        ...options,
    });
    assert.ok(engine, 'mountEditor initializes the editing engine synchronously');
    const handle = { api, target, engine, changes };
    handles.add(handle);
    return handle;
}
async function destroy(handle) {
    await handle.api.destroy();
    handles.delete(handle);
    await settle();
    assert.equal(handle.engine.isDestroyed, true);
    assert.equal(handle.target.querySelector('.rich-text-editor'), null);
    handle.target.remove();
}
// Happy DOM supplies DOM events, not a browser's native contenteditable input.
// Feed text through the registered handler, then the engine's normal transaction.
async function type(handle, text) {
    handle.engine.commands.focus();
    await settle();
    for (const char of text) {
        const { view, state } = handle.engine;
        const { from, to } = state.selection;
        const handled = view.someProp('handleTextInput', (handler) => handler(view, from, to, char));
        if (!handled) view.dispatch(state.tr.insertText(char, from, to));
    }
    await settle();
}

before(async () => {
    compiled = await compileModule({ entry: 'frontend/editor/index.js' });
    dom = createTestDom('https://embedding.test/workspace');
    window = dom.window;
    const noFetch = () => {
        sideEffects.fetch++;
        throw new Error('Reusable editor attempted HTTP');
    };
    installGlobal('fetch', noFetch);
    window.fetch = noFetch;
    window.Storage.prototype.setItem = () => {
        sideEffects.storage++;
        throw new Error('Reusable editor wrote storage');
    };
    for (const name of ['pushState', 'replaceState']) {
        window.history[name] = () => {
            sideEffects.history++;
            throw new Error('Reusable editor changed history');
        };
    }
    const add = window.addEventListener.bind(window);
    const remove = window.removeEventListener.bind(window);
    window.addEventListener = (type, listener, options) => {
        if (!activeListeners.has(type)) activeListeners.set(type, new Set());
        activeListeners.get(type).add(listener);
        return add(type, listener, options);
    };
    window.removeEventListener = (type, listener, options) => {
        activeListeners.get(type)?.delete(listener);
        return remove(type, listener, options);
    };

    // Importing the public entry must not auto-mount any CMS data attributes.
    window.document.body.innerHTML = '<div data-editor-config></div><div data-media-config></div>';
    const before = window.document.body.innerHTML;
    ({ mountEditor } = await compiled.load());
    assert.equal(window.document.body.innerHTML, before);
    assert.deepEqual(sideEffects, { fetch: 0, storage: 0, history: 0 });
    window.document.body.innerHTML = '';
});

afterEach(async () => {
    for (const handle of [...handles]) await destroy(handle);
    assert.deepEqual(sideEffects, { fetch: 0, storage: 0, history: 0 });
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await compiled?.cleanup();
    }
});

test('two mounted editors type and format independently, with unique accessible IDs', async () => {
    const first = createEditor({ initialDocument: documentWith('First') });
    const second = createEditor({ initialDocument: documentWith('Second') });
    const secondChanges = second.changes.length;
    first.engine.commands.setTextSelection(6);
    await type(first, ' :rocket:');
    assert.equal(first.api.getDocument().content[0].content[0].text, 'First 🚀');
    assert.equal(second.api.getDocument().content[0].content[0].text, 'Second');
    first.engine.commands.setTextSelection({ from: 1, to: 6 });
    first.engine.commands.focus();
    await settle();
    key(first.engine.view.dom, 'b', { ctrlKey: true, code: 'KeyB' });
    await settle();
    assert.equal(first.api.getDocument().content[0].content[0].marks[0].type, 'bold');
    assert.equal(second.api.getDocument().content[0].content[0].marks, undefined);
    assert.ok(first.changes.length > 0);
    assert.equal(second.changes.length, secondChanges);
    const ids = [...window.document.querySelectorAll('[id]')].map((element) => element.id);
    assert.ok(ids.length >= 2);
    assert.equal(new Set(ids).size, ids.length);
});

test('focus and selection keep a saved media-only document unchanged while edits still add a writing paragraph', async () => {
    const image = { type: 'image', attrs: { src: '/media/images/' + 'a'.repeat(64) + '.png', alt: 'Entrance' } };
    const initialDocument = { version: 1, type: 'doc', content: [image] };
    const first = createEditor({ initialDocument });
    const second = createEditor({ initialDocument });
    await settle();
    const untouched = first.api.getDocument();
    const changes = first.changes.length;
    first.engine.view.focus();
    first.engine.commands.setNodeSelection(0);
    second.engine.view.focus();
    await settle();
    assert.deepEqual(first.api.getDocument(), untouched);
    assert.equal(first.changes.length, changes);
    assert.deepEqual(
        untouched.content.map((block) => block.type),
        ['image'],
    );

    first.engine.view.focus();
    key(first.engine.view.dom, 'Enter', { code: 'Enter' });
    await type(first, 'More information');
    assert.deepEqual(
        first.api.getDocument().content.map((block) => block.type),
        ['image', 'paragraph'],
    );
    assert.equal(first.api.getDocument().content[1].content[0].text, 'More information');

    second.engine.commands.setNodeSelection(0);
    second.engine.commands.updateAttributes('image', { caption: 'West entrance' });
    assert.deepEqual(
        second.api.getDocument().content.map((block) => block.type),
        ['image', 'paragraph'],
    );
    assert.equal(second.api.getDocument().content[0].attrs.caption, 'West entrance');
});

test('emoji keyboard completion uses the mounted popup and remains local to its editor', async () => {
    const first = createEditor();
    const second = createEditor({ initialDocument: documentWith('Untouched') });
    first.engine.commands.setTextSelection(1);
    await type(first, ':smi');
    const popup = window.document.querySelector('.emoji-picker');
    assert.ok(popup);
    const selected = popup.querySelector('[role=option][aria-selected=true]');
    assert.ok(selected);
    const glyph = selected.querySelector('.emoji-picker-glyph').textContent;
    assert.equal(first.engine.view.dom.getAttribute('aria-activedescendant'), selected.id);
    const event = key(first.engine.view.dom, 'Tab', { code: 'Tab' });
    assert.equal(event.defaultPrevented, true);
    await settle();
    assert.equal(first.api.getDocument().content[0].content[0].text, glyph);
    assert.equal(window.document.querySelector('.emoji-picker'), null);
    assert.equal(second.api.getDocument().content[0].content[0].text, 'Untouched');
});

test('host document updates, readonly state and focus use the public API', async () => {
    const handle = createEditor({ initialDocument: documentWith('Before') });
    const external = documentWith('Host update');
    handle.api.setDocument(external);
    await settle();
    assert.equal(handle.api.getDocument().content[0].content[0].text, 'Host update');
    handle.api.setEditable(false);
    await settle();
    assert.equal(handle.engine.isEditable, false);
    assert.equal(handle.engine.view.dom.getAttribute('contenteditable'), 'false');
    assert.equal(handle.target.querySelector('button[aria-label="Bold"]').disabled, true);
    handle.api.setEditable(true);
    handle.api.focus();
    await settle();
    assert.equal(handle.engine.isEditable, true);
    assert.equal(window.document.activeElement, handle.engine.view.dom);
    const readonly = createEditor({ editable: false });
    assert.equal(readonly.engine.isEditable, false);
    readonly.api.setEditable(true);
    await settle();
    assert.equal(readonly.engine.isEditable, true);
    assert.equal(readonly.target.querySelector('button[aria-label="Bold"]').disabled, false);
});

test('editor shortcuts ignore another editor and ordinary inputs, and destroy cleans listeners', async () => {
    const count = () => [...activeListeners.values()].reduce((sum, listeners) => sum + listeners.size, 0);
    const baseline = count();
    const first = createEditor();
    const second = createEditor();
    const input = window.document.createElement('input');
    window.document.body.append(input);
    input.focus();
    const outside = key(input, 'f', { ctrlKey: true, code: 'KeyF' });
    assert.equal(outside.defaultPrevented, false);
    assert.equal(window.document.querySelector('.search-panel'), null);
    first.engine.commands.focus();
    await settle();
    key(first.engine.view.dom, 'f', { ctrlKey: true, code: 'KeyF' });
    await settle();
    assert.ok(first.target.querySelector('.search-panel'));
    assert.equal(second.target.querySelector('.search-panel'), null);
    await destroy(first);
    await destroy(second);
    input.remove();
    assert.equal(count(), baseline);
    assert.throws(() => first.api.getDocument(), /destroyed/);
    assert.throws(() => first.api.setDocument(documentWith('Too late')), /destroyed/);
    await first.api.destroy();
});

test('image integration is optional and custom source policy reaches the mounted image view', async () => {
    const source = 'https://assets.embedding.test/hero.png';
    const requests = [];
    const handle = createEditor({
        initialDocument: {
            type: 'doc',
            content: [
                { type: 'image', attrs: { src: source, alt: 'Hero' } },
                { type: 'image', attrs: { src: 'https://other.test/rejected.png', alt: 'Blocked' } },
                paragraph(''),
            ],
        },
        isImageSource: (value) => value.startsWith('https://assets.embedding.test/'),
        onRequestImage: (request) => requests.push(request),
    });
    const images = handle.target.querySelectorAll('.content-image img');
    assert.equal(images[0].getAttribute('src'), source);
    assert.equal(images[1].getAttribute('src'), null);
    handle.target.querySelector('button[aria-label="Image"]').click();
    await settle();
    assert.equal(requests.length, 1);
    const plain = createEditor();
    const imageButton = plain.target.querySelector('button[aria-label="Image"]');
    assert.equal(imageButton?.disabled ?? true, true);
});

function testBlock(name = 'example.cards', label = 'Example cards') {
    return {
        name,
        label,
        glyph: '▦',
        description: 'A collection of live cards',
        keywords: 'collection grid',
        maxInstances: 1,
        defaults: { layout: 'grid', columns: 3, showImage: true },
        fields: [
            {
                key: 'layout',
                label: 'Layout',
                type: 'select',
                options: [
                    { value: 'grid', label: 'Grid' },
                    { value: 'list', label: 'List' },
                ],
            },
            { key: 'columns', label: 'Columns', type: 'number', min: 2, max: 4 },
            { key: 'showImage', label: 'Show images', type: 'checkbox' },
        ],
        renderPreview: ({ node, document }) => {
            const preview = document.createElement('p');
            preview.textContent = 'Preview: ' + node.attrs.settings.layout;
            return preview;
        },
    };
}

async function offersExampleCards(handle) {
    handle.target.querySelector('button[aria-label="Insert block"]').click();
    await settle();
    const offered = insertChoices(handle.target).some((button) => button.textContent.includes('Example cards'));
    handle.target
        .querySelector('.action-picker input')
        .dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    return offered;
}

test('custom blocks are local to an editor and slash insertion opens undoable local settings', async () => {
    const first = createEditor({ customBlocks: [testBlock()] });
    const second = createEditor();
    assert.equal(await offersExampleCards(first), true);
    assert.equal(await offersExampleCards(second), false);
    await type(first, '/collection');
    const popup = first.target.querySelector('.action-picker');
    assert.ok(popup);
    const choice = [...popup.querySelectorAll('button')].find((button) => button.textContent.includes('Example cards'));
    assert.ok(choice);
    choice.click();
    await settle();
    const block = first.api.getDocument().content[0];
    assert.equal(block.type, 'dynamicBlock');
    assert.equal(block.attrs.name, 'example.cards');
    assert.deepEqual(block.attrs.settings, { layout: 'grid', columns: 3, showImage: true });
    assert.equal(first.api.getDocument().content[1].type, 'paragraph');
    assert.equal(first.target.querySelector('.dynamic-block-preview').textContent, 'Preview: grid');
    assert.equal(second.api.getDocument().content[0].type, 'paragraph');
    const layout = first.target.querySelector('[data-setting=layout]');
    layout.value = 'list';
    layout.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    assert.equal(first.api.getDocument().content[0].attrs.settings.layout, 'list');
    assert.equal(first.target.querySelector('.dynamic-block-preview').textContent, 'Preview: list');
    first.engine.commands.undo();
    await settle();
    assert.equal(first.api.getDocument().content[0].attrs.settings.layout, 'grid');
    assert.equal(layout.value, 'grid');
    first.target.querySelector('button[aria-label="Insert block"]').click();
    await settle();
    assert.equal(
        insertChoices(first.target).find((button) => button.textContent.includes('Example cards')).disabled,
        true,
        'one instance per document',
    );
    first.target
        .querySelector('.action-picker input')
        .dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    const serialized = JSON.stringify(first.api.getDocument());
    first.api.setEditable(false);
    await settle();
    assert.ok(
        [...first.target.querySelectorAll('.dynamic-block-fields input, .dynamic-block-fields select')].every(
            (input) => input.disabled,
        ),
    );
    layout.value = 'list';
    layout.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    assert.equal(JSON.stringify(first.api.getDocument()), serialized);
    first.api.setEditable(true);
    await settle();
    assert.equal(layout.disabled, false);
});

test('custom blocks round-trip through clipboard markup and unknown registrations preserve their data', async () => {
    const source = createEditor({
        customBlocks: [testBlock()],
        initialDocument: {
            type: 'doc',
            version: 1,
            content: [
                {
                    type: 'dynamicBlock',
                    attrs: { name: 'example.cards', settings: { layout: 'list', columns: 2, showImage: false } },
                },
            ],
        },
    });
    const html = source.engine.getHTML();
    assert.match(html, /data-block-name="example.cards"/);
    assert.match(html, /data-block-settings=/);
    const pasted = createEditor({ customBlocks: [testBlock()], initialDocument: html });
    assert.deepEqual(pasted.api.getDocument(), source.api.getDocument());
    const unknown = createEditor({ initialDocument: source.api.getDocument() });
    assert.equal(
        unknown.target.querySelector('.dynamic-block-heading strong').textContent,
        'Unavailable block: example.cards',
    );
    assert.match(unknown.target.querySelector('.dynamic-block-preview').textContent, /preserved/);
    assert.equal(unknown.target.querySelector('.dynamic-block-settings').hidden, true);
    assert.deepEqual(unknown.api.getDocument(), source.api.getDocument());
    const views = source.engine.storage.dynamicBlock.views;
    assert.equal(views.size, 1);
    await destroy(source);
    assert.equal(views.size, 0);
});

test('custom instance limits reject pasted duplicates and custom node groups remain root-only', async () => {
    const handle = createEditor({
        customBlocks: [testBlock()],
        initialDocument: {
            type: 'doc',
            version: 1,
            content: [
                {
                    type: 'dynamicBlock',
                    attrs: { name: 'example.cards', settings: { layout: 'grid', columns: 3, showImage: true } },
                },
                paragraph('After'),
            ],
        },
    });
    const schema = handle.engine.schema;
    const node = schema.nodes.dynamicBlock.create({ name: 'example.cards', settings: {} });
    assert.equal(schema.nodes.doc.contentMatch.matchType(node.type) !== null, true);
    for (const type of ['blockquote', 'tableCell', 'tableHeader', 'listItem', 'callout']) {
        assert.equal(
            schema.nodes[type].contentMatch.matchType(node.type),
            null,
            type + ' excludes root-only custom blocks',
        );
    }
    const before = JSON.stringify(handle.api.getDocument());
    handle.engine.commands.insertContentAt(handle.engine.state.doc.content.size, {
        type: 'dynamicBlock',
        attrs: { name: 'example.cards', settings: {} },
    });
    await settle();
    assert.equal(JSON.stringify(handle.api.getDocument()), before);
    handle.engine.commands.setNodeSelection(0);
    await settle();
    handle.target.querySelector('button[aria-label="Insert block"]').click();
    await settle();
    const duplicate = insertChoices(handle.target).find((button) => button.textContent.includes('Example cards'));
    assert.equal(duplicate.disabled, true);
});

test('pattern surfaces stay hidden unless the embedding app supplies callbacks', async () => {
    const handle = createEditor();
    await settle();
    handle.target.querySelector('button[aria-label="Insert block"]').click();
    await settle();
    assert.equal(
        insertChoices(handle.target).some((button) => button.textContent.includes('Patterns')),
        false,
    );
    handle.target
        .querySelector('.action-picker input')
        .dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    assert.equal(
        [...handle.target.querySelectorAll('[role="menuitem"]')].some((button) =>
            button.textContent.includes('Save as pattern'),
        ),
        false,
    );
    await type(handle, '/patterns');
    const popup = handle.target.querySelector('.action-picker');
    assert.ok(popup);
    assert.equal(
        [...popup.querySelectorAll('button')].some((button) => button.textContent.includes('Patterns')),
        false,
    );
    assert.equal(handle.api.getDocument().content[0].content[0].text, '/patterns');
});

test('toolbar and slash pattern callbacks preserve the document until the host commits insertion', async () => {
    const requests = [];
    const handle = createEditor({ onRequestPatterns: (request) => requests.push(request) });
    await settle();
    await insertBlock(handle.target, 'Patterns', settle);
    await settle();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].editor, handle.engine);
    assert.equal(requests[0].context.range, null);
    assert.equal(handle.api.getDocument().content[0].content, undefined);
    await type(handle, '/patterns');
    const choice = [...handle.target.querySelectorAll('.action-picker button')].find((button) =>
        button.textContent.includes('Patterns'),
    );
    assert.ok(choice);
    choice.click();
    await settle();
    assert.equal(requests.length, 2);
    assert.deepEqual(requests[1].context.range, { from: 1, to: 10 });
    assert.equal(handle.api.getDocument().content[0].content[0].text, '/patterns');
});

test('saving a block passes an independent complete block to the host callback', async () => {
    const saved = [];
    const source = {
        type: 'bulletList',
        content: [
            {
                type: 'listItem',
                content: [
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'Keep formatting', marks: [{ type: 'bold' }] }],
                    },
                ],
            },
        ],
    };
    const handle = createEditor({
        initialDocument: { version: 1, type: 'doc', content: [source] },
        onSavePattern: (value) => saved.push(value),
    });
    await settle();
    // Happy DOM does not implement the browser popover API.
    const popup = handle.target.querySelector('.block-context-menu[aria-label="Block settings"]');
    popup.showPopover = () => {};
    popup.hidePopover = () => {};
    handle.target.querySelector('.block-grip').click();
    await settle();
    const button = [...handle.target.querySelectorAll('.block-context-menu button')].find((button) =>
        button.textContent.includes('Save as pattern'),
    );
    assert.ok(button);
    button.click();
    await settle();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].editor, handle.engine);
    assert.deepEqual(saved[0].document.content, [handle.engine.state.doc.firstChild.toJSON()]);
    saved[0].document.content[0].content[0].content[0].content[0].text = 'Changed copy';
    assert.equal(handle.engine.state.doc.firstChild.textContent, 'Keep formatting');
    assert.equal(handle.engine.state.doc.firstChild.firstChild.firstChild.firstChild.marks[0].type.name, 'bold');
});

test('Escape returns from link and search fields to the preserved writing selection', async () => {
    const handle = createEditor({ initialDocument: documentWith('Link this text') });
    handle.engine.commands.setTextSelection({ from: 1, to: 5 });
    handle.target.querySelector('button[aria-label="Link"]').click();
    await settle();
    const field = handle.target.querySelector('.link-popover input');
    assert.equal(window.document.activeElement, field);
    field.value = 'https://unused.test';
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
    assert.equal(key(field, 'Escape').defaultPrevented, true);
    await settle();
    assert.equal(handle.target.querySelector('.link-popover'), null);
    assert.equal(window.document.activeElement, handle.engine.view.dom);
    assert.deepEqual(
        { from: handle.engine.state.selection.from, to: handle.engine.state.selection.to },
        { from: 1, to: 5 },
    );
    assert.equal(handle.api.getDocument().content[0].content[0].marks, undefined);
    key(handle.engine.view.dom, 'f', { ctrlKey: true, code: 'KeyF' });
    await settle();
    const search = handle.target.querySelector('.search-panel input');
    search.focus();
    key(search, 'Escape');
    await settle();
    assert.equal(handle.target.querySelector('.search-panel'), null);
    assert.equal(window.document.activeElement, handle.engine.view.dom);
});

test('block menus measure both their actions and conversion choices near viewport edges', async () => {
    const handle = createEditor({ initialDocument: documentWith('A block') });
    await settle();
    const trigger = handle.target.querySelector('.block-grip');
    const popup = handle.target.querySelector('[aria-label="Block settings"]');
    const anchor = { left: window.innerWidth - 30, top: window.innerHeight - 30, bottom: window.innerHeight - 6 };
    trigger.getBoundingClientRect = () => anchor;
    popup.showPopover = () => {};
    let height = 280;
    popup.getBoundingClientRect = () => ({ width: 224, height });
    trigger.click();
    await settle();
    assert.equal(popup.style.left, window.innerWidth - 224 - 8 + 'px');
    assert.equal(popup.style.top, anchor.top - height - 6 + 'px');
    height = 420;
    [...popup.querySelectorAll('button')].find((button) => button.textContent.startsWith('Turn into')).click();
    await settle();
    assert.equal(popup.style.top, Math.max(8, anchor.top - height - 6) + 'px');
});
test('column actions set and restore the first column behavior on a single table', async () => {
    const { engine, target, api } = createEditor();
    engine.commands.insertTable({ rows: 3, cols: 4, withHeaderRow: true });
    await settle();
    const open = () => {
        const popup = target.querySelector('.table-context-menu');
        popup.showPopover = () => {};
        popup.hidePopover = () => {};
        target.querySelector('.table-column-handle').click();
        return [...popup.querySelectorAll('[role=menuitemradio]')];
    };
    const pin = () => api.getDocument().content.find((node) => node.type === 'table').attrs.pinFirstColumn;
    const choices = open();
    assert.equal(choices[0].getAttribute('aria-checked'), 'true');
    choices[1].click();
    assert.equal(pin(), true);
    assert.match(engine.getHTML(), /data-pin-first-column="true"/);
    assert.equal(open()[1].getAttribute('aria-checked'), 'true');
    open()[2].click();
    assert.equal(pin(), false);
    const pasted = createEditor({ initialDocument: engine.getHTML() });
    assert.equal(pasted.api.getDocument().content.find((node) => node.type === 'table').attrs.pinFirstColumn, false);
    engine.commands.undo();
    assert.equal(pin(), true);
    open()[0].click();
    assert.equal(pin(), null);
    assert.doesNotMatch(engine.getHTML(), /data-pin-first-column/);
});

test('pasting image blocks preserves their individual enlargement choices', () => {
    const src = '/media/images/' + 'a'.repeat(64) + '.png';
    const original = createEditor({
        initialDocument: {
            version: 1,
            type: 'doc',
            content: [
                { type: 'image', attrs: { src, zoom: false } },
                { type: 'image', attrs: { src } },
            ],
        },
    });
    const pasted = createEditor({ initialDocument: original.engine.getHTML() });
    const images = pasted.api.getDocument().content.filter((node) => node.type === 'image');
    assert.deepEqual(
        images.map((node) => node.attrs.zoom),
        [false, true],
    );
});

test('table row actions use their measured menu height instead of clipping at the bottom', async () => {
    const handle = createEditor();
    handle.engine.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true });
    await settle();
    const trigger = handle.target.querySelector('.table-row-handle');
    const popup = handle.target.querySelector('.table-context-menu');
    const anchor = { left: window.innerWidth - 30, top: window.innerHeight - 30, bottom: window.innerHeight - 6 };
    trigger.getBoundingClientRect = () => anchor;
    popup.showPopover = () => {};
    popup.getBoundingClientRect = () => ({ width: 210, height: 300 });
    trigger.click();
    await settle();
    assert.equal(popup.style.left, window.innerWidth - 210 - 8 + 'px');
    assert.equal(popup.style.top, anchor.top - 300 - 6 + 'px');
});

test('compact tools announce a keyboard selection and move focus between known commands', async () => {
    const { target } = createEditor({ initialDocument: documentWith('Sample') });
    await settle();
    target.querySelector('button[aria-label="More editor tools"]').click();
    await settle();

    const picker = target.querySelector('[role="dialog"][aria-label="Editor tools"]');
    assert.ok(picker);
    const input = picker.querySelector('input');
    const status = picker.querySelector('[role="status"]');
    assert.equal(window.document.activeElement, input);
    assert.match(picker.querySelector('button[tabindex="0"]').textContent, /Find and replace/);
    input.value = 'align';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    const options = [...picker.querySelectorAll('button:not(:disabled)')];
    assert.equal(options.length, 4);
    options[0].focus();
    key(options[0], 'ArrowDown');
    await settle();
    assert.equal(window.document.activeElement, options[1]);
    assert.equal(options[1].getAttribute('tabindex'), '0');

    input.focus();
    key(input, 'ArrowDown');
    await settle();
    assert.equal(window.document.activeElement, input);
    assert.equal(status.textContent, 'Align right');
});
