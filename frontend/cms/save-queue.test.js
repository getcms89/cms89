import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SaveQueue } from './save-queue.js';
import { slugify } from './page-utils.js';
import { safeLink, matchingBlocks } from '../editor/core/blocks.js';

test('in-flight edits are serialized with the new server version', async () => {
    let content = 'initial';
    const sent = [];
    let release;
    const queue = new SaveQueue({
        read: () => ({ content }),
        version: 1,
        send: async (payload) => {
            sent.push(payload);
            if (sent.length === 1)
                await new Promise((resolve) => {
                    release = resolve;
                });
            return { version: payload.version + 1 };
        },
    });
    content = 'first';
    const first = queue.flush();
    content = 'second';
    assert.equal(queue.flush(), first);
    release();
    await first;
    assert.deepEqual(
        sent.map((row) => [row.content, row.version]),
        [
            ['first', 1],
            ['second', 2],
        ],
    );
    assert.equal(queue.dirty, false);
});

test('a prefilled new draft starts unsaved and saves once', async () => {
    const sent = [];
    const queue = new SaveQueue({
        read: () => ({ title: 'Event calendar' }),
        version: 0,
        unsaved: true,
        send: async (payload) => {
            sent.push(payload);
            return { version: payload.version + 1 };
        },
    });
    assert.equal(queue.dirty, true);
    await queue.flush();
    assert.deepEqual(sent, [{ title: 'Event calendar', version: 0 }]);
    assert.equal(queue.dirty, false);
});

test('failed saves keep the dirty draft and are retryable', async () => {
    let content = 'initial';
    let fail = true;
    const queue = new SaveQueue({
        read: () => ({ content }),
        version: 1,
        send: async () => {
            if (fail) throw new Error('Offline');
            return { version: 2 };
        },
    });
    content = 'unsaved';
    await assert.rejects(queue.flush(), /Offline/);
    assert.equal(queue.dirty, true);
    assert.equal(queue.version, 1);
    fail = false;
    await queue.flush();
    assert.equal(queue.dirty, false);
});

test('a stale version blocks further autosaves', async () => {
    let content = 'initial';
    let calls = 0;
    const queue = new SaveQueue({
        read: () => ({ content }),
        version: 1,
        send: async () => {
            calls++;
            throw Object.assign(new Error('Conflict'), { status: 409 });
        },
    });
    content = 'local';
    await assert.rejects(queue.flush(), /Conflict/);
    await assert.rejects(queue.flush(), /Resolve/);
    assert.equal(calls, 1);
    assert.equal(queue.dirty, true);
});

test('block discovery and safe URLs match the editor schema', () => {
    assert.equal(slugify('Écrire une belle page!'), 'ecrire-une-belle-page');
    assert.deepEqual(
        matchingBlocks('heading').map((block) => block.id),
        ['heading1', 'heading2', 'heading3'],
    );
    for (const link of ['https://example.com', 'http://example.com/a', '/about', '#intro', 'mailto:a@example.com'])
        assert.equal(safeLink(link), true);
    for (const link of ['javascript:alert(1)', '//example.com', 'data:text/html,x', 'https://x\\y', ' https://x'])
        assert.equal(safeLink(link), false);
});

test('a lost first save can start above version one and still flush newer edits', async () => {
    let title = 'Draft';
    let remote;
    const queue = new SaveQueue({
        version: 0,
        unsaved: true,
        read: () => ({ title }),
        reload: async () => remote,
        send: async (draft) => {
            if (draft.version === 0) {
                remote = { ...draft, version: 7 };
                throw new Error('Response lost');
            }
            assert.equal(draft.version, 7);
            remote = { ...draft, version: 8 };
            return remote;
        },
    });
    await assert.rejects(queue.flush(), /Response lost/);
    title = 'Newer edit';
    await queue.flush();
    assert.deepEqual(remote, { title, version: 8 });
    assert.equal(queue.dirty, false);
});

for (const concurrent of [false, true]) {
    test(
        'Undo after lost response ' + (concurrent ? 'protects concurrent edits' : 'reconciles the saved version'),
        async () => {
            let content = 'A';
            let remote = { content, version: 1 };
            const queue = new SaveQueue({
                version: 1,
                read: () => ({ content }),
                reload: async () => remote,
                send: async (draft) => {
                    assert.equal(draft.version, remote.version);
                    remote = { ...draft, version: draft.version + 1 };
                    if (draft.version === 1) throw new Error('Response lost');
                    return remote;
                },
            });
            content = 'B';
            const pending = queue.flush();
            content = 'A';
            await assert.rejects(pending, /Response lost/);
            assert.equal(queue.dirty, true);
            if (concurrent) {
                remote.content = 'Other edit';
                await assert.rejects(queue.flush(), /saved draft changed/);
                assert.equal(queue.blocked, true);
                assert.equal(remote.content, 'Other edit');
            } else {
                await queue.flush();
                assert.deepEqual(remote, { content: 'A', version: 3 });
                assert.equal(queue.dirty, false);
            }
        },
    );
}

test('retry acknowledges an exact committed draft without writing it twice', async () => {
    let content = 'First';
    const saved = [];
    let writes = 0;
    const queue = new SaveQueue({
        version: 1,
        read: () => ({ content, seo: { title: 'Title', noIndex: false } }),
        send: async () => {
            writes++;
            throw new Error('Disconnected');
        },
        reload: async () => ({ content: 'Second', version: 2, seo: { noIndex: false, title: 'Title' } }),
        onSaved: (result) => saved.push(result.version),
    });
    content = 'Second';
    await assert.rejects(queue.flush(), /Disconnected/);
    await queue.flush();
    assert.equal(queue.dirty, false);
    assert.deepEqual(saved, [2]);
    assert.equal(writes, 1);
});
