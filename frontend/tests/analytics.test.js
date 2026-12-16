import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../../packages/analytics/public/view.js', import.meta.url), 'utf8');

test('each cached document counts once when visible and sends no referrer or request body', () => {
    const calls = [];
    const endpoint = '/_analytics/post/' + 'a'.repeat(32);
    for (const initial of ['hidden', 'visible']) {
        const document = Object.assign(new EventTarget(), {
            currentScript: { dataset: { view: endpoint } },
            visibilityState: initial,
        });
        runInNewContext(source, {
            document,
            fetch: async (url, options) => calls.push({ url, options }),
        });
        if (initial === 'hidden') assert.equal(calls.length, 0);
        for (const state of ['visible', 'hidden', 'visible']) {
            document.visibilityState = state;
            document.dispatchEvent(new Event('visibilitychange'));
        }
    }
    assert.equal(calls.length, 2);
    for (const { url, options } of calls) {
        assert.equal(url, endpoint);
        assert.equal(options.method, 'POST');
        assert.equal(options.mode, 'same-origin');
        assert.equal(options.referrerPolicy, 'no-referrer');
        assert.equal(options.body, undefined);
    }
});
