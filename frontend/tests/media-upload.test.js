import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileModule, createTestDom } from './helpers/svelte.js';

let compiled, dom, window, mountUpload;
const mounted = new Set();
const settle = () => new Promise((resolve) => setTimeout(resolve, 15));
const savedMedia = {
    id: 'a'.repeat(64) + '.png',
    kind: 'image',
    src: '/media/images/original.png',
    thumbnailSrc: '/media/images/a.png/sizes/320',
};
const row = (status, fields = {}) => ({
    id: status,
    name: 'Landscape.png',
    bytes: 15000,
    status,
    retryable: true,
    ...fields,
});
function create(props = {}) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    const handle = mountUpload(target, { onfiles: () => {}, onstop: () => {}, ...props });
    mounted.add({ target, ...handle });
    return { target, ...handle };
}
function button(target, text) {
    const button = [...target.querySelectorAll('button')].find((item) => item.textContent.trim() === text);
    assert.ok(button, 'Button exists: ' + text);
    return button;
}
function transferEvent(type, { files = [], types = ['Files'], relatedTarget = null } = {}) {
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    Object.defineProperties(event, {
        dataTransfer: { value: { files, types } },
        relatedTarget: { value: relatedTarget },
    });
    return event;
}
before(async () => {
    compiled = await compileModule({
        source: [
            "import {mount,unmount,flushSync} from 'svelte';",
            'import Component from ' +
                JSON.stringify(pathToFileURL(resolve('frontend/cms/MediaUpload.svelte')).pathname) +
                ';',
            'export function mountUpload(target,props){const instance=mount(Component,{target,props});flushSync();return {instance,destroy:()=>unmount(instance)};}',
        ].join('\n'),
    });
    dom = createTestDom('https://cms.test/admin/media');
    window = dom.window;
    mountUpload = (await compiled.load()).mountUpload;
});
afterEach(async () => {
    for (const handle of mounted) {
        await handle.destroy();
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

test('choosing files explains immediate shared storage and limits, then passes the files without a destination step', async () => {
    const selected = [];
    const { target } = create({
        kind: 'image',
        folders: [{ id: 'brand', name: 'Brand assets' }],
        collectionId: 'brand',
        onfiles: (files) => selected.push(files),
    });
    assert.match(target.textContent, /20 files at a time/);
    assert.match(target.textContent, /Upload starts immediately/);
    assert.equal(target.querySelector('select').value, 'brand');
    assert.match(target.textContent, /20 megapixels/);
    const input = target.querySelector('input[type=file]');
    assert.match(input.accept, /\.jpeg/);
    let opened = 0;
    input.click = () => {
        opened++;
    };
    button(target, 'Choose files').click();
    assert.equal(opened, 1);
    const file = new window.File(['photo'], 'Photo.png', { type: 'image/png' });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    assert.deepEqual(selected, [[file]]);
    assert.equal(input.value, '');
    assert.equal(target.querySelector('select').value, 'brand');
});

test('the whole upload panel accepts file drops while ignoring text and safely blocking drops during an active batch', async () => {
    const file = new window.File(['%PDF-1.7'], 'Guide.pdf', { type: 'application/pdf' });
    const received = [];
    const { target } = create({ onfiles: (files) => received.push(files) });
    const heading = target.querySelector('h3');
    const text = transferEvent('dragover', { types: ['text/plain'] });
    button(target, 'Choose files').dispatchEvent(text);
    assert.equal(text.defaultPrevented, false);
    const drag = transferEvent('dragover');
    heading.dispatchEvent(drag);
    await settle();
    assert.equal(drag.defaultPrevented, true);
    assert.ok(target.querySelector('.media-upload-panel.is-dragging'));
    heading.dispatchEvent(transferEvent('dragleave', { relatedTarget: target.querySelector('button') }));
    await settle();
    assert.ok(target.querySelector('.media-upload-panel.is-dragging'), 'child transitions retain the drop cue');
    const drop = transferEvent('drop', { files: [file] });
    button(target, 'Choose files').dispatchEvent(drop);
    await settle();
    assert.equal(drop.defaultPrevented, true);
    assert.deepEqual(received, [[file]]);
    assert.equal(target.querySelector('.media-upload-panel.is-dragging'), null);
    const active = create({ busy: true, onfiles: (files) => received.push(files) });
    const blocked = transferEvent('drop', { files: [file] });
    active.target.querySelector('h3').dispatchEvent(blocked);
    await settle();
    assert.equal(blocked.defaultPrevented, true);
    assert.equal(received.length, 1);
    assert.equal(button(active.target, 'Choose files').disabled, true);
});

test('active uploads announce one concise batch summary, keep per-file context, and offer stop instead of idle actions', () => {
    const items = [
        row('saved', { id: 'one', media: savedMedia }),
        row('uploading', { id: 'two', name: 'Guide.pdf' }),
        row('queued', { id: 'three', name: 'Next.png' }),
    ];
    let stopped = 0;
    const { target } = create({
        busy: true,
        items,
        onstop: () => {
            stopped++;
        },
        onretry: () => {},
        onclear: () => {},
        onview: () => {},
    });
    assert.equal(target.querySelectorAll('[role=status]').length, 1);
    assert.match(target.querySelector('[role=status]').textContent, /Uploading 2 of 3/);
    assert.match(target.querySelector('.media-upload-summary').textContent, /1 saved · 0 failed · 2 remaining/);
    assert.equal(target.querySelector('progress').value, 1);
    assert.equal(target.querySelector('.media-upload-queue').getAttribute('aria-live'), null);
    assert.match(target.querySelectorAll('.media-upload-file-copy')[1].textContent, /PDF · 15 KB/);
    assert.equal(
        [...target.querySelectorAll('button')].some((item) => /Retry|Clear|View uploaded/.test(item.textContent)),
        false,
    );
    button(target, 'Stop uploading').click();
    assert.equal(stopped, 1);
    const single = create({ busy: true, items: [row('uploading')] });
    assert.equal(
        single.target.querySelector('progress').hasAttribute('value'),
        false,
        'one in-flight file has no invented byte percentage',
    );
});

test('completed results show safe thumbnails, selection, actionable errors and explicit continuation without event arguments', async () => {
    let continued,
        reviewed,
        retried = 0,
        cleared = 0;
    const items = [
        row('saved', { media: savedMedia, retryable: false }),
        row('failed', { name: 'Guide.pdf', message: 'Temporary network failure.' }),
        row('failed', { id: 'invalid', name: 'Script.svg', message: 'Choose an image.', retryable: false }),
    ];
    const { target, instance } = create({
        items,
        selectedIds: [savedMedia.id],
        continueLabel: 'Continue to image details',
        onview: (...args) => {
            continued = args;
        },
        onreview: (media) => {
            reviewed = media;
        },
        onretry: () => {
            retried++;
        },
        onclear: () => {
            cleared++;
        },
    });
    assert.match(target.querySelector('[role=status]').textContent, /2 files to review/);
    assert.equal(target.querySelector('img').getAttribute('src'), savedMedia.thumbnailSrc);
    assert.equal(target.querySelectorAll('img[src="/media/images/original.png"]').length, 0);
    assert.match(target.querySelector('[data-selected=true]').textContent, /Saved\s*· Selected/);
    assert.match(target.querySelector('[data-upload-status=failed]').textContent, /Temporary network failure/);
    button(target, 'Continue to image details').click();
    assert.deepEqual(continued, []);
    button(target, 'Review').click();
    assert.equal(reviewed.id, savedMedia.id);
    button(target, 'Retry unfinished files').click();
    assert.equal(retried, 1);
    button(target, 'Clear results').click();
    assert.equal(cleared, 1);
    instance.focusResults();
    await settle();
    assert.equal(window.document.activeElement, target.querySelector('.media-upload-summary'));
    const invalid = create({ items: [row('failed', { retryable: false })], onretry: () => {} });
    assert.equal(
        [...invalid.target.querySelectorAll('button')].some((item) => item.textContent === 'Retry unfinished files'),
        false,
    );
});
