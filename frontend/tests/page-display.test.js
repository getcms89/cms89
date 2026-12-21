import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileComponent, createTestDom } from './helpers/svelte.js';
import { insertBlock } from './helpers/editor.js';
import { updateDynamicBlock, canInsertDynamicBlock } from '../editor/core/dynamic-block.js';

const pageId = 'a'.repeat(32);
const defaultSeo = {
    title: '',
    description: '',
    socialTitle: '',
    socialDescription: '',
    socialImage: null,
    noIndex: false,
};
const documentWith = (text) => ({
    type: 'doc',
    content: [{ type: 'paragraph', attrs: { textAlign: null }, content: [{ type: 'text', text }] }],
    version: 1,
});
const mounted = new Set();
let window, mountPage, compiled, dom;
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
function configuration(page = {}) {
    return {
        page: {
            id: pageId,
            title: 'Homepage',
            slug: 'homepage',
            document: documentWith('Welcome home'),
            version: 3,
            status: 'draft',
            hasUnpublishedChanges: false,
            publishedSlug: null,
            updatedAt: null,
            ...page,
        },
        csrf: 'page-csrf',
        saveUrl: '/admin/editor/api/pages/' + pageId,
        editUrl: '/admin/editor/pages/' + pageId,
        previewUrl: '/admin/editor/preview',
        listUrl: '/admin/pages',
        publicBase: '/',
        recoveryKey: 'test:display:' + pageId,
        imageUploadUrl: '/admin/editor/images',
        mediaLibraryUrl: '/admin/editor/media',
        mediaFoldersUrl: '/admin/editor/media/folders',
        mediaFolderUrl: '/admin/editor/media/folders/{id}',
        mediaMoveUrl: '/admin/editor/media/items/{id}',
    };
}
function button(target, label) {
    const value = [...target.querySelectorAll('button')].find((item) => item.textContent.trim() === label);
    assert.ok(value, 'Button exists: ' + label);
    return value;
}
function storedCopies(scope) {
    const { localStorage } = window;
    return Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index))
        .filter((key) => key === scope || key.startsWith(scope + ':copy:'))
        .map((key) => ({ key, raw: localStorage.getItem(key) }));
}
function latestRecovery(scope) {
    return storedCopies(scope).at(-1)?.raw ?? null;
}
async function enterTitle(target, title) {
    const input = target.querySelector('.document-title');
    input.value = title;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
}
function checkbox(target, label) {
    const value = [...target.querySelectorAll('.page-display-option')]
        .find((item) => item.textContent.trim() === label)
        ?.querySelector('input');
    assert.ok(value, 'Display control exists: ' + label);
    return value;
}
async function toggle(target, label, checked) {
    const input = checkbox(target, label);
    input.checked = checked;
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
}
async function save(target) {
    target.querySelector('.document-title').dispatchEvent(
        new window.KeyboardEvent('keydown', {
            key: 's',
            code: 'KeyS',
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
        }),
    );
    await settle();
}
function create(config = configuration(), respond) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    const requests = [];
    globalThis.fetch = async (url, options) => {
        const request = { url, options, payload: options.body === undefined ? null : JSON.parse(options.body) };
        requests.push(request);
        if (respond) return respond(request);
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    };
    const dispose = mountPage(target, config);
    mounted.add({ target, dispose });
    return { target, requests };
}

before(async () => {
    compiled = await compileComponent('frontend/cms/PageEditor.svelte');
    dom = createTestDom('https://cms.test/admin/editor/pages/' + pageId);
    window = dom.window;
    const { mountComponent } = await compiled.load();
    mountPage = (target, config) => mountComponent(target, { config });
});
afterEach(async () => {
    for (const handle of mounted) {
        await handle.dispose();
        handle.target.remove();
    }
    mounted.clear();
    window.localStorage.clear();
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await compiled?.cleanup();
    }
});

test('legacy pages default to visible title/date and unchanged recovery does not block editing', async () => {
    const config = configuration();
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: { title: config.page.title, slug: config.page.slug, document: config.page.document },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    assert.ok(target.querySelector('.recovery-banner') === null);
    assert.equal(checkbox(target, 'Show page title').checked, true);
    assert.equal(checkbox(target, 'Show publication date').checked, true);
    assert.equal(latestRecovery(config.recoveryKey), null);
    await toggle(target, 'Show page title', false);
    await toggle(target, 'Show publication date', false);
    assert.equal(target.querySelector('.document-title').value, 'Homepage');
    const local = JSON.parse(latestRecovery(config.recoveryKey));
    assert.equal(local.draft.showTitle, false);
    assert.equal(local.draft.showDate, false);
    await save(target);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].options.method, 'PUT');
    assert.equal(requests[0].options.headers['X-CSRF-Token'], 'page-csrf');
    assert.equal(requests[0].payload.title, 'Homepage');
    assert.equal(Object.hasOwn(requests[0].payload, 'excerpt'), false);
    assert.equal(target.querySelector('.post-excerpt'), null);
    assert.equal(requests[0].payload.showTitle, false);
    assert.equal(requests[0].payload.showDate, false);
    assert.equal(requests[0].payload.version, 3);
    assert.equal(latestRecovery(config.recoveryKey), null);
});

test('preview uses unsaved display choices while preserving the internal title', async () => {
    const { target, requests } = create(configuration(), async () => ({
        ok: true,
        status: 200,
        redirected: false,
        text: async () => '<html><body>Preview body</body></html>',
    }));
    await settle();
    await toggle(target, 'Show page title', false);
    button(target, 'Preview').click();
    await settle();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, '/admin/editor/preview');
    assert.deepEqual(requests[0].payload, {
        title: 'Homepage',
        document: documentWith('Welcome home'),
        showTitle: false,
        showDate: true,
        seo: defaultSeo,
        pageId,
        sidebar: [],
    });
    assert.equal(target.querySelector('iframe').getAttribute('srcdoc'), '<html><body>Preview body</body></html>');
    assert.equal(checkbox(target, 'Show page title').checked, false);
});

for (const oldResponse of ['success', 'failure']) {
    test('a dismissed preview cannot replace a newer preview after a late ' + oldResponse, async () => {
        let finishFirst;
        const { target, requests } = create(configuration(), () => ({
            ok: true,
            status: 200,
            redirected: false,
            text: () =>
                requests.length === 1
                    ? new Promise((resolve, reject) => {
                          finishFirst =
                              oldResponse === 'success'
                                  ? () => resolve('<h1>Old preview</h1>')
                                  : () => reject(new Error('Old preview failed'));
                      })
                    : Promise.resolve('<h1>Latest preview</h1>'),
        }));
        await settle();
        button(target, 'Preview').click();
        await settle();
        target.querySelector('button[aria-label="Close preview"]').click();
        assert.equal(requests[0].options.signal.aborted, true);
        await enterTitle(target, 'Revised title');
        button(target, 'Preview').click();
        await settle();
        assert.equal(requests[1].payload.title, 'Revised title');
        assert.equal(target.querySelector('iframe').getAttribute('srcdoc'), '<h1>Latest preview</h1>');
        finishFirst();
        await settle();
        assert.equal(target.querySelector('.rich-preview-dialog').open, true);
        assert.equal(target.querySelector('iframe').getAttribute('srcdoc'), '<h1>Latest preview</h1>');
        assert.equal(target.querySelector('.editor-error'), null);
    });
}

test('a private preview failure can be retried without leaving the dialog or saving', async () => {
    let attempt = 0;
    const { target, requests } = create(configuration(), () =>
        attempt++ === 0
            ? { ok: false, status: 503 }
            : { ok: true, status: 200, text: async () => '<h1>Restored connection</h1>' },
    );
    await settle();
    button(target, 'Preview').click();
    await settle();
    assert.equal(target.querySelector('.rich-preview-dialog').open, true);
    assert.match(target.querySelector('.rich-preview-dialog [role=alert]').textContent, /could not be loaded/);
    button(target, 'Retry preview').click();
    await settle();
    assert.equal(target.querySelector('iframe').getAttribute('srcdoc'), '<h1>Restored connection</h1>');
    assert.equal(target.querySelector('.editor-error'), null);
    assert.equal(requests.length, 2);
    assert.ok(requests.every((request) => request.url === '/admin/editor/preview'));
});

test('the winning tab clears its own checkpoint and leaves the conflicting tab available to recover', async () => {
    const config = configuration();
    let completeWinner;
    const respond = ({ payload }) =>
        payload.title === 'Winning tab'
            ? new Promise((resolve) => {
                  completeWinner = () =>
                      resolve({
                          ok: true,
                          status: 200,
                          json: async () => ({ ...config.page, ...payload, version: 4 }),
                      });
              })
            : { ok: false, status: 409, json: async () => ({ message: 'Another editor saved this page.' }) };
    const first = create(config, respond);
    const second = create(config, respond);
    await settle();
    await enterTitle(first.target, 'Winning tab');
    await save(first.target);
    await enterTitle(second.target, 'Conflicting tab');
    await save(second.target);
    assert.match(second.target.querySelector('.editor-save-status').textContent, /draft kept locally/);
    assert.equal(storedCopies(config.recoveryKey).length, 2);
    completeWinner();
    await settle();
    assert.deepEqual(
        storedCopies(config.recoveryKey).map((copy) => JSON.parse(copy.raw).draft.title),
        ['Conflicting tab'],
    );

    const reopened = create(configuration({ title: 'Winning tab', version: 4 }));
    await settle();
    button(reopened.target, 'Restore local draft').click();
    await settle();
    assert.equal(reopened.target.querySelector('.document-title').value, 'Conflicting tab');
    assert.equal(reopened.requests.length, 0);
});

test('first save moves only that editor’s pending checkpoint and leaves the other new draft reachable', async () => {
    const firstConfig = { ...configuration({ version: 0, title: '', slug: '' }), recoveryKey: 'test:display:new' };
    const otherId = 'c'.repeat(32);
    const secondConfig = {
        ...configuration({ id: otherId, version: 0, title: '', slug: '' }),
        recoveryKey: firstConfig.recoveryKey,
        saveUrl: firstConfig.saveUrl.replace(pageId, otherId),
        editUrl: firstConfig.editUrl.replace(pageId, otherId),
    };
    let finishFirst;
    let finishLatest;
    const respond = ({ url, payload }) => {
        if (url === secondConfig.saveUrl)
            return { ok: false, status: 503, json: async () => ({ message: 'Could not save right now.' }) };
        if (payload.version === 0)
            return new Promise((resolve) => {
                finishFirst = () =>
                    resolve({
                        ok: true,
                        status: 200,
                        json: async () => ({ ...firstConfig.page, ...payload, version: 1 }),
                    });
            });
        return new Promise((resolve) => {
            finishLatest = () =>
                resolve({
                    ok: true,
                    status: 200,
                    json: async () => ({ ...firstConfig.page, ...payload, version: 2 }),
                });
        });
    };
    const first = create(firstConfig, respond);
    const second = create(secondConfig, respond);
    await settle();
    await enterTitle(first.target, 'First new draft');
    await save(first.target);
    await enterTitle(first.target, 'Newer edits from first tab');
    await enterTitle(second.target, 'Second new draft');
    await save(second.target);
    finishFirst();
    await settle();
    assert.equal(JSON.parse(latestRecovery(firstConfig.recoveryKey)).draft.title, 'Second new draft');
    const savedScope = 'test:display:' + pageId;
    assert.equal(JSON.parse(latestRecovery(savedScope)).draft.title, 'Newer edits from first tab');

    const reopened = create(configuration({ title: 'First new draft', slug: 'first-new-draft', version: 1 }));
    await settle();
    assert.match(reopened.target.querySelector('.recovery-banner').textContent, /unsaved draft on this browser/);
    assert.equal(reopened.target.querySelector('.recovery-banner select'), null);
    finishLatest();
    await settle();
    assert.equal(latestRecovery(savedScope), null);
    assert.equal(JSON.parse(latestRecovery(firstConfig.recoveryKey)).draft.title, 'Second new draft');
});

test('independent local copies can be selected and one failed restore can download its own draft', async () => {
    const config = { ...configuration({ version: 0, title: '', slug: '' }), recoveryKey: 'test:display:new' };
    const savedCopies = [
        { id: 'b'.repeat(32), title: 'Newer browser draft', time: '2026-01-01T11:00:00Z' },
        { id: 'c'.repeat(32), title: 'Older browser draft', time: '2026-01-01T09:00:00Z' },
    ];
    for (const [index, { id, title, time }] of savedCopies.entries()) {
        window.localStorage.setItem(
            config.recoveryKey + ':copy:' + index,
            JSON.stringify({
                id,
                version: 0,
                time,
                draft: { ...config.page, title, slug: 'local-draft' },
            }),
        );
    }
    const { target, requests } = create(config, () => ({
        ok: false,
        status: 503,
        json: async () => ({ message: 'Temporarily unavailable.' }),
    }));
    await settle();
    const picker = target.querySelector('.recovery-banner select');
    assert.match(picker.options[0].textContent, /Newer browser draft/);
    assert.match(picker.options[1].textContent, /Older browser draft/);
    picker.selectedIndex = 1;
    picker.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    assert.match(requests[0].url, new RegExp(savedCopies[1].id + '$'));
    assert.equal(target.querySelector('.document-title').value, '');
    assert.match(target.querySelector('.editor-error').textContent, /Temporarily unavailable/);
    const createObjectURL = URL.createObjectURL;
    const anchor = window.HTMLAnchorElement.prototype;
    const click = anchor.click;
    let blob, filename;
    URL.createObjectURL = (file) => {
        blob = file;
        return 'blob:recovery-test';
    };
    anchor.click = function () {
        filename = this.download;
    };
    try {
        button(target, 'Download local copy').click();
        assert.equal(JSON.parse(await blob.text()).title, 'Older browser draft');
        assert.equal(filename, 'local-draft.json');
    } finally {
        URL.createObjectURL = createObjectURL;
        anchor.click = click;
    }
    button(target, 'Continue editing').click();
    await settle();
    assert.equal(window.document.activeElement, target.querySelector('.document-title'));
    button(target, 'Review browser drafts').click();
    await settle();
    assert.equal(target.querySelector('.recovery-banner select').options.length, 2);
    assert.equal(window.document.activeElement, target.querySelector('.recovery-banner select'));
    assert.equal(storedCopies(config.recoveryKey).length, 2);
});

test('recovery restores hidden title/date choices and includes them in the next save', async () => {
    const config = configuration();
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Recovered homepage',
                slug: 'homepage',
                document: documentWith('Recovered body'),
                showTitle: false,
                showDate: false,
            },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    assert.ok(target.querySelector('.recovery-banner'));
    assert.equal(checkbox(target, 'Show page title').disabled, true);
    assert.equal(checkbox(target, 'Show publication date').disabled, true);
    assert.equal(target.querySelector('.document-title').disabled, true);
    assert.equal(target.querySelector('.tiptap').getAttribute('contenteditable'), 'false');
    button(target, 'Restore local draft').click();
    await settle();
    assert.ok(target.querySelector('[aria-label="Review recovered draft"]'));
    assert.equal(checkbox(target, 'Show page title').checked, false);
    assert.equal(checkbox(target, 'Show publication date').checked, false);
    assert.equal(target.querySelector('.document-title').value, 'Recovered homepage');
    assert.equal(target.querySelector('.tiptap').textContent, 'Recovered body');
    assert.equal(target.querySelector('.document-title').disabled, false);
    assert.equal(target.querySelector('.tiptap').getAttribute('contenteditable'), 'true');
    await save(target);
    assert.equal(requests[0].payload.showTitle, false);
    assert.equal(requests[0].payload.showDate, false);
    assert.equal(requests[0].payload.title, 'Recovered homepage');
    assert.equal(requests[0].payload.document.content[0].content[0].text, 'Recovered body');
    assert.equal(requests[0].payload.version, 3);
    assert.equal(latestRecovery(config.recoveryKey), null);
});

test('a recovered draft can be compared with newer server work and only an explicit save replaces it', async () => {
    const config = configuration({ version: 4, title: 'Server revision', document: documentWith('Server body') });
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: { title: 'Browser revision', slug: 'homepage', document: documentWith('Local body') },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    window.dispatchEvent(new window.Event('online'));
    await new Promise((resolve) => setTimeout(resolve, 1250));
    assert.equal(requests.length, 0);
    assert.equal(JSON.parse(latestRecovery(config.recoveryKey)).version, 3);
    assert.equal(button(target, 'Publish').disabled, true);
    button(target, 'Review saved version').click();
    await settle();
    assert.equal(target.querySelector('.document-title').value, 'Server revision');
    assert.equal(target.querySelector('.tiptap').textContent, 'Server body');
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(target.querySelector('.document-title').value, 'Browser revision');
    assert.equal(target.querySelector('.tiptap').textContent, 'Local body');
    button(target, 'Save recovered draft').click();
    await settle();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].payload.version, 4);
    assert.equal(requests[0].payload.title, 'Browser revision');
    assert.equal(latestRecovery(config.recoveryKey), null);
    assert.equal(target.querySelector('[aria-label="Review recovered draft"]'), null);
});

for (const node of [
    { type: 'futureBlock' },
    { type: 'paragraph', attrs: { futureOption: 'local edit' }, content: [{ type: 'text', text: 'Welcome home' }] },
]) {
    test('an unsupported ' + node.type + ' draft remains downloadable without losing data', async (t) => {
        const config = configuration();
        const draft = { ...config.page, document: { version: 1, type: 'doc', content: [node] } };
        window.localStorage.setItem(config.recoveryKey, JSON.stringify({ id: pageId, version: 3, draft }));
        const { target, requests } = create(config);
        await settle();
        assert.equal(button(target, 'Restore local draft').disabled, true);
        let downloaded;
        t.mock.method(URL, 'createObjectURL', (blob) => {
            downloaded = blob;
            return 'blob:test';
        });
        t.mock.method(window.HTMLAnchorElement.prototype, 'click', () => {});
        button(target, 'Download local copy').click();
        assert.deepEqual(JSON.parse(await downloaded.text()), draft);
        assert.ok(latestRecovery(config.recoveryKey));
        assert.equal(requests.length, 0);
    });
}

test('a rejected block restores neither metadata nor body and keeps the browser copy', async () => {
    const config = configuration();
    config.customBlocks = [{ name: 'example', label: 'Example', maxInstances: 1 }];
    const block = { type: 'dynamicBlock', attrs: { name: 'example', settings: {} } };
    const draft = {
        ...config.page,
        title: 'Local changes',
        document: { version: 1, type: 'doc', content: [block, block] },
    };
    window.localStorage.setItem(config.recoveryKey, JSON.stringify({ id: pageId, version: 2, draft }));
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    assert.match(target.textContent, /cannot be restored/);
    assert.equal(target.querySelector('.document-title').value, config.page.title);
    assert.match(target.querySelector('.ProseMirror').textContent, /Welcome home/);
    assert.equal(JSON.parse(latestRecovery(config.recoveryKey)).draft.document.content.length, 2);
    assert.equal(requests.length, 0);
});

test('a refused browser-only draft cannot change the identity of a new page', async () => {
    const config = configuration({ version: 0, title: 'Events', slug: '' });
    config.recoveryKey = 'test:display:new';
    config.customBlocks = [{ name: 'example', label: 'Example', maxInstances: 1 }];
    const block = { type: 'dynamicBlock', attrs: { name: 'example', settings: {} } };
    const draft = {
        ...config.page,
        title: 'Other',
        slug: 'other',
        document: { version: 1, type: 'doc', content: [block, block] },
    };
    window.localStorage.setItem(config.recoveryKey, JSON.stringify({ id: 'b'.repeat(32), version: 0, draft }));
    const { target, requests } = create(config, ({ options, payload }) =>
        options.method === 'GET'
            ? { ok: false, status: 404, json: async () => ({ message: 'Not saved' }) }
            : { ok: true, status: 200, json: async () => ({ ...config.page, ...payload, version: 1 }) },
    );
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    assert.match(target.textContent, /cannot be restored/);
    button(target, 'Continue editing').click();
    await settle();
    await save(target);
    assert.equal(requests.find(({ options }) => options.method === 'PUT').url, config.saveUrl);
});

test('a rejected switch back to the saved body keeps recovery review paused', async () => {
    const config = configuration();
    config.customBlocks = [{ name: 'example', label: 'Example', maxInstances: 1 }];
    const block = { type: 'dynamicBlock', attrs: { name: 'example', settings: {} } };
    const draft = { ...config.page, title: 'Browser copy' };
    config.page.document = { version: 1, type: 'doc', content: [block, block] };
    window.localStorage.setItem(config.recoveryKey, JSON.stringify({ id: pageId, version: 2, draft }));
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    button(target, 'Review saved version').click();
    await settle();
    assert.match(target.textContent, /cannot be restored/);
    assert.ok(button(target, 'Save recovered draft'));
    assert.equal(target.querySelector('.document-title').value, 'Browser copy');
    assert.equal(requests.length, 0);
});

test('choosing the server draft after reviewing the recovered copy sends no write', async () => {
    const config = configuration();
    config.page.document.content[0].type = 'heading';
    config.page.document.content[0].attrs = { level: 2 };
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 2,
            draft: { ...config.page, title: 'Local changes' },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    button(target, 'Review saved version').click();
    await settle();
    assert.equal(target.querySelector('.ProseMirror').lastElementChild.tagName, 'H2');
    button(target, 'Discard local copy').click();
    await settle();
    assert.equal(target.querySelector('.document-title').value, config.page.title);
    assert.equal(target.querySelector('.document-title').disabled, false);
    assert.equal(requests.length, 0);
    assert.equal(latestRecovery(config.recoveryKey), null);
});

for (const inspectLocal of [true, false]) {
    test(
        'a successful first save is recovered from the new-page screen ' +
            (inspectLocal ? 'after reviewing the browser copy' : 'when choosing the server copy directly'),
        async () => {
            const config = configuration({ version: 0, title: '', slug: '' });
            config.recoveryKey = 'test:display:new';
            const recoveredId = 'b'.repeat(32);
            window.localStorage.setItem(
                config.recoveryKey,
                JSON.stringify({
                    id: recoveredId,
                    version: 0,
                    draft: { ...config.page, title: 'Browser copy', slug: 'page' },
                }),
            );
            const { target, requests } = create(config, async ({ options }) => {
                assert.equal(options.method, 'GET');
                return {
                    ok: true,
                    status: 200,
                    redirected: false,
                    json: async () => ({
                        ...config.page,
                        id: recoveredId,
                        version: 2,
                        title: 'Saved copy',
                        slug: 'page',
                    }),
                };
            });
            await settle();
            if (inspectLocal) {
                button(target, 'Restore local draft').click();
                await settle();
                button(target, 'Review saved version').click();
                await settle();
            }
            button(target, 'Discard local copy').click();
            await settle();
            assert.equal(target.querySelector('.document-title').value, 'Saved copy');
            assert.equal(window.location.pathname, '/admin/editor/pages/' + recoveredId);
            assert.equal(latestRecovery(config.recoveryKey), null);
            assert.equal(requests.length, 1);
        },
    );
}

test('display edits made during a save remain pending and are saved with the next version', async () => {
    const config = configuration();
    let finish;
    const { target, requests } = create(config, async (request) => {
        const result = {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
        if (requests.length === 1)
            return new Promise((resolve) => {
                finish = () => resolve(result);
            });
        return result;
    });
    await settle();
    await toggle(target, 'Show page title', false);
    await save(target);
    assert.equal(requests.length, 1);
    await toggle(target, 'Show publication date', false);
    finish();
    await settle();
    assert.equal(requests.length, 2);
    assert.equal(requests[0].payload.showDate, true);
    assert.equal(requests[1].payload.showTitle, false);
    assert.equal(requests[1].payload.showDate, false);
    assert.equal(requests[1].payload.version, 4);
    assert.equal(checkbox(target, 'Show page title').checked, false);
    assert.equal(checkbox(target, 'Show publication date').checked, false);
    assert.match(target.querySelector('.editor-save-status').textContent, /Draft saved/);
    assert.equal(latestRecovery(config.recoveryKey), null);
});

function postConfiguration(page = {}) {
    const config = configuration({ ...page, excerpt: page.excerpt ?? '' });
    return {
        ...config,
        contentType: 'post',
        mediaContentType: 'post',
        supportsMinorCorrections: true,
        saveUrl: '/admin/editor/api/posts/' + pageId,
        editUrl: '/admin/editor/posts/' + pageId,
        previewUrl: '/admin/editor/post-preview',
        listUrl: '/admin/posts',
        publicBase: '/blog/',
        recoveryKey: 'test:display:post:' + pageId,
    };
}
test('editors without revision support keep the original publish controls', async () => {
    const { target } = create({
        ...postConfiguration({ status: 'published', publishedSlug: 'homepage', hasUnpublishedChanges: true }),
        supportsMinorCorrections: false,
    });
    await settle();
    assert.doesNotMatch(target.textContent, /Minor correction/);
    assert.equal(button(target, 'Update live post').disabled, false);
});

test('the private preview receives the current minor correction choice', async () => {
    const { target, requests } = create(
        postConfiguration({ status: 'published', publishedSlug: 'homepage', hasUnpublishedChanges: true }),
        async () => ({ ok: true, redirected: false, text: async () => '<p>Preview</p>' }),
    );
    await settle();
    const minor = [...target.querySelectorAll('label')].find((label) => label.textContent.includes('Minor correction'));
    minor.querySelector('input').click();
    button(target, 'Preview').click();
    await settle();
    assert.equal(requests[0].payload.minor, true);
    assert.equal(requests[0].payload.postId, pageId);
    assert.equal(requests[0].payload.slug, 'homepage');
});

test('a minor correction applies only to the next post publication and survives a draft save', async () => {
    const { target, requests } = create(
        postConfiguration({ status: 'published', publishedSlug: 'homepage', hasUnpublishedChanges: true }),
    );
    await settle();
    const minor = [...target.querySelectorAll('label')]
        .find((label) => label.textContent.includes('Minor correction'))
        .querySelector('input');
    minor.click();
    await enterExcerpt(target, 'A spelling correction');
    button(target, 'Update live post').click();
    await settle();
    assert.equal(requests[0].payload.minor, undefined);
    assert.deepEqual(requests.at(-1).payload, { version: 4, minor: true });
    assert.equal(minor.checked, false);
});

async function enterExcerpt(target, text) {
    const input = target.querySelector('.post-excerpt');
    assert.ok(input);
    input.value = text;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
}

test('post mode reuses the editor with post labels, excerpt autosave and its own preview endpoint', async () => {
    const config = postConfiguration({ title: 'First post', slug: 'first-post' });
    const { target, requests } = create(config, async (request) => {
        if (request.url === config.previewUrl)
            return {
                ok: true,
                status: 200,
                redirected: false,
                text: async () => '<html><body>Post preview</body></html>',
            };
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    });
    await settle();
    assert.equal(target.querySelector('.editor-topbar a').textContent.trim(), '← Posts');
    assert.equal(target.querySelector('.document-title').getAttribute('placeholder'), 'Untitled post');
    assert.ok(target.querySelector('aside[aria-label="Post settings"]'));
    assert.equal(target.querySelector('.post-excerpt').getAttribute('maxlength'), '500');
    assert.equal(target.querySelector('.document-slug>span').textContent, '/blog/');
    await enterExcerpt(target, 'A short introduction.');
    const recovery = JSON.parse(latestRecovery(config.recoveryKey));
    assert.equal(recovery.draft.excerpt, 'A short introduction.');
    await save(target);
    assert.equal(requests[0].url, config.saveUrl);
    assert.equal(requests[0].payload.excerpt, 'A short introduction.');
    assert.equal(window.document.title, 'Edit post · CMS89');
    assert.equal(window.location.pathname, config.editUrl);
    button(target, 'Preview').click();
    await settle();
    assert.equal(requests[1].url, config.previewUrl);
    assert.equal(requests[1].payload.excerpt, 'A short introduction.');
    assert.equal(target.querySelector('.rich-preview-toolbar strong').textContent, 'Post preview');
    assert.equal(target.querySelector('iframe').getAttribute('title'), 'Private post preview');
});

test('post recovery restores excerpt and display choices without reading another content type recovery key', async () => {
    const config = postConfiguration();
    const pageConfig = configuration();
    window.localStorage.setItem(
        pageConfig.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: { title: 'Page recovery', slug: 'page', document: documentWith('Page') },
        }),
    );
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Recovered post',
                slug: 'post',
                document: documentWith('Recovered post body'),
                showTitle: false,
                showDate: true,
                excerpt: 'Recovered introduction',
            },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    assert.ok(target.querySelector('.recovery-banner'));
    assert.equal(target.querySelector('.post-excerpt').disabled, true);
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(target.querySelector('.post-excerpt').value, 'Recovered introduction');
    assert.equal(checkbox(target, 'Show post title').checked, false);
    await save(target);
    assert.equal(requests[0].payload.excerpt, 'Recovered introduction');
    assert.equal(requests[0].payload.title, 'Recovered post');
    assert.ok(latestRecovery(pageConfig.recoveryKey));
});

test('excerpt changes made during a post save use the next version and keep the latest introduction', async () => {
    const config = postConfiguration();
    let finish;
    const { target, requests } = create(config, async (request) => {
        const result = {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
        if (requests.length === 1)
            return new Promise((resolve) => {
                finish = () => resolve(result);
            });
        return result;
    });
    await settle();
    await enterExcerpt(target, 'First introduction');
    await save(target);
    assert.equal(requests.length, 1);
    await enterExcerpt(target, 'Latest introduction');
    finish();
    await settle();
    assert.equal(requests.length, 2);
    assert.equal(requests[0].payload.excerpt, 'First introduction');
    assert.equal(requests[1].payload.excerpt, 'Latest introduction');
    assert.equal(requests[1].payload.version, 4);
    assert.equal(target.querySelector('.post-excerpt').value, 'Latest introduction');
    assert.match(target.querySelector('.editor-save-status').textContent, /Draft saved/);
});

test('the post image picker starts with reusable images and offers an explicit current-post usage view', async () => {
    const config = postConfiguration();
    const { target, requests } = create(config, async (request) => ({
        ok: true,
        status: 200,
        redirected: false,
        json: async () =>
            request.url === config.mediaFoldersUrl ? { folders: [] } : { items: [], total: 0, offset: 0, limit: 24 },
    }));
    await settle();
    target.querySelector('button[aria-label="Image"]').click();
    await settle();
    assert.ok(target.querySelector('.media-library-dialog'));
    assert.ok([...target.querySelectorAll('button')].some((item) => item.textContent === 'Used in this post'));
    const initialRequest = requests.find((item) => item.url.startsWith(config.mediaLibraryUrl + '?'));
    const initialUrl = new URL(initialRequest.url, 'https://cms.test');
    assert.equal(initialUrl.searchParams.get('kind'), 'image');
    assert.equal(initialUrl.searchParams.has('contentId'), false);
    button(target, 'Used in this post').click();
    await settle();
    const request = requests.filter((item) => item.url.startsWith(config.mediaLibraryUrl + '?')).at(-1);
    assert.ok(request);
    const url = new URL(request.url, 'https://cms.test');
    assert.equal(url.searchParams.get('contentType'), 'post');
    assert.equal(url.searchParams.get('contentId'), pageId);
    assert.match(target.textContent, /No media saved on this post yet/);
    assert.match(target.textContent, /Reuse across pages and posts/);
});

test('the blog page can move its URL and previews the unsaved introduction with its presentation context', async () => {
    const config = configuration({ title: 'Journal', slug: 'blog', routeKey: 'blog.index' });
    const { target, requests } = create(config, async () => ({
        ok: true,
        status: 200,
        redirected: false,
        text: async () => '<html><body>Live post list and draft introduction</body></html>',
    }));
    await settle();
    assert.equal(target.querySelector('.document-slug input').disabled, false);
    assert.equal(target.querySelector('.document-title').disabled, false);
    assert.match(target.textContent, /Posts, categories and tags follow this URL/);
    await toggle(target, 'Show page title', false);
    button(target, 'Preview').click();
    await settle();
    assert.equal(requests[0].payload.pageId, pageId);
    assert.equal(requests[0].payload.showTitle, false);
    assert.equal(requests[0].payload.title, 'Journal');
    assert.equal(
        target.querySelector('iframe').getAttribute('srcdoc'),
        '<html><body>Live post list and draft introduction</body></html>',
    );
});

const featuredAsset = {
    id: 'e'.repeat(64) + '.png',
    name: 'Header photo',
    src: '/media/images/' + 'e'.repeat(64) + '.png',
    width: 1600,
    height: 1000,
    bytes: 240000,
    mimeType: 'image/png',
    createdAt: '2026-11-01T12:00:00+00:00',
    folderId: null,
    scope: 'site',
    usages: [],
};
async function chooseFeatured(target) {
    button(target, 'Choose featured image').click();
    await settle();
    assert.ok(target.querySelector('.media-library-dialog'));
    assert.equal(target.querySelector('.media-placement [aria-label="Image adjustments"]'), null);
    target.querySelector('button[aria-label="Choose Header photo"]').click();
    await settle();
    const alt = target.querySelector('.media-placement input[maxlength="500"]');
    alt.value = 'A quiet mountain landscape';
    alt.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Use featured image').click();
    await settle();
}
test('featured image selection reuses the library without inserting into the post body and reaches save and preview', async () => {
    const config = postConfiguration();
    const { target, requests } = create(config, async (request) => {
        if (request.url === config.mediaFoldersUrl)
            return { ok: true, status: 200, redirected: false, json: async () => ({ folders: [] }) };
        if (request.options.method !== 'PUT' && request.url !== config.previewUrl)
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({ items: [featuredAsset], total: 1, offset: 0, limit: 24 }),
            };
        if (request.url === config.previewUrl)
            return {
                ok: true,
                status: 200,
                redirected: false,
                text: async () => '<html><body>Featured image preview</body></html>',
            };
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    });
    await settle();
    await chooseFeatured(target);
    assert.equal(target.querySelector('.media-library-dialog'), null);
    assert.equal(target.querySelector('.featured-image-preview').getAttribute('src'), featuredAsset.src);
    assert.equal(target.querySelector('.featured-image-alt').value, 'A quiet mountain landscape');
    assert.equal(target.querySelector('.tiptap img'), null);
    assert.equal(target.querySelector('.tiptap').textContent, 'Welcome home');
    const cached = JSON.parse(latestRecovery(config.recoveryKey));
    assert.deepEqual(cached.draft.featuredImage, {
        src: featuredAsset.src,
        alt: 'A quiet mountain landscape',
        naturalWidth: 1600,
        naturalHeight: 1000,
    });
    await save(target);
    const saved = requests.find((request) => request.options.method === 'PUT');
    assert.equal(saved.payload.featuredImage.src, featuredAsset.src);
    assert.equal(saved.payload.featuredImage.alt, 'A quiet mountain landscape');
    assert.deepEqual(saved.payload.document, documentWith('Welcome home'));
    button(target, 'Preview').click();
    await settle();
    assert.equal(
        requests.find((request) => request.url === config.previewUrl).payload.featuredImage.src,
        featuredAsset.src,
    );
});
test('removing a featured image during a save queues the removal with the next version', async () => {
    const config = postConfiguration({
        featuredImage: { src: featuredAsset.src, alt: 'Original', naturalWidth: 1600, naturalHeight: 1000 },
    });
    let finish;
    const { target, requests } = create(config, async (request) => {
        const response = {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
        if (requests.length === 1)
            return new Promise((resolve) => {
                finish = () => resolve(response);
            });
        return response;
    });
    await settle();
    const alt = target.querySelector('.featured-image-alt');
    alt.value = 'An edited description';
    alt.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    await save(target);
    assert.equal(requests.length, 1);
    button(target, 'Remove featured image').click();
    await settle();
    finish();
    await settle();
    assert.equal(requests.length, 2);
    assert.equal(requests[0].payload.featuredImage.alt, 'An edited description');
    assert.equal(requests[1].payload.featuredImage, null);
    assert.equal(requests[1].payload.version, 4);
    assert.equal(target.querySelector('.featured-image-preview'), null);
    assert.match(target.querySelector('.editor-save-status').textContent, /Draft saved/);
});
test('post recovery restores featured-image placement and keeps it in the next versioned save', async () => {
    const config = postConfiguration();
    const featuredImage = {
        src: featuredAsset.src,
        alt: 'Recovered description',
        naturalWidth: 1600,
        naturalHeight: 1000,
    };
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Recovered cover',
                slug: 'homepage',
                document: documentWith('Recovered story'),
                showTitle: true,
                showDate: true,
                excerpt: '',
                featuredImage,
            },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(target.querySelector('.featured-image-preview').getAttribute('src'), featuredAsset.src);
    assert.equal(target.querySelector('.featured-image-alt').value, 'Recovered description');
    await save(target);
    assert.deepEqual(requests[0].payload.featuredImage, featuredImage);
    assert.equal(requests[0].payload.title, 'Recovered cover');
});

test('the CMS registers a configurable Blog posts block for pages without embedding post content', async () => {
    const settings = { layout: 'grid', columns: 3, pageSize: 9, showImage: true, showExcerpt: true, showDate: true };
    const config = configuration({
        document: {
            version: 1,
            type: 'doc',
            content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'Before the feed' }] },
                { type: 'dynamicBlock', attrs: { name: 'blog.posts', settings } },
                { type: 'paragraph', content: [{ type: 'text', text: 'After the feed' }] },
            ],
        },
    });
    const { target, requests } = create(config);
    await settle();
    const block = target.querySelector('.dynamic-block-node[data-block-name="blog.posts"]');
    assert.ok(block);
    assert.equal(block.querySelector('.dynamic-block-heading strong').textContent, 'Blog posts');
    assert.equal(block.querySelector('.blog-feed-editor-preview').dataset.layout, 'grid');
    assert.equal(block.querySelectorAll('.blog-feed-example-card').length, 3);
    const cardLayout = block.querySelector('select[data-setting="cardLayout"]');
    assert.equal(cardLayout.value, 'theme');
    cardLayout.value = 'equal';
    cardLayout.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    const pagination = block.querySelector('input[data-setting="showPagination"]');
    assert.equal(pagination.checked, true);
    pagination.checked = false;
    pagination.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    const layout = block.querySelector('select[data-setting="layout"]');
    layout.value = 'list';
    layout.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    const columns = block.querySelector('select[data-setting="columns"]');
    columns.value = '2';
    columns.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    const excerpt = block.querySelector('input[data-setting="showExcerpt"]');
    excerpt.checked = false;
    excerpt.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
    assert.equal(block.querySelector('.blog-feed-editor-preview').dataset.layout, 'list');
    assert.equal(block.querySelector('.blog-feed-example-excerpt'), null);
    await save(target);
    const saved = requests[0].payload.document.content;
    assert.equal(saved[0].content[0].text, 'Before the feed');
    assert.equal(saved[2].content[0].text, 'After the feed');
    assert.deepEqual(saved[1], {
        type: 'dynamicBlock',
        attrs: {
            name: 'blog.posts',
            settings: {
                ...settings,
                layout: 'list',
                cardLayout: 'equal',
                columns: 2,
                showExcerpt: false,
                showPagination: false,
            },
        },
    });
    assert.equal(JSON.stringify(saved).includes('Example layout'), false);
});

function metadataField(target, label) {
    const item = [...target.querySelectorAll('.metadata-fields label')].find(
        (element) => element.textContent === label,
    );
    assert.ok(item, 'Metadata label exists: ' + label);
    const field = target.querySelector('[id="' + item.htmlFor + '"]');
    assert.ok(field);
    return field;
}
async function metadataInput(target, label, value) {
    const field = metadataField(target, label);
    field.value = value;
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
}
function tagInput(target) {
    const input = target.querySelector('input[role="combobox"]');
    assert.ok(input, 'Tag input exists');
    return input;
}
async function searchTags(target, name, remote = false) {
    const input = tagInput(target);
    input.focus();
    input.value = name;
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, remote ? 260 : 20));
    return input;
}
async function selectTag(target, name, remote = false) {
    await searchTags(target, name, remote);
    const option = [...target.querySelectorAll('[role="option"]')].find((item) => item.textContent.trim() === name);
    assert.ok(option, 'Existing tag option: ' + name);
    (option.querySelector('button') || option).click();
    await settle();
}
async function createTag(target, name) {
    await searchTags(target, name, true);
    const option = [...target.querySelectorAll('[role="option"]')].find(
        (item) => /Create tag/.test(item.textContent) && item.textContent.includes(name),
    );
    assert.ok(option, 'Create tag option: ' + name);
    (option.querySelector('button') || option).click();
    await settle();
}
function removeTag(target, name) {
    const remove = target.querySelector('button[aria-label="Remove tag ' + name + '"]');
    assert.ok(remove, 'Selected tag exists: ' + name);
    return remove;
}
function selectedTagCount(target) {
    return target.querySelectorAll('button[aria-label^="Remove tag "]').length;
}
test('search and taxonomy controls persist through local recovery, save, and draft preview', async () => {
    const category = 'c'.repeat(32),
        tag = 'd'.repeat(32);
    const config = postConfiguration();
    config.taxonomyTerms = [
        { id: category, type: 'category', name: 'Guides' },
        { id: tag, type: 'tag', name: 'Symfony' },
    ];
    const { target, requests } = create(config, async (request) =>
        request.url === config.previewUrl
            ? {
                  ok: true,
                  status: 200,
                  redirected: false,
                  text: async () => '<html><body>Metadata preview</body></html>',
              }
            : {
                  ok: true,
                  status: 200,
                  redirected: false,
                  json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
              },
    );
    await settle();
    await metadataInput(target, 'Search title', 'Search optimized title');
    await metadataInput(target, 'Search description', 'A useful description');
    await metadataInput(target, 'Sharing title', 'Sharing title');
    await metadataInput(target, 'Sharing description', 'Sharing summary');
    await toggle(target, 'Hide from search engines', true);
    await toggle(target, 'Guides', true);
    await selectTag(target, 'Symfony');
    const cached = JSON.parse(latestRecovery(config.recoveryKey));
    assert.deepEqual(cached.draft.taxonomyIds, [category, tag]);
    assert.deepEqual(cached.draft.seo, {
        ...defaultSeo,
        title: 'Search optimized title',
        description: 'A useful description',
        socialTitle: 'Sharing title',
        socialDescription: 'Sharing summary',
        noIndex: true,
    });
    assert.equal(target.querySelector('.search-result-preview strong').textContent, 'Search optimized title');
    button(target, 'Preview').click();
    await settle();
    assert.deepEqual(requests[0].payload.seo, cached.draft.seo);
    assert.deepEqual(requests[0].payload.taxonomyIds, [category, tag]);
    target.querySelector('.rich-preview-dialog').close();
    await save(target);
    assert.equal(requests[1].options.method, 'PUT');
    assert.deepEqual(requests[1].payload.seo, cached.draft.seo);
    assert.deepEqual(requests[1].payload.taxonomyIds, [category, tag]);
    assert.equal(latestRecovery(config.recoveryKey), null);
});

test('restoring older recovery data preserves current metadata and taxonomy defaults', async () => {
    const category = 'c'.repeat(32);
    const seo = { ...defaultSeo, title: 'Saved search title', description: 'Saved description', noIndex: true };
    const config = postConfiguration({ seo, taxonomyIds: [category] });
    config.taxonomyTerms = [{ id: category, type: 'category', name: 'Guides' }];
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: { title: 'Recovered body title', slug: 'homepage', document: documentWith('Recovered body') },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    assert.ok(target.querySelector('.recovery-banner'));
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(metadataField(target, 'Search title').value, 'Saved search title');
    assert.equal(target.querySelector('.taxonomy-settings input').checked, true);
    await save(target);
    assert.deepEqual(requests[0].payload.seo, seo);
    assert.deepEqual(requests[0].payload.taxonomyIds, [category]);
    assert.equal(requests[0].payload.title, 'Recovered body title');
});

test('metadata edited during a pending save survives the response and reaches the next version', async () => {
    const config = postConfiguration();
    let finish;
    const { target, requests } = create(config, async (request) => {
        const response = {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
        if (requests.length === 1)
            return new Promise((resolve) => {
                finish = () => resolve(response);
            });
        return response;
    });
    await settle();
    await metadataInput(target, 'Search title', 'First edit');
    await save(target);
    assert.equal(requests.length, 1);
    await metadataInput(target, 'Search title', 'Latest edit');
    finish();
    await settle();
    assert.equal(requests.length, 2);
    assert.equal(requests[0].payload.seo.title, 'First edit');
    assert.equal(requests[1].payload.seo.title, 'Latest edit');
    assert.equal(requests[1].payload.version, 4);
    assert.equal(metadataField(target, 'Search title').value, 'Latest edit');
    assert.match(target.querySelector('.editor-save-status').textContent, /Draft saved/);
});

test('taxonomy selection enforces the server cap and keeps overflow recovery available for correction', async () => {
    const ids = Array.from({ length: 52 }, (_, index) => index.toString(16).padStart(32, '0'));
    const config = postConfiguration();
    config.taxonomyTerms = ids.map((id, index) => ({ id, type: 'tag', name: 'Topic ' + index }));
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Recovered selection',
                slug: 'homepage',
                document: documentWith('Recovered body'),
                taxonomyIds: ids.slice(0, 51),
            },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(selectedTagCount(target), 51);
    assert.match(target.querySelector('.taxonomy-settings').textContent, /51 terms selected.*Choose up to 50/);
    assert.equal(tagInput(target).disabled, true);
    assert.equal(removeTag(target, 'Topic 0').disabled, false);
    removeTag(target, 'Topic 0').click();
    await settle();
    assert.equal(selectedTagCount(target), 50);
    assert.equal(tagInput(target).disabled, true);
    const input = tagInput(target);
    input.value = 'Topic 51';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await settle();
    assert.equal(selectedTagCount(target), 50, 'Synthetic events cannot overflow the server cap');
    removeTag(target, 'Topic 1').click();
    await settle();
    assert.equal(tagInput(target).disabled, false);
    await selectTag(target, 'Topic 51');
    assert.equal(selectedTagCount(target), 50);
    await save(target);
    assert.deepEqual(requests[0].payload.taxonomyIds, ids.slice(2));
    assert.equal(latestRecovery(config.recoveryKey), null);
});

test('recovered unavailable taxonomy selections stay visible until explicitly removed', async () => {
    const available = 'a'.repeat(32),
        deleted = 'b'.repeat(32);
    const config = postConfiguration();
    config.taxonomyTerms = [{ id: available, type: 'category', name: 'Guides' }];
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Offline draft',
                slug: 'homepage',
                document: documentWith('Recovered body'),
                taxonomyIds: [available, deleted],
            },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    const unavailable = [...target.querySelectorAll('.taxonomy-settings fieldset')].find(
        (fieldset) => fieldset.querySelector('legend').textContent === 'Unavailable topics',
    );
    assert.ok(unavailable);
    assert.match(unavailable.textContent, /no longer exist.*Remove them before saving/);
    assert.deepEqual(JSON.parse(latestRecovery(config.recoveryKey)).draft.taxonomyIds, [available, deleted]);
    const remove = unavailable.querySelector('button[aria-label="Remove unavailable topic bbbbbbbb"]');
    assert.ok(remove);
    remove.click();
    await settle();
    assert.ok(
        ![...target.querySelectorAll('.taxonomy-settings legend')].some(
            (legend) => legend.textContent === 'Unavailable topics',
        ),
    );
    assert.equal(checkbox(target, 'Guides').checked, true);
    await save(target);
    assert.deepEqual(requests[0].payload.taxonomyIds, [available]);
});

test('inline tags reuse existing records and create selected tags without losing categories or recovery', async () => {
    const category = { id: 'c'.repeat(32), type: 'category', name: 'Guides', slug: 'guides' };
    const existing = { id: 'd'.repeat(32), type: 'tag', name: 'Symfony', slug: 'symfony' };
    const created = { id: 'e'.repeat(32), type: 'tag', name: 'Svelte', slug: 'svelte', version: 1 };
    const config = postConfiguration({ taxonomyIds: [category.id] });
    config.taxonomyTerms = [category, existing];
    config.tagsUrl = '/admin/editor/tags';
    const respond = async (request) => {
        if (new URL(request.url, 'https://cms.test').pathname === config.tagsUrl) {
            if (request.options.method === 'POST')
                return { ok: true, status: 200, redirected: false, json: async () => created };
            const query = new URL(request.url, 'https://cms.test').searchParams.get('search');
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({ items: query.toLowerCase().includes('symfony') ? [existing] : [] }),
            };
        }
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    };
    const { target, requests } = create(config, respond);
    await settle();
    await selectTag(target, 'Symfony', true);
    await createTag(target, 'Svelte');
    assert.equal(checkbox(target, 'Guides').checked, true);
    assert.ok(removeTag(target, 'Symfony'));
    assert.ok(removeTag(target, 'Svelte'));
    assert.ok(!target.textContent.includes('Unavailable topics'));
    const cached = latestRecovery(config.recoveryKey);
    const ids = [category.id, existing.id, created.id];
    assert.deepEqual(JSON.parse(cached).draft.taxonomyIds, ids);
    const creation = requests.find(
        (request) => String(request.url) === config.tagsUrl && request.options.method === 'POST',
    );
    assert.ok(creation);
    assert.deepEqual(creation.payload, { name: 'Svelte' });
    assert.equal(creation.options.headers['X-CSRF-Token'], 'page-csrf');
    await save(target);
    assert.deepEqual(requests.find((request) => request.options.method === 'PUT').payload.taxonomyIds, ids);
    assert.equal(latestRecovery(config.recoveryKey), null);

    // The new record is part of the server catalog after a reload, while the
    // post's assignment still follows its normal draft/recovery workflow.
    const handle = [...mounted].find((handle) => handle.target === target);
    await handle.dispose();
    mounted.delete(handle);
    target.remove();
    window.localStorage.setItem(config.recoveryKey, cached);
    const reopened = create({ ...config, taxonomyTerms: [category, existing, created] }, respond);
    await settle();
    button(reopened.target, 'Restore local draft').click();
    await settle();
    assert.ok(removeTag(reopened.target, 'Symfony'));
    assert.ok(removeTag(reopened.target, 'Svelte'));
    assert.equal(checkbox(reopened.target, 'Guides').checked, true);
    await save(reopened.target);
    assert.deepEqual(reopened.requests.find((request) => request.options.method === 'PUT').payload.taxonomyIds, ids);
});

test('a tag created during an in-flight post save survives its response and queues the next version', async () => {
    const category = { id: 'c'.repeat(32), type: 'category', name: 'Guides', slug: 'guides' };
    const created = { id: 'e'.repeat(32), type: 'tag', name: 'Svelte', slug: 'svelte', version: 1 };
    const config = postConfiguration({ taxonomyIds: [category.id] });
    config.taxonomyTerms = [category];
    config.tagsUrl = '/admin/editor/tags';
    let finish;
    const { target, requests } = create(config, async (request) => {
        if (new URL(request.url, 'https://cms.test').pathname === config.tagsUrl)
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => (request.options.method === 'POST' ? created : { items: [] }),
            };
        const response = {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
        if (requests.filter((item) => item.options.method === 'PUT').length === 1)
            return new Promise((resolve) => {
                finish = () => resolve(response);
            });
        return response;
    });
    await settle();
    await enterExcerpt(target, 'First edit');
    await save(target);
    assert.equal(requests.filter((request) => request.options.method === 'PUT').length, 1);
    await createTag(target, 'Svelte');
    assert.ok(removeTag(target, 'Svelte'));
    finish();
    await settle();
    const saves = requests.filter((request) => request.options.method === 'PUT');
    assert.equal(saves.length, 2);
    assert.deepEqual(saves[0].payload.taxonomyIds, [category.id]);
    assert.deepEqual(saves[1].payload.taxonomyIds, [category.id, created.id]);
    assert.equal(saves[1].payload.version, 4);
    assert.ok(removeTag(target, 'Svelte'));
    assert.equal(checkbox(target, 'Guides').checked, true);
    assert.match(target.querySelector('.editor-save-status').textContent, /Draft saved/);
    assert.equal(latestRecovery(config.recoveryKey), null);
});

test('publishing waits for a pending tag creation and publishes the resulting saved assignment', async () => {
    const category = { id: 'c'.repeat(32), type: 'category', name: 'Guides', slug: 'guides' };
    const created = { id: 'e'.repeat(32), type: 'tag', name: 'Svelte', slug: 'svelte', version: 1 };
    const config = postConfiguration({ taxonomyIds: [category.id] });
    config.taxonomyTerms = [category];
    config.tagsUrl = '/admin/editor/tags';
    let finishTag,
        savedIds = [category.id],
        publishedIds = null;
    const { target, requests } = create(config, async (request) => {
        if (new URL(request.url, 'https://cms.test').pathname === config.tagsUrl) {
            if (request.options.method === 'POST')
                return new Promise((resolve) => {
                    finishTag = () => resolve({ ok: true, status: 200, redirected: false, json: async () => created });
                });
            return { ok: true, status: 200, redirected: false, json: async () => ({ items: [] }) };
        }
        if (request.options.method === 'PUT') {
            savedIds = [...request.payload.taxonomyIds];
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
            };
        }
        if (request.url === config.saveUrl + '/publish') {
            publishedIds = [...savedIds];
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({
                    ...config.page,
                    status: 'published',
                    hasUnpublishedChanges: false,
                    publishedSlug: config.page.slug,
                    version: request.payload.version + 1,
                }),
            };
        }
        throw new Error('Unexpected request: ' + request.url);
    });
    await settle();
    await createTag(target, 'Svelte');
    assert.equal(typeof finishTag, 'function');
    const publish = button(target, 'Publish');
    assert.equal(publish.disabled, true);
    publish.click();
    await settle();
    assert.equal(requests.filter((request) => request.url === config.saveUrl + '/publish').length, 0);
    assert.equal(publishedIds, null);
    finishTag();
    await settle();
    assert.ok(removeTag(target, 'Svelte'));
    assert.equal(button(target, 'Publish').disabled, false);
    button(target, 'Publish').click();
    await settle();
    const saveIndex = requests.findIndex((request) => request.options.method === 'PUT');
    const publishIndex = requests.findIndex((request) => request.url === config.saveUrl + '/publish');
    assert.ok(saveIndex >= 0 && publishIndex > saveIndex);
    assert.deepEqual(requests[saveIndex].payload.taxonomyIds, [category.id, created.id]);
    assert.equal(requests[publishIndex].payload.version, 4);
    assert.deepEqual(publishedIds, [category.id, created.id]);
    assert.match(target.querySelector('.editor-save-status').textContent, /Published/);
});

function sidebarOptions(overrides = {}) {
    const choice = { mode: 'variation', theme: 'editorial', area: 'mainSidebar', variationId: 'c'.repeat(32) };
    return {
        supported: true,
        theme: 'editorial',
        area: 'mainSidebar',
        allowNone: true,
        allowVariations: true,
        variations: [{ id: choice.variationId, name: 'Support', choice }],
        available: true,
        manageUrl: '/admin/appearance/editorial/variations',
        ...overrides,
    };
}
async function chooseSidebar(target, key) {
    const select = target.querySelector('.sidebar-selection select');
    assert.ok(select, 'Sidebar choices are available');
    select.value = key;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
}
test('page sidebar choices use theme permissions and reach save, recovery and private preview', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions();
    const { target, requests } = create(config, async (request) =>
        request.url === config.previewUrl
            ? { ok: true, status: 200, redirected: false, text: async () => '<p>Private preview</p>' }
            : {
                  ok: true,
                  status: 200,
                  redirected: false,
                  json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
              },
    );
    await settle();
    assert.equal(target.querySelector('.sidebar-selection select').value, 'default');
    assert.ok(target.querySelector('a[href="/admin/appearance/editorial/variations"]'));
    await chooseSidebar(target, 'c'.repeat(32));
    const choice = config.sidebarOptions.variations[0].choice;
    assert.deepEqual(JSON.parse(latestRecovery(config.recoveryKey)).draft.sidebar, choice);
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, choice);
    button(target, 'Preview').click();
    await settle();
    assert.deepEqual(requests.find((request) => request.url === config.previewUrl).payload.sidebar, choice);
    assert.equal(requests.find((request) => request.url === config.previewUrl).payload.pageId, pageId);
});
test('sidebar changes made during an in-flight save use the next version', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions();
    let finish;
    const { target, requests } = create(config, async (request) => {
        const result = {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
        if (!finish)
            return new Promise((resolve) => {
                finish = () => resolve(result);
            });
        return result;
    });
    await settle();
    await chooseSidebar(target, 'c'.repeat(32));
    await save(target);
    await chooseSidebar(target, 'none');
    finish();
    await settle();
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, config.sidebarOptions.variations[0].choice);
    assert.deepEqual(requests[1].payload.sidebar, { mode: 'none', theme: 'editorial', area: 'mainSidebar' });
    assert.equal(requests[1].payload.version, 4);
});
test('recovery keeps sidebar metadata and unavailable choices remain visible until replaced', async () => {
    const missing = { mode: 'variation', theme: 'atlas', area: 'mainSidebar', variationId: 'd'.repeat(32) };
    const config = configuration({ sidebar: missing });
    config.sidebarOptions = sidebarOptions({
        allowNone: false,
        allowVariations: false,
        variations: [],
        manageUrl: null,
    });
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Recovered sidebar page',
                slug: config.page.slug,
                document: config.page.document,
                sidebar: missing,
            },
        }),
    );
    const { target, requests } = create(config);
    await settle();
    assert.ok(target.querySelector('.recovery-banner'));
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-selection select').value, 'unavailable');
    assert.equal(target.querySelector('.sidebar-override').open, true);
    assert.match(target.querySelector('.sidebar-choice-warning').textContent, /unavailable/);
    assert.equal(target.querySelector('.sidebar-selection option[value="none"]'), null);
    assert.equal(target.querySelector('.sidebar-selection a'), null);
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, missing);
    await chooseSidebar(target, 'default');
    await save(target);
    assert.deepEqual(requests[1].payload.sidebar, []);
});
test('post mode never sends page sidebar metadata and unsupported themes offer no new overrides', async () => {
    const config = postConfiguration();
    config.sidebarOptions = sidebarOptions();
    const { target, requests } = create(config);
    await settle();
    assert.equal(target.querySelector('.sidebar-selection'), null);
    await toggle(target, 'Show post title', false);
    await save(target);
    assert.equal(Object.hasOwn(requests[0].payload, 'sidebar'), false);
    const page = configuration();
    page.sidebarOptions = sidebarOptions({
        supported: false,
        allowNone: false,
        allowVariations: false,
        variations: [],
        manageUrl: null,
    });
    const second = create(page);
    await settle();
    assert.equal(second.target.querySelector('.sidebar-selection select'), null);
    assert.match(second.target.querySelector('.sidebar-selection').textContent, /does not offer/);
});

test('returning from variation management refreshes choices without touching unsaved page state', async () => {
    const initialOptions = sidebarOptions({ refreshUrl: '/admin/editor/sidebar-options', label: 'Main sidebar' });
    const config = configuration({ sidebar: initialOptions.variations[0].choice });
    config.sidebarOptions = initialOptions;
    const company = {
        id: 'e'.repeat(32),
        name: 'Company',
        choice: { mode: 'variation', theme: 'editorial', area: 'mainSidebar', variationId: 'e'.repeat(32) },
    };
    const { target, requests } = create(config, async (request) =>
        request.url === initialOptions.refreshUrl
            ? {
                  ok: true,
                  status: 200,
                  redirected: false,
                  json: async () => ({ ...initialOptions, variations: [...initialOptions.variations, company] }),
              }
            : {
                  ok: true,
                  status: 200,
                  redirected: false,
                  json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
              },
    );
    await settle();
    const title = target.querySelector('.document-title');
    title.value = 'Unsaved work stays here';
    title.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    const cached = latestRecovery(config.recoveryKey);
    window.dispatchEvent(new window.Event('focus'));
    await settle();
    assert.equal(target.querySelector('.sidebar-selection select').value, 'c'.repeat(32));
    assert.ok(target.querySelector('.sidebar-selection option[value="' + company.id + '"]'));
    assert.equal(title.value, 'Unsaved work stays here');
    assert.equal(latestRecovery(config.recoveryKey), cached);
    assert.equal(requests.filter((request) => request.options.method === 'PUT').length, 0);
    assert.equal(requests[0].options.credentials, 'same-origin');
    await chooseSidebar(target, company.id);
    await save(target);
    assert.equal(requests.find((request) => request.options.method === 'PUT').payload.title, 'Unsaved work stays here');
    assert.deepEqual(requests.find((request) => request.options.method === 'PUT').payload.sidebar, company.choice);
});
test('failed choice refresh keeps the previous selection and supports a manual retry', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({ refreshUrl: '/admin/editor/sidebar-options' });
    let fail = true;
    const { target, requests } = create(config, async (request) => {
        if (request.url !== config.sidebarOptions.refreshUrl) throw new Error('Unexpected write');
        if (fail) return { ok: false, status: 403, redirected: false, json: async () => ({}) };
        return { ok: true, status: 200, redirected: false, json: async () => config.sidebarOptions };
    });
    await settle();
    await chooseSidebar(target, 'none');
    const before = latestRecovery(config.recoveryKey);
    button(target, 'Refresh choices').click();
    await settle();
    assert.match(target.querySelector('.sidebar-selection [role="alert"]').textContent, /could not be refreshed/);
    assert.equal(target.querySelector('.sidebar-selection select').value, 'none');
    assert.equal(latestRecovery(config.recoveryKey), before);
    fail = false;
    button(target, 'Refresh choices').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-selection [role="alert"]'), null);
    assert.equal(target.querySelector('.sidebar-selection select').value, 'none');
    assert.equal(requests.length, 2);
});
test('unmount cancels a pending refresh and removes the focus listener', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({ refreshUrl: '/admin/editor/sidebar-options' });
    let finish, signal;
    const { target, requests } = create(config, async (request) => {
        signal = request.options.signal;
        return new Promise((resolve) => {
            finish = () =>
                resolve({ ok: true, status: 200, redirected: false, json: async () => config.sidebarOptions });
        });
    });
    await settle();
    window.dispatchEvent(new window.Event('focus'));
    await settle();
    assert.equal(requests.length, 1);
    assert.equal(target.querySelector('.sidebar-selection select').disabled, true);
    assert.equal(button(target, 'Refreshing…').disabled, true);
    const handle = [...mounted].find((item) => item.target === target);
    await handle.dispose();
    mounted.delete(handle);
    assert.equal(signal.aborted, true);
    finish();
    await settle();
    window.dispatchEvent(new window.Event('focus'));
    await settle();
    assert.equal(requests.length, 1);
    assert.equal(target.querySelector('.sidebar-selection'), null);
});

test('malformed refreshed choices retain the sidebar draft and show a readable retry', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({ refreshUrl: '/admin/editor/sidebar-options' });
    let variants = [null];
    const { target } = create(config, async (request) => {
        assert.equal(request.url, config.sidebarOptions.refreshUrl);
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.sidebarOptions, variations: variants }),
        };
    });
    await settle();
    await chooseSidebar(target, 'c'.repeat(32));
    const before = latestRecovery(config.recoveryKey);
    for (const malformed of [null, [], { id: 'c'.repeat(32), name: 'Broken', choice: null }]) {
        variants = [malformed];
        button(target, 'Refresh choices').click();
        await settle();
        assert.match(
            target.querySelector('.sidebar-selection [role=alert]').textContent,
            /Sidebar choices could not be read/,
        );
        assert.equal(target.querySelector('.sidebar-selection select').value, 'c'.repeat(32));
        assert.equal(latestRecovery(config.recoveryKey), before);
        assert.equal(button(target, 'Refresh choices').disabled, false);
    }
    variants = config.sidebarOptions.variations;
    button(target, 'Refresh choices').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-selection [role=alert]'), null);
    assert.equal(target.querySelector('.sidebar-selection select').value, 'c'.repeat(32));
});

test('page layout follows its content-kind default without exposing a page override first', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({
        contextLabel: 'Pages',
        inheritedLabel: 'Company',
        inheritedMode: 'variation',
    });
    const { target, requests } = create(config);
    await settle();
    assert.equal(target.querySelector('.sidebar-inheritance strong').textContent, 'Company');
    assert.match(target.querySelector('.sidebar-inheritance').textContent, /Follows the pages default in Appearance/);
    const details = target.querySelector('.sidebar-override');
    assert.equal(details.open, false);
    assert.equal(target.querySelector('.sidebar-selection option[value=default]').textContent, 'Follow site default');
    assert.match(target.querySelector('.sidebar-choice-actions a').textContent, /Manage site sidebars/);
    assert.equal(requests.length, 0);
    assert.equal(latestRecovery(config.recoveryKey), null);
    details.querySelector('summary').click();
    await settle();
    assert.equal(details.open, true);
});

test('a page-only exception can be reset to the shared default without changing the shared arrangement', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({
        contextLabel: 'Pages',
        inheritedLabel: 'Company',
        inheritedMode: 'variation',
    });
    const { target, requests } = create(config);
    await settle();
    await chooseSidebar(target, 'none');
    assert.equal(target.querySelector('.sidebar-override').open, true);
    assert.match(target.querySelector('.sidebar-inheritance').textContent, /This page uses an override/);
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, { mode: 'none', theme: 'editorial', area: 'mainSidebar' });
    button(target, 'Reset to site default').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-selection select').value, 'default');
    assert.equal(target.querySelector('.sidebar-override').open, false);
    assert.equal(target.querySelector('.sidebar-inheritance strong').textContent, 'Company');
    assert.equal(window.document.activeElement, target.querySelector('.sidebar-override summary'));
    await save(target);
    assert.deepEqual(requests[1].payload.sidebar, []);
    assert.equal(requests[1].payload.version, 4);
    assert.equal(
        requests.every((request) => request.options.method === 'PUT' && request.url === config.saveUrl),
        true,
    );
});

test('refreshing a shared default updates the inherited summary without changing the page draft', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({
        contextLabel: 'Pages',
        inheritedLabel: 'Theme layout',
        inheritedMode: 'theme',
        refreshUrl: '/admin/editor/sidebar-options?pageId=' + pageId,
    });
    const { target, requests } = create(config, async (request) => {
        assert.equal(request.url, config.sidebarOptions.refreshUrl);
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({
                ...config.sidebarOptions,
                contextLabel: 'Homepage',
                inheritedLabel: 'No sidebar',
                inheritedMode: 'none',
            }),
        };
    });
    await settle();
    const before = latestRecovery(config.recoveryKey);
    button(target, 'Refresh choices').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-inheritance strong').textContent, 'No sidebar');
    assert.match(target.querySelector('.sidebar-inheritance').textContent, /Follows the homepage default/);
    assert.equal(target.querySelector('.sidebar-selection select').value, 'default');
    assert.equal(target.querySelector('.sidebar-override').open, false);
    assert.equal(latestRecovery(config.recoveryKey), before);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].options.method, undefined);
});

test('malformed default summaries cannot replace the readable inherited state', async () => {
    const config = configuration();
    config.sidebarOptions = sidebarOptions({
        contextLabel: 'Pages',
        inheritedLabel: 'Company',
        inheritedMode: 'variation',
        refreshUrl: '/admin/editor/sidebar-options',
    });
    const { target } = create(config, async () => ({
        ok: true,
        status: 200,
        redirected: false,
        json: async () => ({ ...config.sidebarOptions, inheritedMode: 'unrecognized' }),
    }));
    await settle();
    button(target, 'Refresh choices').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-inheritance strong').textContent, 'Company');
    assert.match(
        target.querySelector('.sidebar-selection [role=alert]').textContent,
        /Sidebar choices could not be read/,
    );
    assert.equal(target.querySelector('.sidebar-selection select').value, 'default');
});

function multiSidebarOptions() {
    const region = (area, label, id, name, inheritedLabel) => ({
        supported: true,
        theme: 'mosaic',
        area,
        label,
        aliases: [],
        allowNone: true,
        allowVariations: true,
        contextLabel: 'Pages',
        inheritedLabel,
        inheritedMode: 'area',
        variations: [{ id, name, choice: { mode: 'variation', theme: 'mosaic', area, variationId: id } }],
    });
    const right = region(
        'discoveryRail',
        'Discovery rail',
        'd'.repeat(32),
        'Latest stories',
        'Default discovery blocks',
    );
    const left = region(
        'navigationRail',
        'Navigation rail',
        'e'.repeat(32),
        'Company links',
        'Default navigation blocks',
    );
    return {
        ...right,
        regions: [right, left],
        manageUrl: '/admin/appearance/mosaic/sidebars',
        refreshUrl: '/admin/editor/sidebar-options?pageId=' + pageId,
    };
}
function sidebarRegion(target, area) {
    const region = target.querySelector('[data-sidebar-region="' + area + '"]');
    assert.ok(region, 'Sidebar region exists: ' + area);
    return region;
}
async function chooseRegion(target, area, key) {
    const select = sidebarRegion(target, area).querySelector('select');
    assert.ok(select, 'Sidebar region offers choices: ' + area);
    select.value = key;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    await settle();
}
test('two sidebar regions inherit separately and page exceptions reset independently or together', async () => {
    const config = configuration();
    config.sidebarOptions = multiSidebarOptions();
    const { target, requests } = create(config);
    await settle();
    for (const region of config.sidebarOptions.regions) {
        assert.equal(sidebarRegion(target, region.area).querySelector('strong').textContent, region.inheritedLabel);
        assert.equal(sidebarRegion(target, region.area).querySelector('details').open, false);
    }
    assert.equal(target.querySelectorAll('.sidebar-choice-actions a').length, 1);
    await chooseRegion(target, 'navigationRail', 'none');
    const left = { mode: 'none', theme: 'mosaic', area: 'navigationRail' };
    assert.deepEqual(JSON.parse(latestRecovery(config.recoveryKey)).draft.sidebar, { areas: { navigationRail: left } });
    await chooseRegion(target, 'discoveryRail', 'd'.repeat(32));
    await save(target);
    const right = config.sidebarOptions.regions[0].variations[0].choice;
    assert.deepEqual(requests[0].payload.sidebar, { areas: { discoveryRail: right, navigationRail: left } });
    button(sidebarRegion(target, 'navigationRail'), 'Reset this sidebar').click();
    await settle();
    await save(target);
    assert.deepEqual(requests[1].payload.sidebar, { areas: { discoveryRail: right } });
    assert.equal(sidebarRegion(target, 'navigationRail').querySelector('details').open, false);
    assert.equal(sidebarRegion(target, 'discoveryRail').querySelector('select').value, 'd'.repeat(32));
    button(target, 'Reset all sidebars to site defaults').click();
    await settle();
    await save(target);
    assert.deepEqual(requests[2].payload.sidebar, []);
    assert.equal(sidebarRegion(target, 'discoveryRail').querySelector('details').open, false);
    assert.equal(window.document.activeElement, sidebarRegion(target, 'discoveryRail').querySelector('summary'));
    assert.equal(target.querySelector('.document-title').value, 'Homepage');
});
test('a legacy flat choice for the second region does not appear as an unavailable first-region choice', async () => {
    const left = { mode: 'none', theme: 'mosaic', area: 'navigationRail' };
    const config = configuration({ sidebar: left });
    config.sidebarOptions = multiSidebarOptions();
    const { target, requests } = create(config);
    await settle();
    assert.equal(sidebarRegion(target, 'navigationRail').querySelector('select').value, 'none');
    assert.equal(sidebarRegion(target, 'discoveryRail').querySelector('select').value, 'default');
    assert.equal(target.querySelector('.sidebar-choice-warning'), null);
    await chooseRegion(target, 'discoveryRail', 'd'.repeat(32));
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, {
        areas: { discoveryRail: config.sidebarOptions.regions[0].variations[0].choice, navigationRail: left },
    });
});
test('recovered regional choices preserve removed regions until an explicit reset and reach private preview', async () => {
    const config = configuration();
    config.sidebarOptions = multiSidebarOptions();
    const left = { mode: 'none', theme: 'mosaic', area: 'navigationRail' };
    const right = config.sidebarOptions.regions[0].variations[0].choice;
    const stale = { mode: 'none', theme: 'retired-theme', area: 'retiredRail' };
    const stored = { areas: { discoveryRail: right, navigationRail: left, retiredRail: stale } };
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: {
                title: 'Recovered two-sided page',
                slug: 'homepage',
                document: documentWith('Recovered writing'),
                sidebar: stored,
            },
        }),
    );
    const { target, requests } = create(config, async (request) =>
        request.url === config.previewUrl
            ? { ok: true, status: 200, text: async () => '<html><body>Private regional preview</body></html>' }
            : {
                  ok: true,
                  status: 200,
                  json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
              },
    );
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    assert.equal(sidebarRegion(target, 'navigationRail').querySelector('select').value, 'none');
    assert.match(target.querySelector('.sidebar-selection').textContent, /regions no longer offered/);
    await chooseRegion(target, 'navigationRail', 'default');
    button(target, 'Preview').click();
    await settle();
    assert.deepEqual(requests.find((request) => request.url === config.previewUrl).payload.sidebar, {
        areas: { discoveryRail: right, retiredRail: stale },
    });
    assert.equal(target.querySelector('.document-title').value, 'Recovered two-sided page');
    assert.match(target.querySelector('.ProseMirror').textContent, /Recovered writing/);
    button(target, 'Remove unavailable overrides').click();
    await settle();
    await save(target);
    assert.deepEqual(requests.find((request) => request.options.method === 'PUT').payload.sidebar, {
        areas: { discoveryRail: right },
    });
    assert.equal(sidebarRegion(target, 'discoveryRail').querySelector('select').value, right.variationId);
    button(target, 'Reset all sidebars to site defaults').click();
    await settle();
    await save(target);
    assert.deepEqual(requests.filter((request) => request.options.method === 'PUT')[1].payload.sidebar, []);
});
test('regional default refresh preserves unsaved exceptions and rejects a malformed region response', async () => {
    const config = configuration();
    config.sidebarOptions = multiSidebarOptions();
    let malformed = false;
    const { target, requests } = create(config, async (request) => {
        if (request.url === config.sidebarOptions.refreshUrl) {
            const regions = config.sidebarOptions.regions.map((region) => ({
                ...region,
                inheritedLabel: 'Updated ' + region.label,
            }));
            if (malformed) regions[1] = { ...regions[1], variations: [config.sidebarOptions.regions[0].variations[0]] };
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({ ...config.sidebarOptions, regions }),
            };
        }
        return {
            ok: true,
            status: 200,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    });
    await settle();
    await chooseRegion(target, 'navigationRail', 'none');
    button(target, 'Refresh choices').click();
    await settle();
    assert.equal(
        sidebarRegion(target, 'navigationRail').querySelector('strong').textContent,
        'Updated Navigation rail',
    );
    assert.equal(sidebarRegion(target, 'navigationRail').querySelector('select').value, 'none');
    malformed = true;
    button(target, 'Refresh choices').click();
    await settle();
    assert.match(target.querySelector('.sidebar-selection [role=alert]').textContent, /could not be read/);
    assert.equal(
        sidebarRegion(target, 'navigationRail').querySelector('strong').textContent,
        'Updated Navigation rail',
    );
    await save(target);
    assert.deepEqual(requests.find((request) => request.options.method === 'PUT').payload.sidebar, {
        areas: { navigationRail: { mode: 'none', theme: 'mosaic', area: 'navigationRail' } },
    });
});
test('a second region changed during a save survives the first response and uses the next version', async () => {
    const config = configuration();
    config.sidebarOptions = multiSidebarOptions();
    let finish;
    const { target, requests } = create(config, (request) => {
        if (!finish)
            return new Promise((resolve) => {
                finish = () =>
                    resolve({
                        ok: true,
                        status: 200,
                        json: async () => ({ ...config.page, ...request.payload, version: 4 }),
                    });
            });
        return { ok: true, status: 200, json: async () => ({ ...config.page, ...request.payload, version: 5 }) };
    });
    await settle();
    await chooseRegion(target, 'navigationRail', 'none');
    await save(target);
    await chooseRegion(target, 'discoveryRail', 'd'.repeat(32));
    finish();
    await settle();
    await save(target);
    assert.equal(requests[0].payload.version, 3);
    assert.equal(requests[1].payload.version, 4);
    assert.deepEqual(requests[1].payload.sidebar, {
        areas: {
            discoveryRail: config.sidebarOptions.regions[0].variations[0].choice,
            navigationRail: { mode: 'none', theme: 'mosaic', area: 'navigationRail' },
        },
    });
});

test('a full map of stale overrides keeps all metadata and shows a readable capacity error', async () => {
    const stored = {
        areas: Object.fromEntries(
            Array.from({ length: 8 }, (_, index) => {
                const area = 'retired' + index;
                return [area, { mode: 'none', theme: 'previous', area }];
            }),
        ),
    };
    const config = configuration({ sidebar: stored });
    config.sidebarOptions = multiSidebarOptions();
    const { target, requests } = create(config);
    await settle();
    await chooseRegion(target, 'navigationRail', 'none');
    assert.match(target.querySelector('.sidebar-selection [role=alert]').textContent, /Remove unavailable overrides/);
    assert.equal(sidebarRegion(target, 'navigationRail').querySelector('select').value, 'default');
    assert.equal(requests.length, 0);
    assert.equal(latestRecovery(config.recoveryKey), null);
    const title = target.querySelector('.document-title');
    title.value = 'Updated title';
    title.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, stored);
    assert.equal(requests[0].payload.title, 'Updated title');
    button(target, 'Remove unavailable overrides').click();
    await settle();
    assert.equal(target.querySelector('.sidebar-selection [role=alert]'), null);
    await chooseRegion(target, 'navigationRail', 'none');
    await save(target);
    assert.deepEqual(requests[1].payload.sidebar, {
        areas: { navigationRail: { mode: 'none', theme: 'mosaic', area: 'navigationRail' } },
    });
});

for (const [action, key] of [
    ['reset', 'default'],
    ['replace', 'none'],
]) {
    test(
        action + ' of a displayed legacy unavailable choice consumes that choice rather than leaving an orphan',
        async () => {
            const legacy = { mode: 'none', theme: 'previous', area: 'retiredSidebar' };
            const config = configuration({ sidebar: legacy });
            config.sidebarOptions = multiSidebarOptions();
            const { target, requests } = create(config);
            await settle();
            assert.equal(sidebarRegion(target, 'discoveryRail').querySelector('select').value, 'unavailable');
            if (action === 'reset') {
                button(sidebarRegion(target, 'discoveryRail'), 'Reset this sidebar').click();
                await settle();
            } else await chooseRegion(target, 'discoveryRail', key);
            await save(target);
            assert.deepEqual(
                requests[0].payload.sidebar,
                action === 'reset'
                    ? []
                    : { areas: { discoveryRail: { mode: 'none', theme: 'mosaic', area: 'discoveryRail' } } },
            );
            assert.doesNotMatch(target.querySelector('.sidebar-selection').textContent, /regions no longer offered/);
            assert.equal(target.querySelector('.document-title').value, 'Homepage');
        },
    );
}
test('changing another region preserves an unavailable legacy choice until it is explicitly removed', async () => {
    const legacy = { mode: 'none', theme: 'previous', area: 'retiredSidebar' };
    const config = configuration({ sidebar: legacy });
    config.sidebarOptions = multiSidebarOptions();
    const { target, requests } = create(config);
    await settle();
    await chooseRegion(target, 'navigationRail', 'none');
    await save(target);
    assert.deepEqual(requests[0].payload.sidebar, {
        areas: {
            navigationRail: { mode: 'none', theme: 'mosaic', area: 'navigationRail' },
            retiredSidebar: legacy,
        },
    });
    assert.match(target.querySelector('.sidebar-selection').textContent, /regions no longer offered/);
});

const pdfAsset = {
    id: 'f'.repeat(64) + '.pdf',
    kind: 'document',
    name: 'Visitor guide.pdf',
    src: '/media/files/' + 'f'.repeat(64) + '.pdf',
    width: 0,
    height: 0,
    bytes: 42000,
    mimeType: 'application/pdf',
    folderId: null,
    createdAt: '2026-11-01T12:00:00+00:00',
    usages: [],
};
const videoAsset = {
    id: 'c'.repeat(64) + '.vid',
    kind: 'video',
    name: 'Product tour',
    src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    provider: 'youtube',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    width: 0,
    height: 0,
    bytes: 0,
    mimeType: 'video/youtube',
    folderId: null,
    createdAt: pdfAsset.createdAt,
    usages: [],
};

test('a reusable PDF inserts a document card and reaches the versioned page save', async () => {
    const config = configuration();
    const { target, requests } = create(config, async (request) => {
        if (request.url === config.mediaFoldersUrl)
            return { ok: true, status: 200, redirected: false, json: async () => ({ folders: [] }) };
        if (request.url.startsWith(config.mediaLibraryUrl + '?'))
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({ items: [pdfAsset], total: 1, offset: 0, limit: 24 }),
            };
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    });
    await settle();
    await insertBlock(target, 'File', settle);
    await settle();
    const query = new URL(
        requests.find((request) => request.url.startsWith(config.mediaLibraryUrl + '?')).url,
        'https://cms.test',
    );
    assert.equal(query.searchParams.get('kind'), 'document');
    target.querySelector('button[aria-label="Choose Visitor guide.pdf"]').click();
    await settle();
    const title = target.querySelector('.media-placement input[maxlength="200"]');
    title.value = 'Download our visitor guide';
    title.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Insert PDF').click();
    await settle();
    assert.equal(target.querySelector('.media-library-dialog'), null);
    assert.match(target.querySelector('.content-file').textContent, /Download our visitor guide/);
    await save(target);
    const saved = requests.find((request) => request.options.method === 'PUT');
    const file = saved.payload.document.content.find((node) => node.type === 'file');
    assert.deepEqual(file.attrs, {
        src: pdfAsset.src,
        name: pdfAsset.name,
        title: 'Download our visitor guide',
        size: 42000,
    });
    assert.match(saved.payload.document.content[0].content[0].text, /Welcome home/);
});

test('saving a video link from the editor reuses the library and inserts a lightweight video block', async () => {
    const config = { ...configuration(), mediaVideoUrl: '/admin/editor/media/videos' };
    const { target, requests } = create(config, async (request) => {
        if (request.url === config.mediaFoldersUrl)
            return { ok: true, status: 200, redirected: false, json: async () => ({ folders: [] }) };
        if (request.url === config.mediaVideoUrl)
            return { ok: true, status: 201, redirected: false, json: async () => ({ item: videoAsset }) };
        if (request.url.startsWith(config.mediaLibraryUrl + '?'))
            return {
                ok: true,
                status: 200,
                redirected: false,
                json: async () => ({ items: [], total: 0, offset: 0, limit: 24 }),
            };
        return {
            ok: true,
            status: 200,
            redirected: false,
            json: async () => ({ ...config.page, ...request.payload, version: request.payload.version + 1 }),
        };
    });
    await settle();
    await insertBlock(target, 'Video', settle);
    await settle();
    target.querySelector('[data-media-tab="video"]').click();
    await settle();
    const url = target.querySelector('input[type=url]');
    url.value = 'https://youtu.be/dQw4w9WgXcQ';
    url.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Save video to library').click();
    await settle();
    assert.deepEqual(requests.find((request) => request.url === config.mediaVideoUrl).payload, {
        url: 'https://youtu.be/dQw4w9WgXcQ',
        name: '',
        folderId: null,
    });
    assert.equal(target.querySelector('iframe'), null);
    button(target, 'Insert video').click();
    await settle();
    assert.equal(target.querySelector('.media-library-dialog'), null);
    assert.ok(target.querySelector('.content-video'));
    assert.equal(target.querySelector('.tiptap iframe'), null);
    await save(target);
    const attrs = requests
        .find((request) => request.options.method === 'PUT')
        .payload.document.content.find((node) => node.type === 'video').attrs;
    assert.deepEqual(attrs, { src: videoAsset.src, mediaId: videoAsset.id, title: 'Product tour', caption: '' });
});

test('the mounted page editor discovers a plugin block and saves its document normally', async () => {
    const config = configuration();
    config.customBlocks = [
        {
            name: 'contact.form',
            plugin: 'contact-form',
            label: 'Contact form',
            description: 'Messages are saved in your private inbox.',
            defaults: {},
            fields: [],
            maxInstances: 1,
        },
    ];
    const { target, requests } = create(config);
    await settle();
    const editor = target.querySelector('.tiptap').editor;
    assert.equal(canInsertDynamicBlock(editor, 'contact.form'), true);
    await insertBlock(target, 'Contact form', settle);
    await settle();
    assert.equal(target.querySelector('.dynamic-block-heading strong').textContent, 'Contact form');
    assert.match(target.querySelector('.dynamic-block-preview').textContent, /private inbox/);
    assert.equal(target.querySelector('.dynamic-block-preview form'), null, 'The editor does not submit public forms');
    await save(target);
    assert.equal(requests.length, 1);
    assert.deepEqual(requests[0].payload.document.content.find((node) => node.type === 'dynamicBlock').attrs, {
        name: 'contact.form',
        settings: {},
    });
});

test('a disabled plugin block remains intact while the rest of its page can be edited and saved', async () => {
    const stored = {
        name: 'example.plugin',
        settings: { title: 'Keep me', description: 'Original settings', enabled: true, count: 3 },
    };
    const config = configuration({
        document: {
            version: 1,
            type: 'doc',
            content: [
                { type: 'dynamicBlock', attrs: stored },
                { type: 'paragraph', content: [{ type: 'text', text: 'Before' }] },
            ],
        },
    });
    config.customBlocks = [];
    const { target, requests } = create(config);
    await settle();
    const editor = target.querySelector('.tiptap').editor;
    assert.match(target.querySelector('.dynamic-block-heading strong').textContent, /Unavailable block/);
    assert.match(target.querySelector('.dynamic-block-preview').textContent, /preserved/);
    assert.equal(canInsertDynamicBlock(editor, 'example.plugin'), false);
    assert.equal(editor.commands.command(updateDynamicBlock(0, { title: 'Changed' })), false);
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    editor.commands.insertContent(' after');
    await settle();
    await save(target);
    assert.equal(requests.length, 1);
    assert.deepEqual(requests[0].payload.document.content[0].attrs, stored);
    assert.match(requests[0].payload.document.content[1].content[0].text, /Before after/);
    assert.equal(target.querySelector('.form-alert'), null);
});

test('malformed successful save responses preserve the draft and recovery until a valid retry', async () => {
    for (const malformed of [null, [], {}, { id: pageId, version: '4' }, { id: 'b'.repeat(32), version: 4 }]) {
        const config = configuration();
        let fail = true;
        const { target, requests } = create(config, async (request) => ({
            ok: true,
            status: 200,
            redirected: false,
            json: async () =>
                fail
                    ? malformed
                    : request.options.method === 'GET'
                      ? config.page
                      : { ...config.page, ...request.payload, version: request.payload.version + 1 },
        }));
        await settle();
        await toggle(target, 'Show page title', false);
        await save(target);
        assert.match(target.querySelector('.editor-error[role="alert"]').textContent, /unreadable page response/);
        assert.equal(target.querySelector('.document-title').value, 'Homepage');
        assert.equal(checkbox(target, 'Show page title').checked, false);
        assert.equal(JSON.parse(latestRecovery(config.recoveryKey)).draft.showTitle, false);
        assert.equal(requests[0].payload.version, 3);
        fail = false;
        button(target, 'Retry save').click();
        await settle();
        assert.equal(requests[1].options.method, 'GET');
        assert.equal(requests[2].payload.version, 3);
        assert.equal(target.querySelector('.editor-error[role="alert"]'), null);
        assert.equal(latestRecovery(config.recoveryKey), null);
    }
});

test('the settings panel preference follows the browser across pages and posts without saving content', async () => {
    const first = create();
    await settle();
    const firstToggle = first.target.querySelector('button[aria-label="Page settings"]');
    assert.equal(firstToggle.getAttribute('aria-pressed'), 'true');
    firstToggle.click();
    await settle();
    assert.equal(first.target.querySelector('.writing-settings'), null);
    assert.ok(first.target.querySelector('.writing-layout.settings-hidden'));
    assert.equal(first.requests.length, 0);

    const next = create(configuration({ id: 'b'.repeat(32), title: 'Another page' }));
    await settle();
    assert.equal(next.target.querySelector('.writing-settings'), null);
    assert.equal(next.target.querySelector('button[aria-label="Page settings"]').getAttribute('aria-pressed'), 'false');

    const post = create(postConfiguration());
    await settle();
    assert.equal(post.target.querySelector('.writing-settings'), null);
    post.target.querySelector('button[aria-label="Post settings"]').click();
    await settle();
    assert.ok(post.target.querySelector('.writing-settings'));
    assert.equal(post.requests.length, 0);

    const reopened = create();
    await settle();
    assert.ok(reopened.target.querySelector('.writing-settings'));
});

test('outline navigation clears both sticky bars and leaves the settings form intact', async (t) => {
    const doc = documentWith('Storage and electricity');
    doc.content.push({ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Method' }] });
    const { target, requests } = create(postConfiguration({ document: doc }));
    await settle();
    const field = target.querySelector('.post-excerpt');
    field.closest('details').open = true;
    await enterExcerpt(target, 'My draft');
    button(target, 'Outline · 1').click();
    await settle();
    assert.ok(field.closest('[hidden]'));
    const toolbar = target.querySelector('.editor-toolbars');
    Object.defineProperty(toolbar, 'offsetHeight', { value: 80 });
    t.mock.method(target.querySelector('.tiptap h2'), 'getBoundingClientRect', () => ({ top: 500 }));
    const scroll = t.mock.method(window, 'scrollBy', () => {});
    button(target, 'Method').click();
    await settle();
    assert.deepEqual(scroll.mock.calls[0].arguments, [0, 404]);
    assert.equal(target.querySelector('.tiptap').editor.state.selection.$from.parent.textContent, 'Method');
    button(target, 'Settings').click();
    await settle();
    assert.equal(field.closest('[hidden]'), null);
    assert.equal(field.closest('details').open, true);
    assert.equal(target.querySelector('.post-excerpt').value, 'My draft');
    assert.equal(requests.length, 0);
});

test('mobile settings use a modal drawer without scrolling the article or changing desktop preferences', async (t) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    t.after(() => window.happyDOM.setViewport({ width, height }));
    window.happyDOM.setViewport({ width: 390, height: 844 });
    const { target, requests } = create();
    await settle();
    const scroll = t.mock.method(window, 'scrollTo', () => {});
    assert.equal(target.querySelector('.writing-settings'), null);
    button(target, 'Settings & outline').click();
    await settle();
    const drawer = target.querySelector('dialog.writing-settings');
    assert.ok(drawer.open);
    button(target, 'Close settings').click();
    await settle();
    assert.equal(target.querySelector('.writing-settings'), null);
    button(target, 'Document settings').click();
    await settle();
    target.querySelector('dialog.writing-settings').dispatchEvent(new window.Event('cancel'));
    await settle();
    assert.equal(target.querySelector('.writing-settings'), null);
    assert.equal(scroll.mock.callCount(), 0);
    window.happyDOM.setViewport({ width, height });
    await settle();
    assert.ok(target.querySelector('aside.writing-settings'));
    assert.equal(window.localStorage.getItem('cms89.editor.settings'), null);
    assert.equal(requests.length, 0);
});

test('reading time uses 200 words per minute, including media captions and excluding punctuation', async () => {
    const doc = documentWith('l’énergie '.repeat(198) + 'solar-powered …');
    doc.content.push({
        type: 'image',
        attrs: { src: '/media/images/' + 'a'.repeat(64) + '.png', alt: 'ignored alternative text', caption: 'Germany' },
    });
    const { target } = create(postConfiguration({ document: doc }));
    await settle();
    assert.match(target.querySelector('.writing-footer').textContent, /201\s+words.*2 min read/);
    button(target, 'Keyboard shortcuts').click();
    await settle();
    assert.ok(target.querySelector('dialog.writing-shortcuts').open);
});

test('focus mode does not replace the remembered settings preference', async () => {
    const { target } = create();
    await settle();
    const menu = target.querySelector('.editor-actions-menu');
    menu.open = true;
    button(target, 'Focus').click();
    await settle();
    assert.equal(target.querySelector('.writing-settings'), null);
    assert.equal(document.activeElement, button(target, 'Exit focus'));
    button(target, 'Exit focus').click();
    await settle();
    assert.ok(target.querySelector('.writing-settings'));

    target.querySelector('button[aria-label="Page settings"]').click();
    await settle();
    menu.open = true;
    button(target, 'Focus').click();
    await settle();
    button(target, 'Exit focus').click();
    await settle();
    assert.equal(target.querySelector('.writing-settings'), null);
    const reopened = create();
    await settle();
    assert.equal(reopened.target.querySelector('.writing-settings'), null);
});

test('blocked preference storage leaves settings toggling and editing available', async () => {
    const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        get() {
            throw new Error('Storage is blocked');
        },
    });
    try {
        const { target } = create();
        await settle();
        const toggle = target.querySelector('button[aria-label="Page settings"]');
        assert.equal(toggle.disabled, false);
        assert.ok(target.querySelector('.writing-settings'));
        toggle.click();
        await settle();
        assert.equal(target.querySelector('.writing-settings'), null);
        assert.equal(target.querySelector('.tiptap').getAttribute('contenteditable'), 'true');
        toggle.click();
        await settle();
        assert.ok(target.querySelector('.writing-settings'));
    } finally {
        Object.defineProperty(globalThis, 'localStorage', original);
    }
});

test('publication metadata uses its own response shape in the composed editor', async () => {
    const config = {
        ...configuration(),
        publicationUrl: '/admin/publishing/page/' + pageId,
        publishingTimezone: 'Europe/Paris',
    };
    const { target, requests } = create(config, async (request) => ({
        ok: true,
        status: 200,
        redirected: false,
        json: async () => ({
            schedule:
                request.payload?.action === 'schedule'
                    ? { at: '2030-06-01T08:00:00Z', status: 'scheduled', version: 3 }
                    : null,
            preview: null,
        }),
    }));
    await settle();
    assert.equal(target.querySelector('.publication-panel [role=alert]'), null);
    const date = target.querySelector('.publication-panel input[type=datetime-local]');
    date.value = '2030-06-01T10:00';
    date.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Schedule').click();
    await settle();
    assert.equal(requests[0].options.method, 'GET');
    assert.deepEqual(requests[1].payload, {
        action: 'schedule',
        timezone: 'Europe/Paris',
        version: 3,
        at: '2030-06-01T10:00',
        days: 7,
        scheduleRevision: null,
    });
    assert.match(
        target.querySelector('.publication-panel').textContent,
        /Your latest saved draft goes live at that time/,
    );
    assert.equal(target.querySelector('.publication-panel [role=alert]'), null);
});
test('inline series creation in the composed editor selects and saves the new series', async () => {
    const config = {
        ...configuration({
            excerpt: '',
            featuredImage: null,
            taxonomyIds: [],
            reading: { seriesId: null, showToc: false },
        }),
        contentType: 'post',
        seriesUrl: '/admin/editor/series-options',
        seriesOptions: [],
        manageSeriesUrl: '/admin/posts/series',
    };
    const seriesId = 'b'.repeat(32);
    const { target, requests } = create(config, async (request) => ({
        ok: true,
        status: 200,
        redirected: false,
        json: async () =>
            request.url === config.seriesUrl
                ? { id: seriesId, title: request.payload.title, slug: 'a-real-series', version: 1 }
                : { ...config.page, ...request.payload, version: 4 },
    }));
    await settle();
    button(target, 'Create series').click();
    await settle();
    const field = target.querySelector('dialog[aria-label="Create a post series"] input');
    field.value = 'A real series';
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Create and select').click();
    await settle();
    assert.equal(target.querySelector('dialog[aria-label="Create a post series"]').open, false);
    const toggle = target.querySelector('button[aria-label="Post settings"]');
    toggle.click();
    await settle();
    assert.equal(target.querySelector('[aria-label="Reading settings"]'), null);
    toggle.click();
    await settle();
    assert.equal(target.querySelector('[aria-label="Reading settings"] select').value, seriesId);
    await save(target);
    assert.equal(requests.at(-1).payload.reading.seriesId, seriesId);
    assert.equal(requests.at(-1).payload.reading.showToc, false);
});
test('local post recovery preserves reading settings until they can be saved', async () => {
    const config = {
        ...configuration({
            excerpt: '',
            featuredImage: null,
            taxonomyIds: [],
            reading: { seriesId: null, showToc: false },
        }),
        contentType: 'post',
    };
    const reading = { seriesId: 'b'.repeat(32), showToc: true };
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({ id: pageId, version: 3, draft: { ...config.page, reading } }),
    );
    const { target, requests } = create(config);
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    await save(target);
    assert.deepEqual(requests.at(-1).payload.reading, reading);
});

test('recovery loads publication controls for the recovered ID and ignores a late response for the new page', async () => {
    const config = configuration({ version: 0, title: '', slug: '' });
    config.publicationUrl = '/admin/publishing/page/' + pageId;
    config.recoveryKey = 'test:publication:new';
    const recoveredId = 'b'.repeat(32);
    const recoveredUrl = config.publicationUrl.replace(pageId, recoveredId);
    const draft = { ...config.page, title: 'Local draft', slug: 'saved-page' };
    window.localStorage.setItem(config.recoveryKey, JSON.stringify({ id: recoveredId, version: 0, draft }));
    const schedule = { at: '2030-06-01T08:00:00Z', status: 'scheduled', version: 2, revision: 'recovered-schedule' };
    const preview = { url: 'https://cms.test/preview/recovered', expiresAt: '2030-06-01T08:00:00Z', version: 2 };
    const response = (state) => ({ ok: true, status: 200, json: async () => state });
    let finishOriginal;
    const { target, requests } = create(config, ({ url, options }) => {
        if (url === config.publicationUrl)
            return new Promise((resolve) => {
                finishOriginal = resolve;
            });
        if (url === recoveredUrl) return response({ schedule: options.method === 'GET' ? schedule : null, preview });
        assert.equal(url, config.saveUrl.replace(pageId, recoveredId));
        assert.equal(options.method, 'GET');
        return response({ ...config.page, id: recoveredId, title: 'Saved draft', slug: 'saved-page', version: 2 });
    });
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    finishOriginal(response({ schedule: null, preview: null }));
    await settle();
    assert.equal(target.querySelector('.badge-draft').textContent.trim(), 'Scheduled');
    assert.equal(button(target, 'Revoke link').disabled, false);
    button(target, 'Cancel schedule').click();
    await settle();
    assert.equal(requests.at(-1).url, recoveredUrl);
    assert.deepEqual(requests.at(-1).payload, { action: 'cancel', version: 2, scheduleRevision: 'recovered-schedule' });
    assert.ok(requests.every(({ options }) => options.method !== 'PUT'));
});

test('publishing refresh ignores the schedule returned by an earlier in-flight load', async () => {
    const config = { ...configuration(), publicationUrl: '/admin/publishing/page/' + pageId };
    const response = (state) => ({ ok: true, status: 200, json: async () => state });
    let finishOriginal;
    const { target } = create(config, ({ url }) => {
        if (url !== config.publicationUrl)
            return response({ ...config.page, status: 'published', publishedSlug: config.page.slug, version: 4 });
        if (!finishOriginal)
            return new Promise((resolve) => {
                finishOriginal = resolve;
            });
        return response({ schedule: null, preview: null });
    });
    await settle();
    button(target, 'Publish').click();
    await settle();
    finishOriginal(
        response({ schedule: { at: '2030-06-01T08:00:00Z', status: 'scheduled', version: 3 }, preview: null }),
    );
    await settle();
    assert.equal(target.querySelector('.badge-published').textContent.trim(), 'Published');
    assert.equal(target.querySelector('.publication-summary'), null);
});

for (const [type, configure] of [
    ['page', configuration],
    ['post', postConfiguration],
]) {
    test(type + ' reviews the saved version and marks late feedback as out of date', async () => {
        const config = { ...configure(), reviewUrl: '/review/' + type + '/' + pageId };
        const response = (data) => ({ ok: true, status: 200, json: async () => data });
        let finishReview;
        const { target, requests } = create(config, ({ url, options, payload }) => {
            if (url === config.saveUrl) return response({ ...config.page, ...payload, version: 4 });
            assert.equal(url, config.reviewUrl);
            if (options.method === 'GET') return response({ review: { version: 2, findings: [] } });
            return new Promise((resolve) => {
                finishReview = resolve;
            });
        });
        await settle();
        assert.match(target.querySelector('.draft-review summary').textContent, /Version 2 · Out of date/);
        await toggle(target, 'Show ' + type + ' title', false);
        button(target, 'Review draft').click();
        await settle();
        assert.deepEqual(
            requests.map((request) => request.options.method),
            ['GET', 'PUT', 'POST'],
        );
        assert.deepEqual(requests[2].payload, { version: 4 });
        assert.equal(requests[2].options.headers['X-CSRF-Token'], config.csrf);
        assert.equal(button(target, 'Publish').disabled, false);
        await toggle(target, 'Show publication date', false);
        finishReview(
            response({
                review: {
                    version: 4,
                    findings: [
                        { quote: 'Welcome home', reason: 'Unclear audience.', suggestion: 'Name the audience.' },
                    ],
                },
            }),
        );
        await settle();
        assert.match(target.querySelector('.draft-review summary').textContent, /Version 4 · Out of date/);
        assert.equal(target.querySelector('.draft-review blockquote').textContent, 'Welcome home');
        assert.match(target.querySelector('.draft-review').textContent, /Name the audience/);
        assert.equal(button(target, 'Publish').disabled, false);
    });
}

test('find passage selects current review quotes without modifying or saving the post', async () => {
    const config = {
        ...postConfiguration({ title: 'First post', excerpt: 'A short preview' }),
        reviewUrl: '/review/post/' + pageId,
    };
    const findings = ['First post', 'short preview', 'Welcome home', 'Missing quote'].map((quote) => ({
        quote,
        reason: 'Clarify the audience.',
        suggestion: 'Name the audience.',
    }));
    const { target, requests } = create(config, () => ({
        ok: true,
        json: async () => ({ review: { version: 3, findings } }),
    }));
    await settle();
    target.querySelector('.draft-review').open = true;
    const [titleFinding, excerptFinding, bodyFinding, missingFinding] = target.querySelectorAll('.draft-review li');

    button(titleFinding, 'Find passage').click();
    const title = target.querySelector('.document-title');
    assert.equal(window.document.activeElement, title);
    assert.equal(title.value.slice(title.selectionStart, title.selectionEnd), 'First post');

    button(target, 'Focus').click();
    await settle();
    assert.equal(target.querySelector('.post-excerpt'), null);
    button(excerptFinding, 'Find passage').click();
    await settle();
    const excerpt = target.querySelector('.post-excerpt');
    assert.ok(excerpt.closest('details').open);
    assert.equal(window.document.activeElement, excerpt);
    assert.equal(excerpt.value.slice(excerpt.selectionStart, excerpt.selectionEnd), 'short preview');

    button(bodyFinding, 'Find passage').click();
    await settle();
    const editor = target.querySelector('.tiptap').editor;
    const { from, to } = editor.state.selection;
    assert.equal(editor.state.doc.textBetween(from, to), 'Welcome home');

    button(missingFinding, 'Find passage').click();
    await settle();
    assert.match(missingFinding.querySelector('[role=status]').textContent, /could not be matched/);
    assert.deepEqual(
        requests.map((request) => request.options.method),
        ['GET'],
    );
    await enterExcerpt(target, 'Changed preview');
    assert.equal(target.querySelector('.draft-review button'), null);
});

test('find passage selects a quote across blocks and focuses a quoted media block', async () => {
    const document = {
        version: 1,
        type: 'doc',
        content: [
            { type: 'paragraph', content: [{ type: 'text', text: 'Doors open at noon.' }] },
            { type: 'paragraph', content: [{ type: 'text', text: 'Bring your ticket.' }] },
            {
                type: 'image',
                attrs: {
                    src: '/media/images/' + 'a'.repeat(64) + '.png',
                    alt: 'Entrance',
                    caption: 'Steps at the west gate',
                },
            },
        ],
    };
    const config = { ...configuration({ document }), reviewUrl: '/review/page/' + pageId };
    const acrossBlocks = 'at noon.\nBring your ticket';
    const findings = [acrossBlocks, 'west gate'].map((quote) => ({
        quote,
        reason: 'Clarify the entrance instructions.',
        suggestion: 'Name the entrance.',
    }));
    const { target, requests } = create(config, () => ({
        ok: true,
        json: async () => ({ review: { version: 3, findings } }),
    }));
    await settle();
    target.querySelector('.draft-review').open = true;
    const [textFinding, imageFinding] = target.querySelectorAll('.draft-review li');
    const editor = target.querySelector('.tiptap').editor;

    button(textFinding, 'Find passage').click();
    await settle();
    const selection = editor.state.selection;
    assert.equal(editor.state.doc.textBetween(selection.from, selection.to, '\n'), acrossBlocks);

    button(imageFinding, 'Find passage').click();
    await settle();
    assert.equal(editor.state.selection.node?.type.name, 'image');
    assert.equal(editor.state.selection.node?.attrs.caption, 'Steps at the west gate');
    assert.deepEqual(
        requests.map((request) => request.options.method),
        ['GET'],
    );
});

test('publishing a first page exposes the homepage handoff without changing navigation', async () => {
    const config = configuration();
    const setupUrl = '/admin/site/navigation?homepageCandidate=' + pageId + '#homepage';
    const { target, requests } = create(config, ({ url }) => {
        assert.equal(url, config.saveUrl + '/publish');
        return {
            ok: true,
            json: async () => ({
                ...config.page,
                status: 'published',
                publishedSlug: config.page.slug,
                version: 4,
                homepageSetupUrl: setupUrl,
            }),
        };
    });
    await settle();
    assert.equal(target.querySelector('.editor-home-setup'), null);
    button(target, 'Publish').click();
    await settle();
    assert.equal(target.querySelector('.editor-home-setup a').getAttribute('href'), setupUrl);
    assert.deepEqual(
        requests.map((request) => request.url),
        [config.saveUrl + '/publish'],
    );
});

test('a failed review can be retried and the draft can still be published', async () => {
    const config = { ...configuration(), reviewUrl: '/review/page/' + pageId };
    const { target, requests } = create(config, ({ url, options }) => {
        if (url === config.reviewUrl && options.method === 'GET')
            return { ok: true, json: async () => ({ review: null }) };
        if (url === config.reviewUrl)
            return { ok: false, status: 503, json: async () => ({ message: 'Provider unavailable.' }) };
        assert.equal(url, config.saveUrl + '/publish');
        return {
            ok: true,
            json: async () => ({ ...config.page, status: 'published', publishedSlug: config.page.slug, version: 4 }),
        };
    });
    await settle();
    button(target, 'Review draft').click();
    await settle();
    assert.match(target.querySelector('.draft-review [role=alert]').textContent, /Provider unavailable/);
    assert.equal(button(target, 'Review draft').disabled, false);
    button(target, 'Publish').click();
    await settle();
    assert.deepEqual(requests.at(-1).payload, { version: 3 });
    assert.match(target.querySelector('.editor-save-status').textContent, /Published/);
});

test('an unavailable review integration adds no editor controls or requests', async () => {
    const { target, requests } = create({ ...configuration(), reviewUrl: null });
    await settle();
    assert.ok(!target.textContent.includes('Review draft'));
    assert.equal(target.querySelector('.draft-review'), null);
    assert.equal(requests.length, 0);
});

test('a new draft is saved before its first review, with no review request for an empty draft', async () => {
    const config = { ...configuration({ version: 0, title: '', slug: '' }), reviewUrl: '/review/page/' + pageId };
    const { target, requests } = create(config, ({ url, payload }) => ({
        ok: true,
        json: async () =>
            url === config.reviewUrl
                ? { review: { version: 1, findings: [] } }
                : { ...config.page, ...payload, version: 1 },
    }));
    await settle();
    button(target, 'Review draft').click();
    await settle();
    assert.equal(requests.length, 0);
    const title = target.querySelector('.document-title');
    title.value = 'A new draft';
    title.dispatchEvent(new window.Event('input', { bubbles: true }));
    button(target, 'Review draft').click();
    await settle();
    assert.deepEqual(
        requests.map((request) => request.options.method),
        ['PUT', 'POST'],
    );
    assert.deepEqual(requests[1].payload, { version: 1 });
    assert.match(target.querySelector('.draft-review').textContent, /No suggestions for version 1/);
});

test('a concurrent review leaves matching feedback current and disabling the plugin removes its controls', async () => {
    const config = { ...configuration(), reviewUrl: '/review/page/' + pageId };
    let status = 409;
    let draftChanged = false;
    const { target } = create(config, ({ options }) =>
        options.method === 'GET'
            ? { ok: true, json: async () => ({ review: { version: 3, findings: [] } }) }
            : { ok: false, status, json: async () => ({ message: 'Review unavailable.', draftChanged }) },
    );
    await settle();
    button(target, 'Review draft').click();
    await settle();
    assert.doesNotMatch(target.querySelector('.draft-review summary').textContent, /Out of date/);
    draftChanged = true;
    button(target, 'Review draft').click();
    await settle();
    assert.match(target.querySelector('.draft-review summary').textContent, /Out of date/);
    status = 404;
    button(target, 'Review draft').click();
    await settle();
    assert.equal(target.querySelector('.draft-review'), null);
    assert.ok(!target.textContent.includes('Review draft'));
    assert.match(target.textContent, /Editorial review is unavailable for this draft/);
    assert.equal(button(target, 'Publish').disabled, false);
});

for (const restore of [true, false]) {
    test(
        'a prefilled plugin page ' +
            (restore
                ? 'recovers an unsaved draft without offering a nonexistent server copy'
                : 'autosaves after continuing past recovery'),
        async () => {
            const config = {
                ...configuration({ version: 0, title: 'Events', slug: '' }),
                recoveryKey: 'test:display:new',
            };
            const id = 'b'.repeat(32);
            window.localStorage.setItem(
                config.recoveryKey,
                JSON.stringify({ id, version: 0, draft: { ...config.page, title: 'Offline', slug: 'offline' } }),
            );
            const { target, requests } = create(config, ({ options, payload }) =>
                options.method === 'GET'
                    ? { ok: false, status: 404, json: async () => ({ message: 'Not saved' }) }
                    : {
                          ok: true,
                          status: 200,
                          json: async () => ({ ...config.page, ...payload, id: restore ? id : pageId, version: 1 }),
                      },
            );
            await settle();
            if (restore) {
                button(target, 'Restore local draft').click();
                await settle();
                assert.equal(target.querySelector('.document-title').value, 'Offline');
                assert.doesNotMatch(target.querySelector('.recovery-banner').textContent, /Review saved version/);
                button(target, 'Save recovered draft').click();
                await settle();
            } else {
                button(target, 'Continue editing').click();
                await new Promise((resolve) => setTimeout(resolve, 1250));
            }
            const writes = requests.filter(({ options }) => options.method === 'PUT');
            assert.equal(writes.length, 1);
            assert.equal(writes[0].payload.title, restore ? 'Offline' : 'Events');
            assert.equal(writes[0].payload.version, 0);
            assert.equal(writes[0].url, config.saveUrl.replace(pageId, restore ? id : pageId));
            assert.equal(storedCopies(config.recoveryKey).length, restore ? 0 : 1);
        },
    );
}

for (const title of ['', 'Events']) {
    test(
        'reviewing two browser-only drafts can return to the original ' + (title ? 'plugin page' : 'blank page'),
        async () => {
            const config = { ...configuration({ version: 0, title, slug: '' }), recoveryKey: 'test:display:new' };
            for (const letter of ['b', 'c']) {
                const id = letter.repeat(32);
                window.localStorage.setItem(
                    config.recoveryKey + ':copy:' + id,
                    JSON.stringify({
                        id,
                        version: 0,
                        draft: {
                            ...config.page,
                            title: 'Draft ' + letter,
                            slug: 'custom-' + letter,
                            document: {
                                version: 1,
                                type: 'doc',
                                content: [{ type: 'paragraph', content: [{ type: 'text', text: letter }] }],
                            },
                        },
                    }),
                );
            }
            const { target, requests } = create(config, ({ options, payload }) =>
                options.method === 'GET'
                    ? { ok: false, status: 404, json: async () => ({ message: 'Not saved' }) }
                    : { ok: true, status: 200, json: async () => ({ ...config.page, ...payload, version: 1 }) },
            );
            await settle();
            for (const letter of ['b', 'c']) {
                const picker = target.querySelector('.recovery-banner select');
                picker.selectedIndex = [...picker.options].findIndex((option) =>
                    option.textContent.includes('Draft ' + letter),
                );
                picker.dispatchEvent(new window.Event('change', { bubbles: true }));
                await settle();
                button(target, 'Restore local draft').click();
                await settle();
                assert.equal(target.querySelector('.document-title').value, 'Draft ' + letter);
                assert.equal(requests.at(-1).url, config.saveUrl.replace(pageId, letter.repeat(32)));
                const editor = target.querySelector('.tiptap').editor;
                assert.equal(editor.getText(), letter);
                assert.equal(editor.can().undo(), false);
                button(target, 'Back to browser drafts').click();
                await settle();
                assert.equal(target.querySelector('.document-title').value, title);
                assert.equal(editor.can().undo(), false);
                assert.equal(editor.can().redo(), false);
                assert.equal(storedCopies(config.recoveryKey).length, 2);
            }
            assert.equal(requests.filter(({ options }) => options.method === 'PUT').length, 0);
            button(target, 'Continue editing').click();
            await settle();
            if (!title) await enterTitle(target, 'Fresh');
            await save(target);
            const writes = requests.filter(({ options }) => options.method === 'PUT');
            assert.equal(writes.length, 1);
            assert.equal(writes[0].url, config.saveUrl);
            assert.equal(writes[0].payload.title, title || 'Fresh');
            assert.equal(writes[0].payload.slug, title ? 'events' : 'fresh');
            assert.equal(storedCopies(config.recoveryKey).length, 2);
        },
    );
}

test('editing a recovered browser-only title preserves its custom slug', async () => {
    const config = { ...configuration({ version: 0, title: '', slug: '' }), recoveryKey: 'test:display:new' };
    const id = 'b'.repeat(32);
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id,
            version: 0,
            draft: { ...config.page, title: 'Offline', slug: 'custom-path' },
        }),
    );
    const { target, requests } = create(config, ({ options, payload }) =>
        options.method === 'GET'
            ? { ok: false, status: 404, json: async () => ({ message: 'Not saved' }) }
            : { ok: true, status: 200, json: async () => ({ ...config.page, ...payload, id, version: 1 }) },
    );
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    await enterTitle(target, 'Changed title');
    button(target, 'Save recovered draft').click();
    await settle();
    assert.equal(requests.at(-1).payload.slug, 'custom-path');
});

for (const version of [0, 3]) {
    test('retry after reverting an offline change settles without writing, version ' + version, async () => {
        const config = version ? configuration() : configuration({ version: 0, title: '', slug: '' });
        const { target, requests } = create(config, ({ options }) => {
            if (options.method === 'PUT') throw new Error('Offline');
            return { ok: !!version, status: version ? 200 : 404, json: async () => config.page };
        });
        await settle();
        await toggle(target, 'Show page title', false);
        await save(target);
        await toggle(target, 'Show page title', true);
        button(target, 'Retry save').click();
        await settle();
        assert.deepEqual(
            requests.map(({ options }) => options.method),
            ['PUT', 'GET'],
        );
        assert.equal(target.querySelector('.editor-error[role="alert"]'), null);
        assert.doesNotMatch(target.querySelector('.editor-save-status').textContent, /Saving|Unsaved/);
    });
}

test('a lost save can be reconciled after the server omits default paragraph attributes', async () => {
    const config = configuration();
    let remote;
    const { target, requests } = create(config, ({ options, payload }) => {
        if (options.method === 'PUT') {
            remote = { ...config.page, ...payload, version: 4 };
            delete remote.document.content[0].attrs;
            throw new Error('Response lost');
        }
        return { ok: true, status: 200, json: async () => remote };
    });
    await settle();
    await enterTitle(target, 'Revised');
    await save(target);
    button(target, 'Retry save').click();
    await settle();
    assert.deepEqual(
        requests.map(({ options }) => options.method),
        ['PUT', 'GET'],
    );
    assert.equal(latestRecovery(config.recoveryKey), null);
    assert.equal(target.querySelector('.editor-error[role="alert"]'), null);
});

test('returning from a failed recovered save never schedules a write of the old baseline', async () => {
    const config = configuration();
    window.localStorage.setItem(
        config.recoveryKey,
        JSON.stringify({
            id: pageId,
            version: 3,
            draft: { ...config.page, title: 'Offline copy' },
        }),
    );
    const { target, requests } = create(config, () => {
        throw new Error('Disconnected');
    });
    await settle();
    button(target, 'Restore local draft').click();
    await settle();
    button(target, 'Save recovered draft').click();
    await settle();
    button(target, 'Review saved version').click();
    await settle();
    button(target, 'Continue editing').click();
    await new Promise((resolve) => setTimeout(resolve, 1250));
    assert.equal(requests.length, 1);
    assert.equal(target.querySelector('.document-title').value, config.page.title);
    assert.equal(JSON.parse(latestRecovery(config.recoveryKey)).draft.title, 'Offline copy');
});
