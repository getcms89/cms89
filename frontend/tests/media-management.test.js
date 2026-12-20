import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileComponent, createTestDom } from './helpers/svelte.js';

const image = {
    id: 'a'.repeat(64) + '.png',
    kind: 'image',
    name: 'Mountain photo',
    filename: 'original.png',
    src: '/media/images/' + 'a'.repeat(64) + '.png',
    thumbnailSrc: '/media/thumb/320.png',
    previewSrc: '/media/thumb/1280.png',
    width: 1600,
    height: 900,
    bytes: 15000,
    mimeType: 'image/png',
    folderId: null,
    createdAt: '2026-11-01T12:00:00+00:00',
    usages: [],
    version: 3,
    archived: false,
    alt: 'A mountain',
    caption: 'At sunrise',
};
const second = {
    ...image,
    id: 'b'.repeat(64) + '.png',
    src: '/media/images/' + 'b'.repeat(64) + '.png',
    name: 'Second photo',
    filename: 'second.png',
    alt: '',
    caption: '',
};
const pdf = {
    ...image,
    id: 'c'.repeat(64) + '.pdf',
    kind: 'document',
    name: 'Field guide',
    filename: 'field-guide.pdf',
    src: '/media/files/' + 'c'.repeat(64) + '.pdf',
    width: 0,
    height: 0,
    bytes: 25000,
    mimeType: 'application/pdf',
    alt: '',
    caption: '',
};
const video = {
    ...image,
    id: 'd'.repeat(64) + '.vid',
    kind: 'video',
    name: 'Video tour',
    filename: '',
    src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    provider: 'youtube',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    bytes: 0,
    mimeType: 'video/youtube',
    alt: '',
    caption: '',
};
let dom, window, compiled, mountLibrary;
const mounted = new Set();
const settle = () => new Promise((resolve) => setTimeout(resolve, 25));
function button(target, label) {
    const result = [...target.querySelectorAll('button')].find(
        (item) => item.getAttribute('aria-label') === label || item.textContent.trim() === label,
    );
    assert.ok(result, 'Button exists: ' + label);
    return result;
}
function input(target, label) {
    const result = [...target.querySelectorAll('input,textarea,select')].find(
        (item) => item.getAttribute('aria-label') === label || item.labels?.[0]?.textContent.trim() === label,
    );
    assert.ok(result, 'Field exists: ' + label);
    return result;
}
async function change(field, value, type = 'input') {
    field.value = value;
    field.dispatchEvent(new window.Event(type, { bubbles: true }));
    await settle();
}
function create({ assets = [image, second, pdf, video], props = {}, overrides = {} } = {}) {
    let records = assets.map((item) => ({ ...item }));
    let folderRecords = [{ id: 'e'.repeat(32), name: 'Campaign', count: 3 }];
    const calls = { list: [], metadata: [], batch: [], archive: [], restore: [], delete: [], deleteFolder: [] };
    const media = {
        list: async (query) => {
            calls.list.push(query);
            const matches = records.filter(
                (item) =>
                    (query.status === 'archived' ? item.archived : !item.archived) &&
                    (!query.kind || item.kind === query.kind) &&
                    (!query.search || item.name.includes(query.search)),
            );
            return {
                items: matches.slice(query.offset, query.offset + 24),
                total: matches.length,
                offset: query.offset,
            };
        },
        folders: async () => folderRecords,
        item: async (id) => records.find((item) => item.id === id),
        updateItem: async (id, data) => {
            calls.metadata.push({ id, ...data });
            const result = { ...records.find((item) => item.id === id), ...data, version: data.version + 1 };
            records = records.map((item) => (item.id === id ? result : item));
            return result;
        },
        archiveItem: async (id, version) => {
            calls.archive.push({ id, version });
            const result = { ...records.find((item) => item.id === id), archived: true, version: version + 1 };
            records = records.map((item) => (item.id === id ? result : item));
            return result;
        },
        restoreItem: async (id, version) => {
            calls.restore.push({ id, version });
            const result = { ...records.find((item) => item.id === id), archived: false, version: version + 1 };
            records = records.map((item) => (item.id === id ? result : item));
            return result;
        },
        batch: async (data) => {
            calls.batch.push(data);
            return [];
        },
        deleteItem: async (id, version) => {
            calls.delete.push({ id, version });
            records = records.filter((item) => item.id !== id);
            return { deleted: true };
        },
        deleteFolder: async (id) => {
            calls.deleteFolder.push(id);
            folderRecords = folderRecords.filter((folder) => folder.id !== id);
            return { deleted: true };
        },
        ...overrides,
    };
    const target = window.document.createElement('div');
    window.document.body.append(target);
    const dispose = mountLibrary(target, {
        media,
        config: { page: { id: 'f'.repeat(32), version: 3 }, pageEditUrl: '/admin/pages/__id__' },
        standalone: true,
        ...props,
    });
    mounted.add({ target, dispose });
    return { target, calls, media };
}
before(async () => {
    compiled = await compileComponent('frontend/cms/MediaLibrary.svelte');
    dom = createTestDom('https://cms.test/admin/media');
    window = dom.window;
    window.happyDOM.settings.disableIframePageLoading = true;
    ({ mountComponent: mountLibrary } = await compiled.load());
});
afterEach(async () => {
    for (const handle of mounted) {
        await handle.dispose();
        handle.target.remove();
    }
    mounted.clear();
    window.localStorage.clear();
    window.innerWidth = 1024;
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await compiled?.cleanup();
    }
});

test('browsing remembers grid/list and sends sort, usage and archive filters without loading image originals', async () => {
    const { target, calls } = create();
    await settle();
    assert.equal(target.querySelector('.media-image-thumb img').getAttribute('src'), image.thumbnailSrc);
    button(target, 'List view').click();
    await settle();
    assert.ok(target.querySelector('.media-list-view'));
    assert.equal(window.localStorage.getItem('cms89.media.view'), 'list');
    button(target, 'Filters').click();
    await settle();
    await change(input(target, 'Sort media'), 'size', 'change');
    await change(input(target, 'Filter by usage'), 'unused', 'change');
    await change(input(target, 'Filter by status'), 'archived', 'change');
    assert.deepEqual(
        { sort: calls.list.at(-1).sort, usage: calls.list.at(-1).usage, status: calls.list.at(-1).status },
        { sort: 'size', usage: 'unused', status: 'archived' },
    );
    const next = create();
    await settle();
    assert.ok(next.target.querySelector('.media-list-view'));
});

test('library shortcuts reset unrelated filters and distinguish historical files from unused files', async () => {
    const retained = { ...image, usages: [{ type: 'revision', title: 'Previous draft', id: 'history' }] };
    const queries = [];
    const { target } = create({
        overrides: {
            list: async (query) => {
                queries.push(query);
                return {
                    items: query.usage === 'history' ? [retained] : [],
                    total: query.usage === 'history' ? 1 : 0,
                    offset: 0,
                    summary: { active: 29, archived: 3, unused: 19, unfiled: 14, history: 1, bytes: 250000 },
                };
            },
        },
    });
    await settle();
    assert.match(button(target, 'All media').textContent, /29/);
    assert.match(target.querySelector('.media-storage').textContent, /250 KB/);
    for (const [label, usage, status] of [
        ['Archived', 'all', 'archived'],
        ['Unused', 'unused', 'active'],
        ['History only', 'history', 'active'],
    ]) {
        button(target, label).click();
        await settle();
        assert.equal(queries.at(-1).usage, usage);
        assert.equal(queries.at(-1).status, status);
    }
    assert.match(target.querySelector('.media-item-state').textContent, /History only/);
    target.querySelector('[data-media-id]').click();
    await settle();
    assert.match(target.querySelector('.media-usage').textContent, /Previous draft/);
    assert.equal(button(target, 'Delete permanently').disabled, true);
    button(target, 'Select files').click();
    await settle();
    button(target, 'Select visible').click();
    await settle();
    assert.match(target.querySelector('.media-bulk-panel').textContent, /Selected file sizes/);
    assert.equal(button(target, 'Delete selected…').disabled, true);
});

test('closing file details protects edits and returns keyboard focus to the file in the grid', async () => {
    const { target } = create();
    await settle();
    assert.ok(target.querySelector('.media-library-body.without-placement'));
    const file = button(target, 'View details for Mountain photo');
    file.click();
    await settle();
    assert.equal(input(target, 'File URL').value, 'https://cms.test' + image.src);
    button(target, 'Copy URL').click();
    await settle();
    assert.match(target.querySelector('.media-copy-status').textContent, /Editors must sign in/);
    await change(input(target, 'Library name'), 'Unsaved title');
    button(target, 'Close file details').click();
    await settle();
    assert.equal(window.document.activeElement, button(target, 'Keep editing'));
    button(target, 'Keep editing').click();
    await settle();
    assert.equal(window.document.activeElement, input(target, 'Library name'));
    button(target, 'Close file details').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(target.querySelector('.media-placement'), null);
    assert.equal(window.document.activeElement, file);
});

test('a bookmarked file on a later page keeps its position across a save and protects edits while stepping', async () => {
    const assets = Array.from({ length: 26 }, (_, index) => {
        const id = String(index).padStart(64, '0') + '.png';
        return { ...image, id, src: '/media/images/' + id, name: 'Field photo ' + (index + 1) };
    });
    let location;
    const { target, calls } = create({
        assets,
        props: {
            initialLocation: { tab: 'library', asset: assets[24].id, offset: 24 },
            onlocationchange: (value) => {
                location = value;
            },
        },
    });
    await settle();
    assert.equal(calls.list.at(-1).offset, 24);
    assert.equal(target.querySelector('.media-inspector-paging [role=status]').textContent, '25 of 26');
    await change(input(target, 'Library name'), 'Workshop photo');
    button(target, 'Save library details').click();
    await settle();
    assert.equal(calls.list.at(-1).offset, 24);
    assert.equal(target.querySelector('.media-inspector-paging [role=status]').textContent, '25 of 26');
    await change(input(target, 'Library name'), 'Unsaved workshop photo');
    button(target, 'Previous file').click();
    await settle();
    assert.equal(calls.list.at(-1).offset, 0);
    assert.equal(input(target, 'Library name').value, 'Unsaved workshop photo');
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(input(target, 'Library name').value, 'Field photo 24');
    assert.equal(location.asset, assets[23].id);
    assert.equal(location.offset, 0);
    button(target, 'Next file').click();
    await settle();
    assert.equal(location.asset, assets[24].id);
    assert.equal(location.offset, 24);
});

test('a restricted clipboard leaves the original URL selected for manual copying', async () => {
    const { target } = create();
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    const original = window.navigator.clipboard.writeText;
    try {
        window.navigator.clipboard.writeText = async () => {
            throw new Error('Clipboard unavailable');
        };
        button(target, 'Copy URL').click();
        await settle();
        const field = input(target, 'File URL');
        assert.equal(window.document.activeElement, field);
        assert.equal(field.selectionStart, 0);
        assert.equal(field.selectionEnd, field.value.length);
        assert.match(target.querySelector('.media-copy-status').textContent, /Copy the selected URL/);
    } finally {
        window.navigator.clipboard.writeText = original;
    }
});

test('library metadata saves versioned defaults while keeping original filename and placement rules clear', async () => {
    const { target, calls } = create();
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    assert.equal(target.querySelector('.media-manager-preview').getAttribute('src'), image.previewSrc);
    assert.match(target.querySelector('.media-access-note').textContent, /Not published/);
    assert.match(
        target.querySelector('.media-defaults-note').textContent,
        /Existing pages and galleries keep their own text/,
    );
    assert.equal(
        [...target.querySelectorAll('a')]
            .find((item) => item.textContent === 'Download original')
            .getAttribute('download'),
        'original.png',
    );
    await change(input(target, 'Library name'), 'New name');
    await change(input(target, 'Default alternative text'), 'New description');
    await change(input(target, 'Default caption'), 'New caption');
    button(target, 'Save library details').click();
    await settle();
    assert.deepEqual(calls.metadata, [
        { id: image.id, version: 3, name: 'New name', alt: 'New description', caption: 'New caption' },
    ]);
    assert.equal(input(target, 'Library name').value, 'New name');
    assert.equal(button(target, 'Save library details').disabled, true);
    assert.equal(target.querySelectorAll('form form').length, 0);
});

test('dirty library details ask before changing selection or source and do not leak into upload panels', async () => {
    const { target, calls } = create();
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    await change(input(target, 'Library name'), 'Unsaved name');
    button(target, 'View details for Second photo').click();
    await settle();
    assert.match(target.querySelector('.media-discard').textContent, /Discard unsaved/);
    assert.equal(input(target, 'Library name').value, 'Unsaved name');
    button(target, 'Keep editing').click();
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    assert.ok(target.querySelector('.media-discard'));
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(target.querySelector('.media-placement'), null);
    assert.ok(target.querySelector('.media-upload-panel'));
    assert.equal(calls.metadata.length, 0);
});

test('metadata conflicts retain edits and require a deliberate reload before another write', async () => {
    let writes = 0;
    const { target } = create({
        overrides: {
            updateItem: async () => {
                writes++;
                throw Object.assign(new Error('Changed'), { status: 409 });
            },
            item: async () => ({ ...image, name: 'Changed elsewhere', version: 4, folderId: 'e'.repeat(32) }),
        },
    });
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    await change(input(target, 'Library name'), 'My draft');
    button(target, 'Save library details').click();
    await settle();
    assert.equal(input(target, 'Library name').value, 'My draft');
    assert.equal(button(target, 'Save library details').disabled, true);
    assert.match(target.querySelector('.media-metadata-error').textContent, /changed elsewhere/);
    button(target, 'Reload latest details').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(input(target, 'Library name').value, 'Changed elsewhere');
    assert.equal(target.querySelector('.media-selected-folder select').value, 'e'.repeat(32));
    assert.equal(writes, 1);
});

test('archive is reversible and keeps existing uses visible while preventing archived metadata edits', async () => {
    const used = { ...image, usages: [{ id: '1', type: 'page', title: 'Homepage', published: true }] };
    const { target, calls } = create({ assets: [used] });
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    assert.match(target.querySelector('.media-access-note').textContent, /Live file/);
    assert.equal(target.querySelector('.media-usage a').textContent, 'Homepage');
    button(target, 'Archive media').click();
    await settle();
    assert.deepEqual(calls.archive, [{ id: image.id, version: 3 }]);
    assert.equal(target.querySelector('.media-metadata-fields').disabled, true);
    assert.match(target.querySelector('.media-asset-archive p').textContent, /Restore/);
    button(target, 'Restore media').click();
    await settle();
    assert.deepEqual(calls.restore, [{ id: image.id, version: 4 }]);
    assert.equal(target.querySelector('.media-metadata-fields').disabled, false);
});

test('bulk gallery creation never drops mixed media and follows explicit selection order', async () => {
    let chosen;
    const { target } = create({
        props: {
            onCreateGallery: (items) => {
                chosen = items;
            },
        },
    });
    await settle();
    button(target, 'Select files').click();
    await settle();
    button(target, 'Select visible').click();
    await settle();
    assert.equal(button(target, 'Create gallery').disabled, true);
    assert.match(target.querySelector('.media-bulk-panel').textContent, /Select 1–20 active images/);
    button(target, 'Deselect Field guide').click();
    button(target, 'Deselect Video tour').click();
    await settle();
    button(target, 'Create gallery').click();
    await settle();
    assert.deepEqual(
        chosen.map((item) => item.id),
        [image.id, second.id],
    );
    await change(input(target, 'Filter by usage'), 'unused', 'change');
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /0 files selected/);
});

test('bulk selection spans load more and sends one versioned move, then clears selection', async () => {
    const calls = [];
    const { target } = create({
        assets: [image, second],
        overrides: {
            list: async (query) => ({ items: query.offset ? [second] : [image], total: 2, offset: query.offset || 0 }),
            batch: async (data) => {
                calls.push(data);
                return [];
            },
        },
    });
    await settle();
    button(target, 'Select files').click();
    await settle();
    button(target, 'Select Mountain photo').click();
    button(target, 'Load more').click();
    await settle();
    button(target, 'Select Second photo').click();
    await settle();
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /2 files/);
    await change(input(target, 'Collection for selected files'), '', 'change');
    button(target, 'Move selected').click();
    await settle();
    assert.deepEqual(calls, [
        {
            items: [
                { id: image.id, version: 3 },
                { id: second.id, version: 3 },
            ],
            action: 'move',
            folderId: null,
        },
    ]);
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /0 files/);
});

test('an atomic bulk conflict retains selection and blocks retry until reloading', async () => {
    let writes = 0;
    const { target } = create({
        assets: [image, second],
        overrides: {
            batch: async () => {
                writes++;
                throw Object.assign(new Error('Changed'), { status: 409 });
            },
        },
    });
    await settle();
    button(target, 'Select files').click();
    await settle();
    button(target, 'Select visible').click();
    await settle();
    button(target, 'Archive selected').click();
    await settle();
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /2 files/);
    assert.equal(button(target, 'Archive selected').disabled, true);
    assert.match(target.querySelector('.media-metadata-error').textContent, /selection is still here/);
    button(target, 'Deselect Second photo').click();
    await settle();
    assert.equal(button(target, 'Archive selected').disabled, true);
    button(target, 'Reload library').click();
    await settle();
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /0 files/);
    assert.equal(writes, 1);
});

test('mobile single selection focuses its details with a route back to the results', async () => {
    window.innerWidth = 390;
    const { target } = create();
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    assert.equal(window.document.activeElement, target.querySelector('.media-placement'));
    button(target, '← Back to library').click();
    await settle();
    assert.equal(window.document.activeElement, target.querySelector('.media-image-browser'));
});

test('an existing archived video needs explicit restore before new insertion', async () => {
    const archived = { ...video, archived: true };
    const { target, calls } = create({
        assets: [archived],
        props: { standalone: false, kind: 'video' },
        overrides: { addVideo: async () => archived },
    });
    await settle();
    target.querySelector('[data-media-tab="video"]').click();
    await settle();
    await change(target.querySelector('input[type=url]'), video.src);
    button(target, 'Save video to library').click();
    await settle();
    assert.match(target.querySelector('.media-archived-choice').textContent, /archived/);
    assert.equal(button(target, 'Insert video').disabled, true);
    button(target, 'Restore to use').click();
    await settle();
    assert.deepEqual(calls.restore, [{ id: video.id, version: 3 }]);
    assert.equal(button(target, 'Insert video').disabled, false);
});

test('mobile bulk selection keeps actions reachable through an explicit jump without moving after each selection', async () => {
    window.innerWidth = 390;
    const assets = Array.from({ length: 24 }, (_, index) => ({
        ...image,
        id: index.toString(16).padStart(64, '0') + '.png',
        src: '/media/images/' + index + '.png',
        name: 'Photo ' + (index + 1),
    }));
    const { target } = create({ assets });
    await settle();
    button(target, 'Select files').click();
    await settle();
    assert.equal(target.querySelectorAll('.media-image-grid li').length, 24);
    const first = button(target, 'Select Photo 1');
    first.focus();
    first.click();
    await settle();
    assert.equal(window.document.activeElement, first);
    const last = button(target, 'Select Photo 24');
    last.focus();
    last.click();
    await settle();
    assert.equal(window.document.activeElement, last);
    assert.match(target.querySelector('.media-mobile-selection').textContent, /2 selected/);
    const actions = button(target, 'Actions ↓');
    assert.equal(actions.getAttribute('aria-controls'), target.querySelector('.media-bulk-panel').id);
    actions.click();
    await settle();
    assert.equal(window.document.activeElement, target.querySelector('.media-bulk-panel'));
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /2 files selected/);
    button(target, '← Back to files').click();
    await settle();
    assert.equal(window.document.activeElement, target.querySelector('.media-image-browser'));
    assert.equal(target.querySelectorAll('.media-image-grid button[aria-pressed=true]').length, 2);
});

test('deleting an unused file asks first, then removes it; files still in use explain why they stay', async () => {
    const used = { ...second, usages: [{ id: '1', type: 'page', title: 'Homepage', published: true }] };
    const { target, calls } = create({ assets: [image, used] });
    await settle();
    button(target, 'View details for Second photo').click();
    await settle();
    assert.equal(button(target, 'Delete permanently').disabled, true);
    assert.match(
        target.querySelector('.media-asset-delete').textContent,
        /Used in 1 place\. Remove it from there first/,
    );

    button(target, 'View details for Mountain photo').click();
    await settle();
    assert.match(target.querySelector('.media-asset-delete').textContent, /Not used anywhere/);
    button(target, 'Delete permanently').click();
    await settle();
    assert.match(target.querySelector('.media-delete-confirm').textContent, /Delete “Mountain photo” for good\?/);
    assert.equal(window.document.activeElement.textContent.trim(), 'Keep file');
    button(target, 'Keep file').click();
    await settle();
    assert.equal(target.querySelector('.media-delete-confirm'), null);
    assert.deepEqual(calls.delete, []);

    button(target, 'Delete permanently').click();
    await settle();
    button(target, 'Delete permanently').click();
    await settle();
    assert.deepEqual(calls.delete, [{ id: image.id, version: 3 }]);
    assert.equal(target.querySelector('.media-asset-details'), null);
    assert.match(target.querySelector('.media-saved-notice').textContent, /“Mountain photo” was deleted/);
    assert.equal(target.querySelector('[aria-label="View details for Mountain photo"]'), null);
    assert.ok(target.querySelector('[aria-label="View details for Second photo"]'));
});

test('bulk delete is blocked by files in use and confirms the exact selection', async () => {
    const used = { ...pdf, usages: [{ id: '1', type: 'post', title: 'Field notes', published: false }] };
    const { target, calls } = create({ assets: [image, second, used] });
    await settle();
    button(target, 'Select files').click();
    await settle();
    button(target, 'Select visible').click();
    await settle();
    assert.equal(button(target, 'Delete selected…').disabled, true);
    assert.match(target.querySelector('.media-bulk-delete').textContent, /1 of the selected files is still used/);
    button(target, 'Deselect Field guide').click();
    await settle();
    button(target, 'Delete selected…').click();
    await settle();
    assert.match(target.querySelector('.media-delete-confirm').textContent, /Delete these 2 files for good\?/);
    button(target, 'Deselect Second photo').click();
    await settle();
    assert.equal(target.querySelector('.media-delete-confirm'), null, 'A changed selection asks again');
    button(target, 'Delete selected…').click();
    await settle();
    assert.match(target.querySelector('.media-delete-confirm').textContent, /Delete this file for good\?/);
    button(target, 'Clear selection').click();
    await settle();
    button(target, 'Select Mountain photo').click();
    await settle();
    assert.equal(target.querySelector('.media-delete-confirm'), null);
    button(target, 'Delete selected…').click();
    await settle();
    button(target, 'Delete permanently').click();
    await settle();
    assert.deepEqual(calls.batch, [{ items: [{ id: image.id, version: 3 }], action: 'delete' }]);
    assert.match(target.querySelector('.media-saved-notice').textContent, /1 file deleted permanently/);
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /0 files selected/);
});

test('deleting a collection keeps its files and returns to all media', async () => {
    const { target, calls } = create();
    await settle();
    assert.equal(target.querySelector('.media-collection-delete'), null);
    button(target, 'Campaign3').click();
    await settle();
    const tools = target.querySelector('.media-collection-delete');
    assert.match(tools.textContent, /Deletes “Campaign”\. Its files stay in the library and keep working\./);
    button(tools, 'Delete').click();
    await settle();
    assert.deepEqual(calls.deleteFolder, ['e'.repeat(32)]);
    assert.equal(target.querySelector('.media-collection-delete'), null);
    assert.match(
        target.querySelector('.media-saved-notice').textContent,
        /Collection “Campaign” deleted\. Its files are still in the library\./,
    );
    assert.equal(
        [...target.querySelectorAll('button')].some((item) => item.textContent.trim() === 'Campaign3'),
        false,
    );
});

test('late conflict reload cannot discard edits on a second asset', async () => {
    let finish;
    const { target } = create({
        overrides: {
            updateItem: async () => {
                throw Object.assign(new Error('Changed'), { status: 409 });
            },
            item: () =>
                new Promise((resolve) => {
                    finish = resolve;
                }),
        },
    });
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    await change(input(target, 'Library name'), 'My draft');
    button(target, 'Save library details').click();
    await settle();
    button(target, 'Reload latest details').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    assert.equal(target.querySelector('.media-metadata-fields').disabled, true);
    button(target, 'View details for Second photo').click();
    await settle();
    button(target, 'Discard changes').click();
    await settle();
    await change(input(target, 'Library name'), 'Unsaved second name');
    finish({ ...image, version: 4 });
    await settle();
    assert.equal(input(target, 'Library name').value, 'Unsaved second name');
    assert.equal(button(target, 'Save library details').disabled, false);
});

test('starting a metadata save retires the pending discard action', async () => {
    let finish;
    const { target } = create({
        overrides: {
            updateItem: () =>
                new Promise((resolve) => {
                    finish = resolve;
                }),
        },
    });
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    await change(input(target, 'Library name'), 'Saved name');
    button(target, 'View details for Second photo').click();
    await settle();
    assert.ok(target.querySelector('.media-discard'));
    button(target, 'Save library details').click();
    await settle();
    assert.equal(target.querySelector('.media-discard'), null);
    finish({ ...image, name: 'Saved name', version: 4 });
    await settle();
    assert.equal(input(target, 'Library name').value, 'Saved name');
});

test('bulk actions use only the results of the latest search', async () => {
    const { target, calls } = create();
    await settle();
    button(target, 'Select files').click();
    await settle();
    button(target, 'Select visible').click();
    await change(target.querySelector('input[type="search"]'), 'Second photo');
    assert.ok(button(target, 'Select visible').disabled);
    assert.match(target.querySelector('.media-bulk-panel h3').textContent, /0 files/);
    await new Promise((resolve) => setTimeout(resolve, 320));
    await settle();
    button(target, 'Select visible').click();
    await settle();
    await change(input(target, 'Collection for selected files'), '', 'change');
    button(target, 'Move selected').click();
    await settle();
    assert.deepEqual(calls.batch[0].items, [{ id: second.id, version: 3 }]);
});

test('collection moves protect metadata until the new version is loaded', async () => {
    let finish, refresh;
    const { target, calls, media } = create({
        overrides: {
            move: () =>
                new Promise((resolve) => {
                    finish = resolve;
                }),
        },
    });
    await settle();
    button(target, 'View details for Mountain photo').click();
    await settle();
    const original = media.list;
    media.list = () =>
        new Promise((resolve) => {
            refresh = resolve;
        });
    await change(target.querySelector('input[type="search"]'), 'Mountain');
    await new Promise((resolve) => setTimeout(resolve, 330));
    const select = target.querySelector('.media-selected-folder select');
    // Happy DOM does not match :checked on dynamically selected options.
    const query = select.querySelector.bind(select);
    select.querySelector = (selector) =>
        selector === ':checked' ? select.options[select.selectedIndex] : query(selector);
    await change(select, 'e'.repeat(32), 'change');
    button(target, 'Update collection').click();
    await settle();
    assert.ok(target.querySelector('.media-metadata-fields').disabled);
    refresh({ items: [{ ...image }], total: 1, offset: 0 });
    media.list = original;
    await settle();
    finish({ ...image, folderId: 'e'.repeat(32), version: 4 });
    await settle();
    assert.equal(target.querySelector('.media-metadata-fields').disabled, false);
    await change(input(target, 'Library name'), 'After move');
    button(target, 'Save library details').click();
    await settle();
    assert.equal(calls.metadata[0].version, 4);
});
