import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileModule, createTestDom } from './helpers/svelte.js';

const sources = ['a', 'b', 'c'].map((letter) => '/media/images/' + letter.repeat(64) + '.png');
const photos = sources.map((src, index) => ({
    id: src.split('/').at(-1),
    kind: 'image',
    name: 'Photo ' + (index + 1),
    src,
    width: 1200,
    height: 800,
    bytes: 4200,
    mimeType: 'image/png',
    folderId: null,
    usages: [],
}));
const baseGallery = (patch = {}) => ({
    id: '1'.repeat(32),
    name: 'Summer stories',
    version: 4,
    images: sources.slice(0, 2).map((src) => ({ src, alt: '', caption: '' })),
    layout: 'grid',
    columns: 3,
    lightbox: true,
    archived: false,
    usageCount: 0,
    publishedUsageCount: 0,
    usages: [],
    ...patch,
});
const config = { pageEditUrl: '/admin/editor/pages/{id}', postEditUrl: '/admin/editor/posts/{id}' };
let compiled, dom, window, api;
const mounted = new Set();
const settle = (time = 30) => new Promise((resolve) => setTimeout(resolve, time));
function button(target, label) {
    const node = [...target.querySelectorAll('button')].find(
        (node) => node.getAttribute('aria-label') === label || node.textContent.trim() === label,
    );
    assert.ok(node, 'Button exists: ' + label);
    return node;
}
function input(target, label) {
    const node = [...target.querySelectorAll('label')].find((node) => node.textContent.trim().startsWith(label));
    assert.ok(node, 'Label exists: ' + label);
    return node.querySelector('input,textarea,select') || target.querySelector('#' + node.htmlFor);
}
function enter(node, value, event = 'input') {
    node.value = value;
    node.dispatchEvent(new window.Event(event, { bubbles: true }));
}
function mediaClient(overrides = {}) {
    const gallery = baseGallery();
    return {
        list: async () => ({ items: photos, total: photos.length, offset: 0 }),
        folders: async () => [],
        item: async (id) => photos.find((photo) => photo.id === id),
        galleries: async () => ({ items: [gallery], total: 1, offset: 0, limit: 24 }),
        gallery: async () => gallery,
        createGallery: async (data) => baseGallery({ ...data, version: 1 }),
        updateGallery: async (id, data) => baseGallery({ ...data, id, version: data.version + 1 }),
        archiveGallery: async (id, version) => baseGallery({ id, version: version + 1, archived: true }),
        restoreGallery: async (id, version) => baseGallery({ id, version: version + 1, archived: false }),
        ...overrides,
    };
}
function mount(name, props = {}) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    const handle = {
        target,
        destroy: api.mountView(name, target, {
            media: mediaClient(),
            config,
            oncancel: () => {},
            onsave: async () => {},
            ...props,
        }),
    };
    mounted.add(handle);
    return handle;
}
before(async () => {
    compiled = await compileModule({
        source: [
            "import {mount,unmount,flushSync} from 'svelte';",
            "import GalleryEditor from '/frontend/cms/GalleryEditor.svelte';",
            "import GalleriesWorkspace from '/frontend/cms/GalleriesWorkspace.svelte';",
            "import GalleryPicker from '/frontend/cms/GalleryPicker.svelte';",
            "import MediaWorkspace from '/frontend/cms/MediaWorkspace.svelte';",
            'const views={GalleryEditor,GalleriesWorkspace,GalleryPicker,MediaWorkspace};',
            'export function mountView(name,target,props){const view=mount(views[name],{target,props});flushSync();return ()=>unmount(view);}',
        ].join('\n'),
    });
    dom = createTestDom('https://cms.test/admin/media');
    window = dom.window;
    api = await compiled.load();
});
afterEach(async () => {
    for (const handle of mounted) {
        await handle.destroy();
        handle.target.remove();
    }
    mounted.clear();
    window.history.replaceState({}, '', '/admin/media');
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await compiled?.cleanup();
    }
});

test('a failed gallery bookmark can be retried or cleared while keeping the gallery search', async () => {
    const id = baseGallery().id;
    const attempts = [];
    const queries = [];
    window.history.replaceState({}, '', '/admin/media?view=galleries&gallery=' + id + '&q=summer');
    const { target } = mount('MediaWorkspace', {
        media: mediaClient({
            gallery: async (id) => {
                attempts.push(id);
                throw Object.assign(new Error('Missing'), { status: 404 });
            },
            galleries: async (query) => {
                queries.push(query);
                return { items: [], total: 0, offset: 0 };
            },
        }),
    });
    await settle();
    button(target, 'Retry opening gallery').click();
    await settle();
    assert.deepEqual(attempts, [id, id]);
    button(target, 'Browse galleries').click();
    await settle();
    assert.equal(queries.at(-1).search, 'summer');
    assert.equal(new URL(window.location.href).searchParams.has('gallery'), false);
    button(target, 'Files').click();
    await settle();
    button(target, 'Galleries').click();
    await settle();
    assert.deepEqual(attempts, [id, id]);
    assert.equal(queries.at(-1).search, 'summer');
});

test('a link to an archived file opens its inspector beyond the first page and preserves the library search', async () => {
    const item = { ...photos[1], archived: true, version: 4 };
    const folderId = 'f'.repeat(32),
        queries = [];
    window.history.replaceState({}, '', '/admin/media?q=holiday&folderId=' + folderId + '&asset=' + item.id);
    const { target } = mount('MediaWorkspace', {
        media: mediaClient({
            list: async (query) => {
                queries.push(query);
                return { items: [], total: 0, offset: 0 };
            },
            item: async (id) => {
                assert.equal(id, item.id);
                return item;
            },
        }),
    });
    await settle();
    assert.equal(target.querySelector('.media-selected-info strong').textContent, item.name);
    assert.equal(queries.at(-1).status, 'archived');
    assert.equal(queries.at(-1).filter.id, folderId);
    assert.equal(target.querySelector('input[type=search]').value, 'holiday');
    button(target, 'Close file details').click();
    await settle();
    let params = new URL(window.location.href).searchParams;
    assert.equal(params.has('asset'), false);
    assert.equal(params.get('q'), 'holiday');
    assert.equal(params.get('folderId'), folderId);
    button(target, 'Clear filters').click();
    await settle();
    assert.equal(window.location.search, '');
    assert.equal(queries.at(-1).search, '');
    assert.equal(queries.at(-1).status, 'active');
    assert.equal(queries.at(-1).filter.kind, 'all');
});

test('workspace add-media and video-link URLs open the intended panel and can return to the library', async () => {
    for (const [view, panel] of [
        ['upload', '.media-upload-panel'],
        ['video', 'input[type=url]'],
    ]) {
        window.history.replaceState({}, '', '/admin/media?view=' + view);
        const handle = mount('MediaWorkspace');
        await settle();
        assert.ok(handle.target.querySelector(panel));
        button(handle.target, 'Library').click();
        await settle();
        assert.ok(handle.target.querySelector('.media-image-browser'));
        assert.equal(window.location.search, '');
        button(handle.target, 'View details for Photo 1').click();
        await settle();
        assert.equal(new URL(window.location.href).searchParams.get('asset'), photos[0].id);
        button(handle.target, 'Galleries').click();
        await settle();
        assert.equal(window.location.search, '?view=galleries');
        await handle.destroy();
        handle.target.remove();
        mounted.delete(handle);
    }
});

test('a late linked-asset response cannot replace a newer user selection', async () => {
    let finish;
    window.history.replaceState({}, '', '/admin/media?asset=' + photos[1].id);
    const { target } = mount('MediaWorkspace', {
        media: mediaClient({
            item: () =>
                new Promise((resolve) => {
                    finish = resolve;
                }),
        }),
    });
    await settle();
    button(target, 'View details for Photo 1').click();
    await settle();
    finish(photos[1]);
    await settle();
    assert.equal(target.querySelector('.media-selected-info strong').textContent, photos[0].name);
    assert.equal(new URL(window.location.href).searchParams.get('asset'), photos[0].id);
});

test('a missing linked asset can be dismissed without losing the search or unrelated URL parameters', async () => {
    window.history.replaceState({}, '', '/admin/media?q=photo&origin=search&asset=' + photos[0].id);
    const { target } = mount('MediaWorkspace', {
        media: mediaClient({
            item: async () => {
                throw Object.assign(new Error('Missing'), { status: 404 });
            },
        }),
    });
    await settle();
    assert.match(target.querySelector('[role=alert]').textContent, /no longer in the library/);
    button(target, 'Dismiss').click();
    await settle();
    assert.equal(window.location.search, '?q=photo&origin=search');
    assert.equal(target.querySelector('.media-placement'), null);
});

test('workspace navigation and dismissal stay disabled while restoring an archived file', async () => {
    const item = { ...photos[0], archived: true, version: 3 };
    let finishRestore;
    window.history.replaceState({}, '', '/admin/media?asset=' + item.id);
    const { target } = mount('MediaWorkspace', {
        media: mediaClient({
            item: async () => item,
            updateItem: async () => item,
            restoreItem: () =>
                new Promise((resolve) => {
                    finishRestore = resolve;
                }),
        }),
    });
    await settle();
    button(target, 'Restore media').click();
    await settle();
    for (const label of ['Close file details', 'Galleries', 'Add media', 'View details for Photo 2']) {
        assert.equal(button(target, label).disabled, true, label + ' is disabled during restore');
    }
    finishRestore({ ...item, version: 4, archived: false });
    await settle();
    assert.equal(button(target, 'Close file details').disabled, false);
    assert.equal(button(target, 'Galleries').disabled, false);
    button(target, 'Galleries').click();
    await settle();
    assert.ok(target.querySelector('.galleries-workspace'));
});

test('gallery edits preserve image text when reordered and submit one versioned change', async () => {
    const original = baseGallery(),
        saved = [];
    const { target } = mount('GalleryEditor', { gallery: original, onsave: async (data) => saved.push(data) });
    enter(input(target, 'Alternative text'), 'A mountain at dawn');
    enter(input(target, 'Caption'), 'Our first stop');
    button(target, 'Move image 1 later').click();
    await settle();
    enter(input(target, 'Layout'), 'slideshow', 'change');
    await settle();
    button(target, 'Save gallery').click();
    await settle();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].version, 4);
    assert.equal(saved[0].layout, 'slideshow');
    assert.deepEqual(
        saved[0].images.map((image) => image.src),
        [sources[1], sources[0]],
    );
    assert.equal(saved[0].images[1].alt, 'A mountain at dawn');
    assert.equal(saved[0].images[1].caption, 'Our first stop');
    assert.equal(original.images[0].alt, '', 'The saved response must not be mutated while editing.');
});

test('creating a gallery reuses the existing multi-image picker and keeps uploaded files separate from the gallery', async () => {
    const saved = [];
    const { target } = mount('GalleryEditor', { onsave: async (data) => saved.push(data) });
    enter(input(target, 'Gallery name'), 'A weekend away');
    button(target, 'Choose images').click();
    await settle();
    const picker = target.querySelector('.media-library-dialog');
    assert.ok(picker);
    button(picker, 'Choose Photo 1').click();
    button(picker, 'Choose Photo 2').click();
    await settle();
    button(picker, 'Add 2 images').click();
    await settle();
    assert.equal(target.querySelectorAll('.gallery-image-order > li').length, 2);
    assert.equal(target.querySelector('.media-library-dialog'), null);
    button(target, 'Create gallery').click();
    await settle();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].name, 'A weekend away');
    assert.equal(Object.hasOwn(saved[0], 'version'), false);
    assert.deepEqual(
        saved[0].images.map((image) => image.src),
        sources.slice(0, 2),
    );
});

test('a conflicting save preserves the draft and requires a deliberate reload', async () => {
    let reloads = 0;
    const { target } = mount('GalleryEditor', {
        gallery: baseGallery(),
        onsave: async () => {
            throw Object.assign(new Error('Changed'), { status: 409 });
        },
        onreload: () => reloads++,
    });
    enter(input(target, 'Gallery name'), 'My unsaved gallery');
    await settle();
    button(target, 'Save gallery').click();
    await settle();
    assert.match(target.querySelector('[role=alert]').textContent, /edits are still here/);
    assert.equal(input(target, 'Gallery name').value, 'My unsaved gallery');
    assert.equal(button(target, 'Save gallery').disabled, true);
    button(target, 'Reload latest').click();
    await settle();
    assert.equal(reloads, 0);
    assert.match(target.querySelector('.gallery-discard').textContent, /Discard unsaved changes/);
    button(target, 'Keep editing').click();
    await settle();
    assert.equal(input(target, 'Gallery name').value, 'My unsaved gallery');
    button(target, 'Reload latest').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(reloads, 1);
});

test('leaving a modified gallery asks before discarding and does not save', async () => {
    let cancelled = 0,
        saved = 0;
    const { target } = mount('GalleryEditor', {
        gallery: baseGallery(),
        onsave: async () => saved++,
        oncancel: () => cancelled++,
    });
    enter(input(target, 'Gallery name'), 'Keep this title');
    button(target, 'Back to galleries').click();
    await settle();
    assert.equal(cancelled, 0);
    assert.equal(saved, 0);
    button(target, 'Keep editing').click();
    await settle();
    assert.equal(input(target, 'Gallery name').value, 'Keep this title');
    button(target, 'Back to galleries').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(cancelled, 1);
});

test('linked and independent selection use a fresh gallery version and remain distinct choices', async () => {
    const choices = [];
    const fresh = baseGallery({ version: 7, name: 'A renamed gallery' });
    const { target } = mount('GalleriesWorkspace', {
        selecting: true,
        onselect: (gallery, options) => choices.push({ gallery, options }),
        media: mediaClient({ gallery: async () => fresh }),
    });
    await settle();
    button(target, 'Choose Summer stories').click();
    await settle();
    button(target, 'Use gallery').click();
    await settle();
    assert.equal(choices[0].gallery.version, 7);
    assert.deepEqual(choices[0].options, { linked: true });
    button(target, 'Insert an independent copy').click();
    await settle();
    assert.deepEqual(choices[1].options, { linked: false });
});

test('an archived gallery cannot be newly selected when it was archived after listing', async () => {
    const choices = [];
    const { target } = mount('GalleriesWorkspace', {
        selecting: true,
        onselect: (item) => choices.push(item),
        media: mediaClient({ gallery: async () => baseGallery({ archived: true }) }),
    });
    await settle();
    button(target, 'Choose Summer stories').click();
    await settle();
    button(target, 'Use gallery').click();
    await settle();
    assert.equal(choices.length, 0);
    assert.match(target.querySelector('[role=alert]').textContent, /archived/);
});

test('saving stays in the gallery editor with the new version and archive/restore preserve the gallery', async () => {
    let finish;
    const updates = [],
        archived = [],
        restored = [];
    const media = mediaClient({
        updateGallery: async (id, data) => {
            updates.push({ id, data });
            return new Promise((resolve) => {
                finish = () => resolve(baseGallery({ ...data, version: 5 }));
            });
        },
        archiveGallery: async (id, version) => {
            archived.push({ id, version });
            return baseGallery({ version: 6, archived: true });
        },
        restoreGallery: async (id, version) => {
            restored.push({ id, version });
            return baseGallery({ version: 7, archived: false });
        },
    });
    const { target } = mount('GalleriesWorkspace', { media });
    await settle();
    button(target, 'Edit Summer stories').click();
    await settle();
    enter(input(target, 'Gallery name'), 'Evening stories');
    await settle();
    button(target, 'Back to galleries').click();
    await settle();
    assert.ok(target.querySelector('.gallery-discard'));
    button(target, 'Save gallery').click();
    await settle();
    assert.equal(target.querySelector('.gallery-discard'), null);
    finish();
    await settle();
    assert.equal(updates.length, 1);
    assert.equal(updates[0].data.version, 4);
    assert.ok(target.querySelector('.gallery-editor'));
    assert.match(target.querySelector('[role=status]').textContent, /saved/);
    assert.equal(button(target, 'Save gallery').disabled, true);
    button(target, 'Archive').click();
    await settle();
    assert.equal(archived.length, 0);
    button(target, 'Archive gallery').click();
    await settle();
    assert.deepEqual(archived, [{ id: '1'.repeat(32), version: 5 }]);
    assert.equal(target.querySelector('.gallery-editor .gallery-fields').disabled, true);
    button(target, 'Restore gallery').click();
    await settle();
    assert.deepEqual(restored, [{ id: '1'.repeat(32), version: 6 }]);
    assert.equal(target.querySelector('.gallery-editor .gallery-fields').disabled, false);
});

test('usage context identifies live placements before changing a shared gallery', async () => {
    const { target } = mount('GalleryEditor', {
        gallery: baseGallery({
            usageCount: 2,
            publishedUsageCount: 1,
            usages: [
                { type: 'page', id: 'a'.repeat(32), title: 'Our homepage', draft: true, published: true },
                { type: 'post', id: 'b'.repeat(32), title: 'A draft story', draft: true, published: false },
            ],
        }),
    });
    assert.match(target.querySelector('.gallery-notice').textContent, /1 live place/);
    assert.ok(target.querySelector('a[href="/admin/editor/pages/' + 'a'.repeat(32) + '"]'));
    assert.match(target.querySelector('.gallery-usages').textContent, /Draft and live/);
    assert.match(target.querySelector('.gallery-usages').textContent, /A draft story/);
});

test('load more preserves existing galleries and searching ignores a stale response', async () => {
    let finishOld;
    const calls = [];
    const one = baseGallery(),
        two = baseGallery({ id: '2'.repeat(32), name: 'Winter stories' });
    const media = mediaClient({
        galleries: async (query) => {
            calls.push(query);
            if (query.search === 'old')
                return new Promise((resolve) => {
                    finishOld = () => resolve({ items: [one], total: 1, offset: 0, limit: 24 });
                });
            if (query.search === 'new') return { items: [two], total: 1, offset: 0, limit: 24 };
            return query.offset
                ? { items: [two], total: 2, offset: 1, limit: 24 }
                : { items: [one], total: 2, offset: 0, limit: 24 };
        },
    });
    const { target } = mount('GalleriesWorkspace', { media });
    await settle();
    button(target, 'Load more galleries').click();
    await settle();
    assert.equal(target.querySelectorAll('.galleries-card').length, 2);
    const search = target.querySelector('input[type=search]');
    enter(search, 'old');
    await settle(280);
    enter(search, 'new');
    await settle(280);
    assert.equal(target.querySelectorAll('.galleries-card').length, 1);
    assert.match(target.querySelector('.galleries-card').textContent, /Winter stories/);
    finishOld();
    await settle();
    assert.match(target.querySelector('.galleries-card').textContent, /Winter stories/);
    assert.equal(target.querySelector('.gallery-loading'), null);
});

test('switching Media tabs cannot silently discard a gallery draft', async () => {
    const { target } = mount('MediaWorkspace');
    button(target, 'Galleries').click();
    await settle();
    button(target, 'Create gallery').click();
    await settle();
    enter(input(target, 'Gallery name'), 'Do not lose this');
    button(target, 'Files').click();
    await settle();
    assert.ok(target.querySelector('.gallery-editor'));
    assert.match(target.querySelector('.gallery-discard').textContent, /Discard/);
    button(target, 'Discard changes').click();
    await settle();
    assert.ok(target.querySelector('.media-manager'));
    assert.equal(new URL(window.location.href).searchParams.has('view'), false);
});

test('Escape in the gallery picker preserves a new draft until discard is confirmed', async () => {
    let closed = 0;
    const { target } = mount('GalleryPicker', { onselect: () => {}, onclose: () => closed++ });
    await settle();
    button(target, 'Create gallery').click();
    await settle();
    enter(input(target, 'Gallery name'), 'An unfinished gallery');
    target.querySelector('.gallery-picker-dialog').dispatchEvent(new window.Event('cancel', { cancelable: true }));
    await settle();
    assert.equal(closed, 0);
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(closed, 1);
});

test('a local gallery can become a named reusable gallery without choosing its images again', async () => {
    const created = [];
    const { target } = mount('GalleryPicker', {
        initialGalleryDraft: {
            images: [{ src: sources[2], alt: 'Our studio', caption: 'Today' }],
            layout: 'slideshow',
            columns: 4,
            lightbox: false,
        },
        onselect: () => {},
        onclose: () => {},
        media: mediaClient({
            createGallery: async (data) => {
                created.push(data);
                return baseGallery({ ...data, version: 1 });
            },
        }),
    });
    await settle();
    assert.equal(target.querySelectorAll('.gallery-image-order > li').length, 1);
    assert.equal(input(target, 'Alternative text').value, 'Our studio');
    assert.equal(input(target, 'Layout').value, 'slideshow');
    enter(input(target, 'Gallery name'), 'Studio');
    await settle();
    button(target, 'Create gallery').click();
    await settle();
    assert.equal(created.length, 1);
    assert.deepEqual(created[0].images, [{ src: sources[2], alt: 'Our studio', caption: 'Today' }]);
    assert.equal(created[0].lightbox, false);
});

test('copy placement failures stay visible without losing the gallery editor', async () => {
    const { target } = mount('GalleryPicker', {
        initialGalleryId: '1'.repeat(32),
        onselect: async () => {
            throw new Error('This page is full. Remove another block first.');
        },
        onclose: () => {},
    });
    await settle();
    button(target, 'Insert an independent copy').click();
    await settle();
    assert.match(target.querySelector('.gallery-error').textContent, /page is full/);
    assert.ok(target.querySelector('.gallery-editor'));
    assert.equal(input(target, 'Gallery name').value, 'Summer stories');
});

test('a library loading failure offers a working retry rather than an empty all-clear state', async () => {
    let calls = 0;
    const { target } = mount('GalleriesWorkspace', {
        media: mediaClient({
            galleries: async () => {
                if (!calls++) throw new Error('The library is offline.');
                return { items: [baseGallery()], total: 1, offset: 0, limit: 24 };
            },
        }),
    });
    await settle();
    assert.match(target.querySelector('[role=alert]').textContent, /offline/);
    assert.equal(target.querySelector('.galleries-empty'), null);
    button(target, 'Retry loading galleries').click();
    await settle();
    assert.equal(target.querySelectorAll('.galleries-card').length, 1);
    assert.equal(target.querySelector('[role=alert]'), null);
});

test('an existing archived gallery can supply an independent copy without being restored', async () => {
    const choices = [],
        restored = [];
    const gallery = baseGallery({ archived: true });
    const { target } = mount('GalleryPicker', {
        initialGalleryId: gallery.id,
        onselect: (item, options) => choices.push({ item, options }),
        onclose: () => {},
        media: mediaClient({ gallery: async () => gallery, restoreGallery: async () => restored.push(true) }),
    });
    await settle();
    assert.equal(
        [...target.querySelectorAll('button')].some((node) => node.textContent.trim() === 'Use this gallery'),
        false,
    );
    button(target, 'Insert an independent copy').click();
    await settle();
    assert.equal(choices.length, 1);
    assert.deepEqual(choices[0].options, { linked: false });
    assert.equal(choices[0].item.archived, true);
    assert.deepEqual(restored, []);
});

test('finishing edits to an existing linked gallery closes without inserting its snapshot again', async () => {
    let inserted = 0,
        closed = 0,
        changed = 0;
    const { target } = mount('GalleryPicker', {
        initialGalleryId: '1'.repeat(32),
        onselect: () => inserted++,
        onclose: () => closed++,
        onchanged: () => changed++,
    });
    await settle();
    enter(input(target, 'Caption'), 'A shared edit');
    await settle();
    button(target, 'Save gallery').click();
    await settle();
    assert.equal(changed, 1);
    assert.equal(inserted, 0);
    assert.equal(
        [...target.querySelectorAll('button')].some((node) => node.textContent.trim() === 'Use this gallery'),
        false,
    );
    button(target, 'Done').click();
    await settle();
    assert.equal(closed, 1);
    assert.equal(inserted, 0);
});

test('switching Media tabs restores the open gallery and an explicit return clears it', async () => {
    const id = baseGallery().id;
    window.history.replaceState({}, '', '/admin/media?view=galleries&gallery=' + id + '&q=Summer');
    const { target } = mount('MediaWorkspace');
    await settle();
    assert.ok(target.querySelector('.gallery-editor'));
    button(target, 'Files').click();
    await settle();
    button(target, 'Galleries').click();
    await settle();
    assert.ok(target.querySelector('.gallery-editor'));
    assert.equal(new URL(window.location.href).searchParams.get('gallery'), id);
    button(target, 'Back to galleries').click();
    await settle();
    assert.equal(target.querySelector('.gallery-editor'), null);
    assert.equal(target.querySelectorAll('.galleries-card').length, 1);
    assert.equal(new URL(window.location.href).searchParams.get('gallery'), null);
    assert.equal(new URL(window.location.href).searchParams.get('q'), 'Summer');
});

test('a late conflict reload cannot replace a new gallery draft', async () => {
    const initial = baseGallery();
    let finish,
        calls = 0;
    const { target } = mount('GalleriesWorkspace', {
        initialGalleryId: initial.id,
        media: mediaClient({
            gallery: async () =>
                ++calls === 1
                    ? initial
                    : new Promise((resolve) => {
                          finish = resolve;
                      }),
            updateGallery: async () => {
                throw Object.assign(new Error('Changed'), { status: 409 });
            },
        }),
    });
    await settle();
    enter(input(target, 'Gallery name'), 'Local changes');
    await settle();
    button(target, 'Save gallery').click();
    await settle();
    button(target, 'Reload latest').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(target.querySelector('.gallery-fields').disabled, true);
    button(target, 'Back to galleries').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    button(target, 'Create gallery').click();
    await settle();
    enter(input(target, 'Gallery name'), 'New draft');
    finish(baseGallery({ version: 5 }));
    await settle();
    assert.equal(input(target, 'Gallery name').value, 'New draft');
});

test('gallery fields are locked during the final check before insertion', async () => {
    const initial = baseGallery();
    let finish,
        calls = 0;
    const choices = [];
    const { target } = mount('GalleriesWorkspace', {
        initialGalleryId: initial.id,
        selecting: true,
        onselect: (item) => choices.push(item),
        media: mediaClient({
            gallery: async () =>
                ++calls === 1
                    ? initial
                    : new Promise((resolve) => {
                          finish = resolve;
                      }),
        }),
    });
    await settle();
    button(target, 'Insert an independent copy').click();
    await settle();
    assert.equal(target.querySelector('.gallery-fields').disabled, true);
    finish(initial);
    await settle();
    assert.equal(choices.length, 1);
    assert.equal(target.querySelector('.gallery-fields').disabled, false);
});
