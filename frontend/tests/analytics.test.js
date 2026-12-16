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

test('enhanced counts disclose only source labels and allowed campaigns, and stop on withdrawal', async () => {
    for (const withdrawal of ['before hide', 'while waiting', null]) {
        const calls = [];
        const window = new EventTarget();
        window.cms89Privacy = { allows: (category) => category === 'analytics' };
        const document = Object.assign(new EventTarget(), {
            visibilityState: 'visible',
            currentScript: { dataset: { options: JSON.stringify({ mode: 'enhanced', campaigns: 'newsletter' }) } },
            referrer: 'https://www.reddit.com/a-private-path?secret=hidden',
            querySelector: (selector) =>
                selector.startsWith('meta')
                    ? { content: '/_analytics/post/' + 'a'.repeat(32) }
                    : { getBoundingClientRect: () => ({ top: 0, height: 1000 }) },
        });
        let now = 0;
        const location = new URL(
            'https://cms.test/blog/test?utm_campaign=' + (withdrawal ? 'NeWsLeTTeR' : 'other-private-info'),
        );
        runInNewContext(source, {
            document,
            window,
            location,
            URL,
            URLSearchParams,
            AbortController,
            performance: { now: () => now },
            innerHeight: 500,
            fetch: async (url, options) => {
                calls.push(options.headers);
                return { headers: new Headers({ 'X-CMS89-Day': '2026-12-15' }) };
            },
        });
        assert.equal(calls.length, 1);
        assert.equal(calls[0]['X-CMS89-Source'], 'Reddit');
        assert.equal(calls[0]['X-CMS89-Campaign'], withdrawal ? 'newsletter' : undefined);
        assert.ok(!JSON.stringify(calls).includes('private'));
        now = 60000;
        if (withdrawal === 'before hide') document.dispatchEvent(new Event('cms89:withdraw'));
        document.visibilityState = 'hidden';
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new Event('pagehide'));
        if (withdrawal === 'while waiting') document.dispatchEvent(new Event('cms89:withdraw'));
        await new Promise((resolve) => setImmediate(resolve));
        assert.equal(calls.length, withdrawal ? 1 : 2);
        if (!withdrawal) {
            assert.equal(calls[1]['X-CMS89-Day'], '2026-12-15');
            assert.equal(calls[1]['X-CMS89-Engagement'], '2,30,0,0');
        }
    }
});

test('reading depth uses the final article height and retains progress after scrolling back', async () => {
    for (const scroll of [0, 1000]) {
        const window = Object.assign(new EventTarget(), { cms89Privacy: { allows: () => true } });
        const rect = { top: 100, height: 200 };
        const document = Object.assign(new EventTarget(), {
            visibilityState: 'visible',
            currentScript: { dataset: { view: '/view', options: JSON.stringify({ mode: 'enhanced' }) } },
            querySelector: () => ({ getBoundingClientRect: () => rect }),
        });
        let now = 0;
        const calls = [];
        runInNewContext(source, {
            document,
            window,
            location: new URL('https://cms.test/blog/test'),
            URLSearchParams,
            AbortController,
            performance: { now: () => now },
            innerHeight: 600,
            fetch: async (url, options) => {
                calls.push(options.headers);
                return { headers: new Headers({ 'X-CMS89-Day': '2026-12-15' }) };
            },
        });
        rect.height = 2000;
        if (scroll) {
            now = 500;
            rect.top -= scroll;
            window.dispatchEvent(new Event('scroll'));
            rect.top += scroll;
        }
        now = 5000;
        window.dispatchEvent(new Event('pagehide'));
        await new Promise((resolve) => setImmediate(resolve));
        assert.equal(calls[1]['X-CMS89-Engagement'], scroll ? '3,5,0,0' : '1,5,0,0');
    }
});
