import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Editor } from '@tiptap/core';
import { contentExtensions } from '../editor/core/extensions.js';
import { compileComponent, createTestDom } from './helpers/svelte.js';

const image = {
    id: 'a'.repeat(64) + '.png',
    kind: 'image',
    name: 'Mountain photo',
    src: '/media/images/' + 'a'.repeat(64) + '.png',
    width: 1600,
    height: 900,
    bytes: 15000,
    mimeType: 'image/png',
    folderId: null,
    createdAt: '2026-11-01T12:00:00+00:00',
    usages: [],
};
const pdf = {
    id: 'b'.repeat(64) + '.pdf',
    kind: 'document',
    name: 'Field guide.pdf',
    src: '/media/files/' + 'b'.repeat(64) + '.pdf',
    width: 0,
    height: 0,
    bytes: 25000,
    mimeType: 'application/pdf',
    folderId: null,
    createdAt: image.createdAt,
    usages: [],
};
const video = {
    id: 'c'.repeat(64) + '.vid',
    kind: 'video',
    name: 'A guided tour',
    src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    provider: 'youtube',
    width: 0,
    height: 0,
    bytes: 0,
    mimeType: 'video/youtube',
    folderId: null,
    createdAt: image.createdAt,
    usages: [],
};
const collection = { id: 'd'.repeat(32), name: 'Campaign', count: 3 };
const mounted = new Set();
const settle = () => new Promise((resolve) => setTimeout(resolve, 25));
let window, compiled, dom, mountLibrary;
function button(target, label) {
    const result = [...target.querySelectorAll('button')].find(
        (item) => item.getAttribute('aria-label') === label || item.textContent.trim() === label,
    );
    assert.ok(result, 'Button exists: ' + label);
    return result;
}
function create(props = {}, overrides = {}) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    const calls = { list: [], uploads: [], videos: [], moves: [] };
    const items = [image, pdf, video];
    const media = {
        list: async (query) => {
            calls.list.push(query);
            const matches = items.filter((item) => !query.kind || item.kind === query.kind);
            return { items: matches, total: matches.length, offset: 0 };
        },
        folders: async () => [collection],
        item: async (id) => items.find((item) => item.id === id),
        upload: async (file, folderId, options) => {
            calls.uploads.push({ file, folderId, options });
            return { ...(file.type === 'application/pdf' ? pdf : image), folderId };
        },
        addVideo: async (url, name, folderId, options) => {
            calls.videos.push({ url, name, folderId, options });
            return { ...video, name: name || video.name, folderId };
        },
        move: async (id, folderId) => {
            calls.moves.push({ id, folderId });
            return { ...items.find((item) => item.id === id), folderId };
        },
        createFolder: async (name) => ({ ...collection, name }),
        renameFolder: async (id, name) => ({ ...collection, id, name }),
        ...overrides,
    };
    const dispose = mountLibrary(target, {
        media,
        config: { page: { id: 'e'.repeat(32), version: 3 } },
        standalone: true,
        ...props,
    });
    mounted.add({ target, dispose });
    return { target, calls, media };
}
async function files(target, values) {
    const input = target.querySelector('input[type=file]');
    assert.ok(input, 'File chooser is visible');
    Object.defineProperty(input, 'files', { configurable: true, value: values });
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
}
before(async () => {
    compiled = await compileComponent('frontend/cms/MediaLibrary.svelte');
    dom = createTestDom('https://cms.test/admin/media');
    window = dom.window;
    window.happyDOM.settings.disableIframePageLoading = true;
    const { mountComponent } = await compiled.load();
    mountLibrary = mountComponent;
});
afterEach(async () => {
    for (const handle of mounted) {
        await handle.dispose();
        handle.target.remove();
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

test('library opens with all kinds and makes collections secondary without a required upload destination', async () => {
    const { target, calls } = create();
    await settle();
    assert.equal(calls.list[0].filter.kind, 'all');
    assert.equal(calls.list[0].summary, true);
    assert.equal(calls.list[0].kind, null);
    assert.equal(target.querySelectorAll('.media-image-grid li').length, 3);
    assert.ok(target.querySelector('.media-collection-tools:not([open])'));
    assert.match(target.textContent, /Collections/);
    assert.doesNotMatch(target.textContent, /Save in folder/);
    button(target, 'PDFs').click();
    await settle();
    assert.equal(calls.list.at(-1).kind, 'document');
    assert.equal(target.querySelectorAll('.media-image-grid li').length, 1);
    target.querySelector('button[aria-label="View details for Field guide.pdf"]').click();
    await settle();
    assert.equal(target.querySelector('.media-document-preview a').getAttribute('href'), pdf.src);
    assert.match(target.querySelector('.media-document-preview a').textContent, /Download PDF/);
    assert.equal(target.querySelector('.media-placement img'), null);
});

test('choosing files uploads immediately with no collection inherited from an earlier browse', async () => {
    const { target, calls } = create();
    await settle();
    button(target, 'Campaign3').click();
    await settle();
    button(target, 'All media').click();
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    assert.equal(target.querySelector('.media-upload-panel select').value, '');
    await files(target, [new window.File(['%PDF-1.7'], 'Guide.pdf', { type: 'application/pdf' })]);
    assert.equal(calls.uploads.length, 1);
    assert.equal(calls.uploads[0].folderId, null);
    assert.match(target.querySelector('[role=status]').textContent, /1 file saved/);
    assert.equal(target.querySelector('[data-media-tab="upload"]').getAttribute('aria-selected'), 'true');
    assert.equal(window.document.activeElement, target.querySelector('.media-upload-summary'));
    button(target, 'View uploaded files').click();
    await settle();
    assert.ok(target.querySelector('[role=region][aria-label="Browse files"]'));
    assert.equal(target.querySelector('.media-selected-info strong').textContent, pdf.name);
});

test('uploading while browsing a collection adds files there and partial batch errors retain successful files', async () => {
    const { target, calls } = create();
    await settle();
    button(target, 'Campaign3').click();
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    assert.equal(target.querySelector('.media-upload-heading select').value, collection.id);
    await files(target, [
        new window.File(['image'], 'Photo.png', { type: 'image/png' }),
        new window.File(['script'], 'Bad.svg', { type: 'image/svg+xml' }),
        new window.File(['%PDF-1.7'], 'Guide.pdf', { type: 'application/pdf' }),
    ]);
    assert.equal(calls.uploads.length, 2);
    assert.ok(calls.uploads.every((call) => call.folderId === collection.id));
    assert.match(target.querySelector('[role=alert]').textContent, /1 file could not be uploaded/);
    assert.match(target.querySelector('.media-upload-queue').textContent, /Bad.svg/);
    assert.equal(target.querySelector('[data-media-tab="upload"]').getAttribute('aria-selected'), 'true');
    assert.equal(target.querySelectorAll('[data-upload-status="saved"]').length, 2);
    assert.equal(target.querySelector('[data-upload-status="failed"] strong').textContent, 'Bad.svg');
    assert.equal(target.querySelector('.media-selected-info'), null);
    target.querySelector('[data-media-tab="library"]').click();
    await settle();
    assert.equal(target.querySelector('.media-selected-info strong').textContent, pdf.name);
});

test('choose a collection at upload and reuse an identical original without moving it', async () => {
    const uploads = [];
    let checks = 0;
    const { target, calls } = create(
        {},
        {
            refreshSession: async () => {
                if (++checks === 1) throw new Error('A different account is signed in.');
            },
            upload: async (file, folderId, options) => {
                uploads.push({ folderId, ...options });
                return options.checkDuplicate ? { duplicate: image } : { ...image, folderId };
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    const select = target.querySelector('.media-upload-heading select');
    select.value = collection.id;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    await files(
        target,
        ['A.png', 'B.png'].map((name) => new window.File(['photo'], name, { type: 'image/png' })),
    );
    assert.equal(uploads[0].folderId, collection.id);
    assert.equal(target.querySelectorAll('[data-upload-status="duplicate"]').length, 2);
    button(target, 'Reuse existing').click();
    await settle();
    assert.match(target.textContent, /different account/);
    assert.equal(target.querySelectorAll('[data-upload-status="duplicate"]').length, 2);
    button(target, 'Reuse existing').click();
    await settle();
    assert.equal(uploads.length, 2);
    assert.equal(calls.moves.length, 0);
    button(target, 'Save separate copy').click();
    await settle();
    assert.equal(uploads.length, 3);
    assert.equal(uploads[2].checkDuplicate, false);
    assert.equal(uploads[2].uploadKey, uploads[1].uploadKey);
    assert.equal(uploads[2].folderId, collection.id);
    assert.equal(checks, 3);
    assert.equal(target.querySelectorAll('[data-upload-status="saved"]').length, 2);
});

test('a duplicate archived before reuse needs an explicit choice to save a copy', async () => {
    const { target } = create(
        {},
        {
            upload: async (file, folderId, options) => (options.checkDuplicate ? { duplicate: image } : image),
            item: async () => ({ ...image, archived: true }),
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['photo'], 'A.png', { type: 'image/png' })]);
    button(target, 'Reuse existing').click();
    await settle();
    assert.match(target.textContent, /no longer available/);
    assert.doesNotMatch(target.textContent, /Reuse existing/);
    button(target, 'Save separate copy').click();
    await settle();
    assert.ok(target.querySelector('[data-upload-status="saved"]'));
});

test('a gallery cannot reuse a duplicate it already contains', async () => {
    const { target } = create(
        { standalone: false, onSelectImages: () => {}, excludedIds: [image.id] },
        { upload: async () => ({ duplicate: image }) },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['photo'], 'A.png', { type: 'image/png' })]);
    assert.match(target.textContent, /Already in this gallery/);
    assert.doesNotMatch(target.textContent, /Reuse existing/);
});

test('image-only selectors filter library and reject PDF uploads before any request', async () => {
    const { target, calls } = create({ standalone: false, onSelectImage: () => {} });
    await settle();
    assert.equal(calls.list[0].kind, 'image');
    assert.equal(calls.list[0].summary, false);
    assert.equal(target.querySelectorAll('.media-image-grid li').length, 1);
    assert.equal(target.querySelector('[data-media-tab="video"]'), null);
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    assert.doesNotMatch(target.querySelector('input[type=file]').getAttribute('accept'), /pdf/);
    await files(target, [new window.File(['%PDF-1.7'], 'Guide.pdf', { type: 'application/pdf' })]);
    assert.equal(calls.uploads.length, 0);
    assert.match(target.querySelector('[role=alert]').textContent, /1 file could not be uploaded/);
    assert.match(target.querySelector('.media-upload-queue').textContent, /image here/);
});

test('video link source saves reusable metadata and loads a provider player only after preview', async () => {
    const { target, calls } = create();
    await settle();
    target.querySelector('[data-media-tab="video"]').click();
    await settle();
    const link = target.querySelector('input[type=url]');
    assert.equal(window.document.activeElement, link);
    link.value = 'https://youtu.be/dQw4w9WgXcQ';
    link.dispatchEvent(new window.Event('input', { bubbles: true }));
    const name = target.querySelector('.media-video-link input[type=text]');
    name.value = 'Product tour';
    name.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Save video to library').click();
    await settle();
    assert.equal(calls.videos.length, 1);
    assert.deepEqual(
        { url: calls.videos[0].url, name: calls.videos[0].name, folderId: calls.videos[0].folderId },
        { url: link.value, name: 'Product tour', folderId: null },
    );
    assert.equal(target.querySelector('iframe'), null);
    button(target, 'Preview video').click();
    await settle();
    assert.equal(target.querySelector('iframe').getAttribute('src'), video.embedUrl);
});

test('library failures can retry without losing search or selected media', async () => {
    let fail = true;
    const { target } = create(
        {},
        {
            list: async () => {
                if (fail) throw new Error('Network unavailable');
                return { items: [image], total: 1, offset: 0 };
            },
        },
    );
    await settle();
    assert.match(target.querySelector('[role=alert]').textContent, /Network unavailable/);
    fail = false;
    button(target, 'Retry loading media').click();
    await settle();
    assert.equal(target.querySelector('[role=alert]'), null);
    assert.equal(target.querySelectorAll('.media-image-grid li').length, 1);
});

test('unmount aborts an in-flight upload and never inserts a late result', async () => {
    let complete, signal;
    const { target } = create(
        {},
        {
            upload: async (_file, _folder, options) => {
                signal = options.signal;
                return new Promise((resolve) => {
                    complete = resolve;
                });
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['image'], 'Photo.png', { type: 'image/png' })]);
    assert.equal(signal.aborted, false);
    assert.equal(button(target, 'Upload files').disabled, true);
    const handle = [...mounted].find((handle) => handle.target === target);
    await handle.dispose();
    mounted.delete(handle);
    assert.equal(signal.aborted, true);
    complete(image);
    await settle();
    assert.equal(target.querySelector('.media-saved-notice'), null);
});

test('stopping a batch aborts the active request and leaves later files unstarted', async () => {
    let count = 0,
        signal;
    const { target } = create(
        {},
        {
            upload: async (_file, _folder, options) => {
                count++;
                signal = options.signal;
                return new Promise((_resolve, reject) =>
                    signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), {
                        once: true,
                    }),
                );
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [
        new window.File(['a'], 'One.png', { type: 'image/png' }),
        new window.File(['b'], 'Two.png', { type: 'image/png' }),
    ]);
    button(target, 'Stop uploading').click();
    await settle();
    assert.equal(signal.aborted, true);
    assert.equal(count, 1);
    assert.match(target.querySelector('.media-saved-notice').textContent, /Upload stopped/);
    assert.equal(target.querySelector('.media-selected-info'), null);
});

test('an uploading picker can stop and close without trapping the writer', async () => {
    let closed = 0,
        signal;
    const { target } = create(
        {
            standalone: false,
            onSelectImage: () => {},
            onclose: () => {
                closed++;
            },
        },
        {
            upload: async (_file, _folder, options) => {
                signal = options.signal;
                return new Promise((_resolve, reject) =>
                    signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), {
                        once: true,
                    }),
                );
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['a'], 'Photo.png', { type: 'image/png' })]);
    button(target, 'Stop and close').click();
    await settle();
    assert.equal(closed, 0);
    assert.equal(signal.aborted, false);
    button(target, 'Keep current batch').click();
    await settle();
    assert.equal(signal.aborted, false);
    button(target, 'Stop and close').click();
    await settle();
    target.querySelector('.media-upload-discard button').click();
    await settle();
    assert.equal(closed, 1);
    assert.equal(signal.aborted, true);
    assert.equal(target.querySelector('.media-selected-info'), null);
});

test('gallery selection spans pages and filters, enforces its limit, and submits all chosen images together', async () => {
    const second = {
        ...image,
        id: 'f'.repeat(64) + '.png',
        src: '/media/images/' + 'f'.repeat(64) + '.png',
        name: 'Second photo',
    };
    const third = {
        ...image,
        id: '1'.repeat(64) + '.png',
        src: '/media/images/' + '1'.repeat(64) + '.png',
        name: 'Third photo',
    };
    let chosen,
        closed = 0;
    const { target } = create(
        {
            standalone: false,
            onSelectImages: (value) => {
                chosen = value;
            },
            onclose: () => {
                closed++;
            },
            maxSelection: 2,
        },
        {
            list: async (query) =>
                query.filter.kind === 'unfiled'
                    ? { items: [third], total: 1, offset: 0 }
                    : query.offset
                      ? { items: [third], total: 3, offset: 2 }
                      : { items: [image, second], total: 3, offset: 0 },
        },
    );
    await settle();
    button(target, 'Choose Mountain photo').click();
    button(target, 'Load more').click();
    await settle();
    button(target, 'Choose Second photo').click();
    await settle();
    assert.match(target.querySelector('.media-selection-count').textContent, /2 of 2/);
    button(target, 'Choose Third photo').click();
    await settle();
    assert.match(target.querySelector('[role=alert]').textContent, /Choose up to 2/);
    button(target, 'No collection').click();
    await settle();
    assert.equal(target.querySelectorAll('.media-image-grid li').length, 1);
    button(target, 'Add 2 images').click();
    await settle();
    assert.deepEqual(
        chosen.map((item) => item.id),
        [image.id, second.id],
    );
    assert.equal(closed, 1);
});
test('gallery uploads select new images up to capacity while retaining every completed upload', async () => {
    const second = {
        ...image,
        id: 'f'.repeat(64) + '.png',
        src: '/media/images/' + 'f'.repeat(64) + '.png',
        name: 'New second',
    };
    const third = {
        ...image,
        id: '1'.repeat(64) + '.png',
        src: '/media/images/' + '1'.repeat(64) + '.png',
        name: 'New third',
    };
    let uploads = 0,
        chosen;
    const { target } = create(
        {
            standalone: false,
            onSelectImages: (value) => {
                chosen = value;
            },
            maxSelection: 2,
        },
        {
            list: async () => ({ items: [image], total: 1, offset: 0 }),
            upload: async () => (++uploads === 1 ? second : third),
        },
    );
    await settle();
    button(target, 'Choose Mountain photo').click();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [
        new window.File(['a'], 'Two.png', { type: 'image/png' }),
        new window.File(['b'], 'Three.png', { type: 'image/png' }),
    ]);
    assert.equal(uploads, 2);
    assert.match(target.querySelector('.media-selection-count').textContent, /2 of 2/);
    assert.match(target.querySelector('.media-saved-notice').textContent, /extra image was saved without selecting/);
    button(target, 'Add 2 images').click();
    await settle();
    assert.deepEqual(
        chosen.map((item) => item.id),
        [image.id, second.id],
    );
});

test('editing an image inside a column updates that placement through the real picker', async () => {
    const holder = window.document.createElement('div');
    window.document.body.append(holder);
    const editor = new Editor({
        element: holder,
        extensions: contentExtensions(),
        content: {
            type: 'doc',
            content: [
                {
                    type: 'section',
                    content: [
                        {
                            type: 'columns',
                            content: [
                                {
                                    type: 'column',
                                    content: [
                                        {
                                            type: 'image',
                                            attrs: {
                                                src: image.src,
                                                alt: 'Original',
                                                caption: 'Before',
                                                size: 'full',
                                                naturalWidth: 1600,
                                                naturalHeight: 900,
                                            },
                                        },
                                    ],
                                },
                                {
                                    type: 'column',
                                    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Other column' }] }],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    });
    try {
        let position = null;
        editor.state.doc.descendants((node, pos) => {
            if (node.type.name === 'image') position = pos;
        });
        let closed = false;
        const { target } = create({
            editor,
            position,
            index: 0,
            standalone: false,
            kind: 'image',
            onclose: () => {
                closed = true;
            },
        });
        await settle();
        const caption = [...target.querySelectorAll('label')]
            .find((label) => label.textContent.trim() === 'Caption')
            .querySelector('input');
        assert.equal(caption.value, 'Before');
        assert.equal(
            [...target.querySelectorAll('label')]
                .find((label) => label.textContent.trim() === 'Alternative text')
                .querySelector('input').value,
            'Original',
        );
        const zoom = [...target.querySelectorAll('label')]
            .find((label) => label.textContent.includes('When readers select this image'))
            .querySelector('select');
        assert.equal(zoom.value, 'enlarge');
        zoom.value = 'inline';
        zoom.dispatchEvent(new window.Event('change', { bubbles: true }));
        caption.value = 'After';
        caption.dispatchEvent(new window.Event('input', { bubbles: true }));
        target.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
        await settle();
        assert.equal(closed, true);
        assert.equal(editor.state.doc.nodeAt(position).attrs.caption, 'After');
        assert.equal(editor.state.doc.nodeAt(position).attrs.zoom, false);
        assert.match(editor.getHTML(), /data-zoom="false"/);
        assert.equal(editor.getText().includes('Other column'), true);
    } finally {
        editor.destroy();
        holder.remove();
    }
});

test('changing an image source resets old placement text to the newly chosen library defaults', async () => {
    const next = {
        ...image,
        id: '2'.repeat(64) + '.png',
        src: '/media/images/' + '2'.repeat(64) + '.png',
        name: 'Different image',
        alt: '',
        caption: '',
    };
    const holder = window.document.createElement('div');
    window.document.body.append(holder);
    const editor = new Editor({
        element: holder,
        extensions: contentExtensions(),
        content: {
            type: 'doc',
            content: [
                {
                    type: 'image',
                    attrs: {
                        src: image.src,
                        alt: 'Previous image description',
                        caption: 'Previous image caption',
                        size: 'full',
                    },
                },
            ],
        },
    });
    try {
        const { target } = create(
            { editor, index: 0, standalone: false, kind: 'image' },
            { list: async () => ({ items: [image, next], total: 2, offset: 0 }) },
        );
        await settle();
        button(target, 'Choose Different image').click();
        await settle();
        const field = (label) =>
            [...target.querySelectorAll('label')]
                .find((item) => item.textContent.trim() === label)
                .querySelector('input');
        assert.equal(field('Alternative text').value, '');
        assert.equal(field('Caption').value, '');
    } finally {
        editor.destroy();
        holder.remove();
    }
});

test('choosing the same PDF or video keeps the current placement title and caption', async () => {
    for (const [item, kind, title, label] of [
        [pdf, 'file', 'Read the handbook', 'Link text'],
        [video, 'video', 'Watch our introduction', 'Video title'],
    ]) {
        const holder = window.document.createElement('div');
        window.document.body.append(holder);
        const attrs = {
            src: item.src,
            name: item.name,
            mediaId: item.id,
            title,
            caption: 'Written for this placement',
            size: item.bytes,
        };
        const editor = new Editor({
            element: holder,
            extensions: contentExtensions(),
            content: { type: 'doc', content: [{ type: kind, attrs }] },
        });
        try {
            const { target } = create({ editor, index: 0, standalone: false, kind });
            await settle();
            button(target, 'Choose ' + item.name).click();
            await settle();
            const field = [...target.querySelectorAll('label')]
                .find((field) => field.textContent.trim() === label)
                .querySelector('input');
            assert.equal(field.value, title);
            target.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
            await settle();
            assert.equal(editor.state.doc.child(0).attrs.title, title);
            if (kind === 'video') assert.equal(editor.state.doc.child(0).attrs.caption, attrs.caption);
        } finally {
            editor.destroy();
            holder.remove();
        }
    }
});

test('upload results stay reviewable and explicit continuation reveals new files despite old live/oldest filters', async () => {
    const { target, calls } = create();
    await settle();
    const change = (label, value) => {
        const select = target.querySelector('select[aria-label="' + label + '"]');
        select.value = value;
        select.dispatchEvent(new window.Event('change', { bubbles: true }));
    };
    change('Filter by usage', 'live');
    change('Sort media', 'oldest');
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['photo'], 'New photo.png', { type: 'image/png' })]);
    assert.equal(target.querySelector('[data-media-tab="upload"]').getAttribute('aria-selected'), 'true');
    assert.equal(target.querySelectorAll('[data-upload-status=saved]').length, 1);
    assert.equal(window.document.activeElement, target.querySelector('.media-upload-summary'));
    button(target, 'View uploaded files').click();
    await settle();
    assert.equal(calls.list.at(-1).usage, 'all');
    assert.equal(calls.list.at(-1).sort, 'newest');
    assert.equal(window.document.activeElement, target.querySelector('.media-image-browser'));
    assert.equal(target.querySelector('.media-selected-info strong').textContent, image.name);
});

test('a single image picker reviews the chosen uploaded result before insertion instead of silently using the last file', async () => {
    const second = {
        ...image,
        id: '2'.repeat(64) + '.png',
        src: '/media/images/' + '2'.repeat(64) + '.png',
        alt: 'Second image',
    };
    const first = { ...image, alt: 'First image' };
    let uploads = 0,
        chosen;
    const { target } = create(
        {
            standalone: false,
            onSelectImage: (value) => {
                chosen = value;
            },
        },
        { upload: async () => (++uploads === 1 ? first : second) },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [
        new window.File(['one'], 'One.png', { type: 'image/png' }),
        new window.File(['two'], 'Two.png', { type: 'image/png' }),
    ]);
    assert.equal(button(target, 'Use featured image').disabled, true);
    assert.match(target.querySelector('[data-selected=true]').textContent, /Two.png/);
    button(target, 'Review One.png').click();
    await settle();
    assert.equal(target.querySelector('[data-media-tab="library"]').getAttribute('aria-selected'), 'true');
    assert.equal(button(target, 'Use featured image').disabled, false);
    button(target, 'Use featured image').click();
    await settle();
    assert.equal(chosen.src, first.src);
    assert.equal(chosen.alt, 'First image');
});

test('starting another batch asks before replacing unfinished retryable files and keeps them when cancelled', async () => {
    let requests = 0;
    const { target } = create(
        {},
        {
            upload: async () => {
                if (++requests === 1) throw new Error('Connection lost');
                return image;
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    const one = new window.File(['one'], 'One.png', { type: 'image/png' }),
        two = new window.File(['two'], 'Two.png', { type: 'image/png' });
    await files(target, [one]);
    await files(target, [two]);
    assert.equal(requests, 1);
    assert.match(target.querySelector('.media-upload-discard').textContent, /Replace unfinished/);
    button(target, 'Keep current batch').click();
    await settle();
    assert.match(target.querySelector('.media-upload-queue').textContent, /One.png/);
    await files(target, [two]);
    button(target, 'Replace batch').click();
    await settle();
    assert.equal(requests, 2);
    assert.match(target.querySelector('[data-upload-status=saved]').textContent, /Two.png/);
    assert.equal(target.querySelector('[data-upload-status=failed]'), null);
});

test('clearing an unfinished batch is explicit and never means deleting saved media', async () => {
    const { target } = create(
        {},
        {
            upload: async () => {
                throw new Error('Connection lost');
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['one'], 'One.png', { type: 'image/png' })]);
    button(target, 'Clear results').click();
    await settle();
    assert.match(target.querySelector('.media-upload-discard').textContent, /Saved files stay in your library/);
    const escape = new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    target.querySelector('.media-upload-discard').dispatchEvent(escape);
    await settle();
    assert.equal(escape.defaultPrevented, true);
    assert.equal(target.querySelector('.media-upload-discard'), null);
    assert.equal(target.querySelectorAll('[data-upload-status=failed]').length, 1);
    button(target, 'Clear results').click();
    await settle();
    button(target, 'Clear batch').click();
    await settle();
    assert.equal(target.querySelector('.media-upload-queue'), null);
});

test('oversized batches do not replace existing results or upload a partial silent subset', async () => {
    const { target, calls } = create();
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    const file = new window.File(['one'], 'One.png', { type: 'image/png' });
    await files(target, [file]);
    await files(target, Array(21).fill(file));
    assert.equal(calls.uploads.length, 1);
    assert.equal(target.querySelectorAll('[data-upload-status=saved]').length, 1);
    assert.match(target.querySelector('[role=alert]').textContent, /No files from this selection were uploaded/);
});

test('leaving the browser protects unfinished uploads until their retry state is deliberately cleared', async () => {
    let signal;
    const { target } = create(
        {},
        {
            upload: async (_file, _folder, options) => {
                signal = options.signal;
                return new Promise((_resolve, reject) =>
                    signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), {
                        once: true,
                    }),
                );
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['one'], 'One.png', { type: 'image/png' })]);
    const before = new window.Event('beforeunload', { cancelable: true });
    window.dispatchEvent(before);
    assert.equal(before.defaultPrevented, true);
    button(target, 'Stop uploading').click();
    await settle();
    const stopped = new window.Event('beforeunload', { cancelable: true });
    window.dispatchEvent(stopped);
    assert.equal(stopped.defaultPrevented, true);
    button(target, 'Clear results').click();
    await settle();
    button(target, 'Clear batch').click();
    await settle();
    const after = new window.Event('beforeunload', { cancelable: true });
    window.dispatchEvent(after);
    assert.equal(after.defaultPrevented, false);
});

test('inserting saved gallery images still protects other unfinished uploads in the same picker', async () => {
    let requests = 0,
        chosen,
        closed = 0;
    const { target } = create(
        {
            standalone: false,
            onSelectImages: (value) => {
                chosen = value;
            },
            onclose: () => {
                closed++;
            },
        },
        {
            upload: async () => {
                if (++requests === 2) throw new Error('Offline');
                return image;
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [
        new window.File(['one'], 'One.png', { type: 'image/png' }),
        new window.File(['two'], 'Two.png', { type: 'image/png' }),
    ]);
    button(target, 'Add 1 image').click();
    await settle();
    assert.equal(chosen, undefined);
    assert.equal(closed, 0);
    assert.match(target.querySelector('.media-upload-discard').textContent, /Leave unfinished uploads/);
    button(target, 'Keep current batch').click();
    await settle();
    assert.equal(chosen, undefined);
    button(target, 'Add 1 image').click();
    await settle();
    button(target, 'Add images and close').click();
    await settle();
    assert.deepEqual(
        chosen.map((item) => item.id),
        [image.id],
    );
    assert.equal(closed, 1);
});

test('retry waits for explicit session recovery before uploading pending files and can cancel that check', async () => {
    let requests = 0,
        resolveSession,
        checkSignal;
    const { target } = create(
        {},
        {
            upload: async () => {
                if (++requests === 1) throw Object.assign(new Error('Sign in again'), { status: 401 });
                return image;
            },
            refreshSession: async ({ signal }) => {
                checkSignal = signal;
                return new Promise((resolve, reject) => {
                    resolveSession = resolve;
                    signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), {
                        once: true,
                    });
                });
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['one'], 'One.png', { type: 'image/png' })]);
    button(target, 'Retry unfinished files').click();
    await settle();
    assert.equal(requests, 1);
    assert.match(target.querySelector('[role=status]').textContent, /Checking your session/);
    button(target, 'Stop checking').click();
    await settle();
    assert.equal(checkSignal.aborted, true);
    assert.equal(requests, 1);
    button(target, 'Retry unfinished files').click();
    await settle();
    resolveSession();
    await settle();
    assert.equal(requests, 2);
    assert.equal(target.querySelectorAll('[data-upload-status=saved]').length, 1);
});

test('failed same-account session recovery keeps the file pending without attempting another upload', async () => {
    let requests = 0;
    const { target } = create(
        {},
        {
            upload: async () => {
                requests++;
                throw Object.assign(new Error('Sign in again'), { status: 401 });
            },
            refreshSession: async () => {
                throw new Error('A different account is signed in.');
            },
        },
    );
    await settle();
    target.querySelector('[data-media-tab="upload"]').click();
    await settle();
    await files(target, [new window.File(['one'], 'One.png', { type: 'image/png' })]);
    button(target, 'Retry unfinished files').click();
    await settle();
    assert.equal(requests, 1);
    assert.equal(target.querySelectorAll('[data-upload-status=failed]').length, 1);
    assert.match(target.querySelector('[role=alert]').textContent, /different account/);
});
