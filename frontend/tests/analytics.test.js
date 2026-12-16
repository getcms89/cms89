import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { Window } from 'happy-dom';

const source = readFileSync(new URL('../../packages/analytics/public/view.js', import.meta.url), 'utf8');
const report = readFileSync(new URL('../../packages/analytics/public/report.js', import.meta.url), 'utf8');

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

test('only an advanced view sends the random ID, while engagement sends only bounded measurements', async () => {
    for (const mode of ['enhanced', 'advanced']) {
        const calls = [];
        const window = new EventTarget();
        let allows = false;
        window.cms89Privacy = { allows: () => allows, visitor: () => 'a'.repeat(32) };
        const document = Object.assign(new EventTarget(), {
            visibilityState: 'visible',
            currentScript: {
                dataset: { view: '/view', options: JSON.stringify({ mode, referrers: 'news.example, test.example' }) },
            },
            referrer: 'https://sub.news.example/sensitive?q=private',
            querySelector: () => ({
                dataset: { readingMinutes: '7' },
                getBoundingClientRect: () => ({ top: 0, height: 500 }),
            }),
        });
        runInNewContext(source, {
            window,
            document,
            location: new URL('https://cms.test/blog/article'),
            URL,
            URLSearchParams,
            AbortController,
            innerHeight: 600,
            performance: { now: () => 0 },
            fetch: async (url, options) => {
                calls.push(options.headers);
                return { headers: new Headers({ 'X-CMS89-Day': '2026-12-16' }) };
            },
        });
        assert.equal(calls.length, 0);
        allows = true;
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new Event('pagehide'));
        await new Promise((resolve) => setImmediate(resolve));
        assert.equal(calls.length, 2);
        assert.equal(calls[0]['X-CMS89-Referral'], 'news.example');
        assert.equal(calls[0]['X-CMS89-Visitor'], mode === 'advanced' ? 'a'.repeat(32) : undefined);
        assert.equal(calls[1]['X-CMS89-Visitor'], undefined);
        assert.equal(calls[1]['X-CMS89-Minutes'], '7');
        assert.ok(!JSON.stringify(calls).includes('private'));
        for (const headers of calls) assert.equal(headers['X-CMS89-Advanced'], mode === 'advanced' ? '1' : undefined);
    }
});

test('report controls update the daily table and chart and clear stale live counts on failure', async () => {
    const window = new Window({ url: 'https://cms.test/admin/plugins/analytics' });
    const { document } = window;
    document.body.innerHTML = `
        <strong data-recent="/admin/plugins/analytics/recent">3</strong>
        <section id="traffic">
            <h2 data-chart-heading>Daily views</h2>
            <label hidden data-series-label>
                <select data-series><option value="views">Views</option><option value="visitors">Unique visitors</option><option value="sessions">Sessions</option></select>
            </label>
            <div data-days='{"2026-12-16":{"visitors":2,"sessions":4}}'>
                <div data-count="9" data-before="5" data-day="2026-12-16" data-prior="2026-12-15"><span></span></div>
            </div>
            <span data-peak></span>
            <table><thead><tr><th data-metric>Views</th></tr></thead>
            <tbody><tr><td data-date="2026-12-16">9</td><td data-date="2026-12-15">5</td></tr></tbody></table>
        </section>`;
    let refresh;
    let ok = true;
    const context = {
        document,
        window: {
            setInterval: (run, ms) => {
                assert.equal(ms, 60000);
                refresh = run;
            },
        },
        fetch: async (url, options) => {
            assert.equal(url, '/admin/plugins/analytics/recent');
            assert.equal(options.cache, 'no-store');
            return { ok, json: async () => ({ visitors: 7 }) };
        },
    };
    try {
        runInNewContext(report, context);
        const selector = document.querySelector('[data-series]');
        assert.equal(document.querySelector('[data-series-label]').hidden, false);
        for (const [key, current, prior] of [
            ['visitors', '2', '—'],
            ['sessions', '4', '—'],
            ['views', '9', '5'],
        ]) {
            selector.value = key;
            selector.dispatchEvent(new window.Event('change'));
            assert.equal(document.querySelector('[data-peak]').textContent, 'Peak · ' + current);
            assert.deepEqual(
                Array.from(document.querySelectorAll('td'), (cell) => cell.textContent),
                [current, prior],
            );
            assert.equal(document.querySelector('[data-count]').style.getPropertyValue('--height'), '100%');
        }
        await refresh();
        assert.equal(document.querySelector('[data-recent]').textContent, '7');
        ok = false;
        await refresh();
        assert.equal(document.querySelector('[data-recent]').textContent, '—');
    } finally {
        window.close();
    }
});

test('the chart distinguishes a missing current period from a measured quiet day', () => {
    const window = new Window();
    const { document } = window;
    try {
        document.body.innerHTML = `
            <h2 data-chart-heading></h2>
            <label hidden data-series-label><select data-series><option value="visitors">Visitors</option></select></label>
            <div data-days='{"2026-12-15":{"visitors":0,"sessions":0}}'>
                <div data-count="22" data-before="0" data-day="2026-12-16" data-prior="2026-12-15"><span></span></div>
            </div>
            <span data-peak></span>`;
        runInNewContext(report, { document });
        assert.equal(document.querySelector('[data-peak]').textContent, 'Peak · —');
        const tooltip = document.querySelector('[data-count] span').textContent;
        assert.ok(tooltip.includes('2026-12-16 · — visitors'));
        assert.ok(tooltip.includes('2026-12-15 · 0 previously'));
    } finally {
        window.close();
    }
});

test('older live responses and failures cannot replace the latest count after a tab becomes visible', async () => {
    const window = new Window();
    const { document } = window;
    try {
        document.body.innerHTML = '<strong data-recent="/admin/plugins/analytics/recent">3</strong>';
        const pending = [];
        let refresh;
        runInNewContext(report, {
            document,
            window: {
                setInterval: (fn) => {
                    refresh = fn;
                },
            },
            fetch: () => new Promise((resolve) => pending.push(resolve)),
        });
        const slow = refresh();
        const failing = refresh();
        document.dispatchEvent(new window.Event('visibilitychange'));
        pending[2]({ ok: true, json: async () => ({ visitors: 11 }) });
        await new Promise((resolve) => setImmediate(resolve));
        const recent = document.querySelector('[data-recent]');
        assert.equal(recent.textContent, '11');
        pending[0]({ ok: true, json: async () => ({ visitors: 4 }) });
        await slow;
        assert.equal(recent.textContent, '11');
        pending[1]({ ok: false });
        await failing;
        assert.equal(recent.textContent, '11');
    } finally {
        window.close();
    }
});
