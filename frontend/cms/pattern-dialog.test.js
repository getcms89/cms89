import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileComponent, createTestDom } from '../tests/helpers/svelte.js';

const document = {
    version: 1,
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Saved block' }] }],
};
const patternId = 'a'.repeat(32);
const mounted = new Set();
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
let window, mountDialog, compiled, dom;

function deferred() {
    let resolve, reject;
    const promise = new Promise((done, fail) => {
        resolve = done;
        reject = fail;
    });
    return { promise, resolve, reject };
}
function response(body, status = 200) {
    return { ok: status < 400, status, redirected: false, json: async () => body };
}
function pattern(version = 4, name = 'Reusable intro', text = 'Previous block') {
    return {
        id: patternId,
        name,
        version,
        blocks: 1,
        document: { ...document, content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] },
    };
}
const library = { items: [{ id: patternId, name: 'Reusable intro', blocks: 1 }], total: 1 };
function create(mode = 'insert', respond = null) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    const pending = deferred();
    let signal,
        reads = 0,
        closed = 0;
    installFetch((url, options) => {
        if (respond) return respond(String(url), options);
        if (String(url).includes('/patterns?')) return Promise.resolve(response(library));
        signal = options.signal;
        return pending.promise;
    });
    const dispose = mountDialog(target, {
        config: { patternsUrl: '/patterns', patternsAdminUrl: '/manage-patterns', csrf: 'csrf-token' },
        editor: {
            get isEditable() {
                reads++;
                return false;
            },
        },
        request: { mode, document },
        onclose: () => {
            closed++;
        },
    });
    const handle = { target, dispose };
    mounted.add(handle);
    return {
        target,
        pending,
        get signal() {
            return signal;
        },
        get reads() {
            return reads;
        },
        get closed() {
            return closed;
        },
        handle,
    };
}
function button(target, label) {
    const item = [...target.querySelectorAll('button')].find((node) => node.textContent.trim() === label);
    assert.ok(item, `Expected button: ${label}`);
    return item;
}
async function openReplacement(target) {
    button(target, 'Replace a saved pattern').click();
    await settle();
    target.querySelector('.pattern-choice').click();
    await settle();
}
function installFetch(fetch) {
    globalThis.fetch = fetch;
    window.fetch = fetch;
}
async function destroy(handle) {
    await handle.dispose();
    mounted.delete(handle);
    handle.target.remove();
}

before(async () => {
    compiled = await compileComponent('frontend/cms/PatternDialog.svelte');
    dom = createTestDom('https://cms.test/admin/editor/new');
    window = dom.window;
    const { mountComponent } = await compiled.load();
    mountDialog = mountComponent;
});

afterEach(async () => {
    for (const handle of [...mounted]) await destroy(handle);
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await compiled?.cleanup();
    }
});

test('Escape can cancel a pending insertion and a late response never touches the editor', async () => {
    const dialog = create();
    await settle();
    dialog.target.querySelector('.pattern-choice').click();
    await settle();
    assert.equal(dialog.signal.aborted, false);
    assert.equal(dialog.target.querySelector('[aria-label="Close patterns"]').disabled, false);
    dialog.target.querySelector('dialog').dispatchEvent(new window.Event('cancel', { cancelable: true }));
    await settle();
    assert.equal(dialog.signal.aborted, true);
    assert.equal(dialog.target.querySelector('dialog').open, false);
    assert.equal(dialog.closed, 1);
    // A response can race with abort, so the lifecycle guard must also reject it.
    dialog.pending.resolve(response({ document }));
    await settle();
    assert.equal(dialog.reads, 0);
    assert.equal(dialog.target.querySelector('[role="alert"]'), null);
});

test('unmount aborts an insertion and discards its late response', async () => {
    const dialog = create();
    await settle();
    dialog.target.querySelector('.pattern-choice').click();
    await settle();
    await destroy(dialog.handle);
    assert.equal(dialog.signal.aborted, true);
    dialog.pending.resolve(response({ document }));
    await settle();
    assert.equal(dialog.reads, 0);
    assert.equal(dialog.closed, 0);
});

test('a pending pattern save can be cancelled without waiting for the server', async () => {
    const dialog = create('save');
    const input = dialog.target.querySelector('#pattern-name');
    input.value = 'Saved intro';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    dialog.target.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await settle();
    assert.equal(dialog.signal.aborted, false);
    const cancel = [...dialog.target.querySelectorAll('button')].find(
        (button) => button.textContent.trim() === 'Cancel',
    );
    assert.equal(cancel.disabled, false);
    cancel.click();
    await settle();
    assert.equal(dialog.signal.aborted, true);
    assert.equal(dialog.closed, 1);
    dialog.pending.resolve(response({ id: 'a'.repeat(32) }));
    await settle();
    assert.equal(dialog.closed, 1);
});

test('replacing a pattern previews current and selected blocks and sends a versioned update without editing the canvas', async () => {
    const calls = [];
    const dialog = create('save', async (url, options) => {
        calls.push({
            url,
            method: options.method ?? 'GET',
            body: options.body && JSON.parse(options.body),
            headers: options.headers,
        });
        if (url.includes('/patterns?')) return response(library);
        if (options.method === 'PUT') return response(pattern(5));
        return response(pattern(4, 'Reusable intro', '<strong>Previous block</strong>'));
    });
    await settle();
    await openReplacement(dialog.target);
    const previews = dialog.target.querySelectorAll('.pattern-preview');
    assert.equal(previews[0].querySelector('li').textContent, '<strong>Previous block</strong>');
    assert.equal(previews[0].querySelector('li strong'), null);
    assert.equal(previews[1].querySelector('li').textContent, 'Saved block');
    assert.match(dialog.target.textContent, /Replace Reusable intro with the selected blocks/);
    assert.match(dialog.target.textContent, /Future insertions use the updated pattern/);
    assert.deepEqual(
        calls.map(({ method }) => method),
        ['GET', 'GET'],
    );

    button(dialog.target, 'Replace pattern').click();
    await settle();
    assert.deepEqual(calls[2], {
        url: '/patterns/' + patternId,
        method: 'PUT',
        body: { name: 'Reusable intro', version: 4, document },
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-Token': 'csrf-token',
        },
    });
    assert.match(dialog.target.querySelector('[role="status"]').textContent, /Reusable intro is ready to insert/);
    assert.equal(dialog.reads, 0);
    button(dialog.target, 'Done').click();
    await settle();
    assert.equal(dialog.closed, 1);
});

test('a concurrent change requires re-review of the current name and version before replacing it', async () => {
    let reads = 0;
    const attempts = [];
    const dialog = create('insert', async (url, options) => {
        if (url.includes('/patterns?')) return response(library);
        if (options.method === 'PUT') {
            attempts.push(JSON.parse(options.body));
            return attempts.length === 1
                ? response({ message: 'Conflict' }, 409)
                : response(pattern(6, 'Renamed intro'));
        }
        return response(++reads === 1 ? pattern() : pattern(5, 'Renamed intro', 'Newer version'));
    });
    await settle();
    button(dialog.target, 'Save selected blocks').click();
    await settle();
    await openReplacement(dialog.target);
    button(dialog.target, 'Replace pattern').click();
    await settle();
    assert.match(dialog.target.querySelector('[role="alert"]').textContent, /changed since you opened it/);
    assert.equal(reads, 1);
    dialog.target.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await settle();
    assert.equal(attempts.length, 1);

    button(dialog.target, 'Review latest version').click();
    await settle();
    assert.match(dialog.target.textContent, /Renamed intro/);
    assert.equal(dialog.target.querySelector('.pattern-preview li').textContent, 'Newer version');
    assert.equal(attempts.length, 1);
    button(dialog.target, 'Replace pattern').click();
    await settle();
    assert.deepEqual(attempts, [
        { name: 'Reusable intro', version: 4, document },
        { name: 'Renamed intro', version: 5, document },
    ]);
});

for (const failure of ['connection lost', 'unreadable success response', 'unchanged version']) {
    test('a replacement needs re-review after ' + failure, async () => {
        const write = deferred();
        let signal,
            detailReads = 0;
        const dialog = create('save', async (url, options) => {
            if (url.includes('/patterns?')) return response(library);
            if (options.method === 'PUT') {
                signal = options.signal;
                return write.promise;
            }
            return response(pattern(++detailReads === 1 ? 4 : 5));
        });
        await settle();
        await openReplacement(dialog.target);
        button(dialog.target, 'Replace pattern').click();
        await settle();
        const close = dialog.target.querySelector('[aria-label="Close patterns"]');
        assert.equal(close.disabled, true);
        const modal = dialog.target.querySelector('dialog');
        modal.dispatchEvent(new window.Event('cancel', { cancelable: true }));
        await settle();
        assert.equal(modal.open, true);
        assert.equal(signal.aborted, false);

        if (failure === 'connection lost') write.reject(new TypeError('Connection lost'));
        else if (failure === 'unchanged version') write.resolve(response(pattern(4)));
        else
            write.resolve({
                ok: true,
                status: 200,
                json: async () => {
                    throw new SyntaxError('Truncated JSON');
                },
            });
        await settle();
        assert.equal(close.disabled, false);
        assert.match(dialog.target.querySelector('[role="alert"]').textContent, /replacement could not be confirmed/);
        button(dialog.target, 'Review latest version').click();
        await settle();
        assert.equal(detailReads, 2);
        assert.ok(button(dialog.target, 'Replace pattern'));
    });
}

test('a removed pattern leaves the selected blocks available to create a new pattern', async () => {
    const writes = [];
    const dialog = create('save', async (url, options) => {
        if (url.includes('/patterns?')) return response(library);
        if (!options.method) return response(pattern());
        writes.push([url, options.method, JSON.parse(options.body)]);
        return options.method === 'PUT'
            ? response({ message: 'Missing' }, 404)
            : response(pattern(1, 'New intro'), 201);
    });
    await settle();
    await openReplacement(dialog.target);
    button(dialog.target, 'Replace pattern').click();
    await settle();
    assert.match(dialog.target.querySelector('[role="alert"]').textContent, /This pattern was removed/);
    button(dialog.target, 'Save as a new pattern').click();
    await settle();
    const input = dialog.target.querySelector('#pattern-name');
    input.value = 'New intro';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(dialog.target, 'Save pattern').click();
    await settle();
    assert.deepEqual(writes, [
        ['/patterns/' + patternId, 'PUT', { name: 'Reusable intro', version: 4, document }],
        ['/patterns', 'POST', { name: 'New intro', version: 0, document }],
    ]);
    assert.equal(dialog.closed, 1);
});
