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
        const urls = [];
        const endpoint = '/_analytics/post/' + 'a'.repeat(32) + '?automatic=1';
        const window = new EventTarget();
        window.cms89Privacy = { allows: (category) => category === 'analytics' };
        const document = Object.assign(new EventTarget(), {
            visibilityState: 'visible',
            currentScript: { dataset: { options: JSON.stringify({ mode: 'enhanced', campaigns: 'newsletter' }) } },
            referrer: 'https://www.reddit.com/a-private-path?secret=hidden',
            querySelector: (selector) =>
                selector.startsWith('meta')
                    ? { content: endpoint }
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
                urls.push(url);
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
        assert.deepEqual(urls, withdrawal ? [endpoint] : [endpoint, endpoint]);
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

function trafficTabs(document) {
    document.body.innerHTML = `
        <section id="traffic">
            <h2 data-chart-heading>Daily views</h2>
            <div hidden data-series-label>
                <button data-series="views" aria-controls="daily-views" aria-selected="true">Views</button>
                <button data-series="visitors" aria-controls="daily-visitors" aria-selected="false">Unique visitors</button>
                <button data-series="sessions" aria-controls="daily-sessions" aria-selected="false">Sessions</button>
            </div>
            <div role="tabpanel" id="daily-views"><details><summary>Daily counts</summary>9 views</details></div>
            <div role="tabpanel" id="daily-visitors" hidden>2 unique visitors</div>
            <div role="tabpanel" id="daily-sessions" hidden><details><summary>Daily counts</summary>4 sessions</details></div>
        </section>`;
    return Array.from(document.querySelectorAll('[data-series]'));
}

test('daily metric tabs switch the entire panel and keep keyboard focus on the selected tab', () => {
    const window = new Window();
    const { document } = window;
    try {
        const tabs = trafficTabs(document);
        runInNewContext(report, { document });
        assert.equal(document.querySelector('[data-series-label]').hidden, false);
        assert.equal(document.querySelector('[data-chart-heading]').textContent, 'Daily traffic');
        function check(index) {
            assert.deepEqual(
                tabs.filter((tab) => tab.getAttribute('aria-selected') === 'true'),
                [tabs[index]],
            );
            assert.deepEqual(
                tabs.filter((tab) => tab.tabIndex === 0),
                [tabs[index]],
            );
            const visible = Array.from(document.querySelectorAll('[role=tabpanel]')).filter((panel) => !panel.hidden);
            assert.deepEqual(
                visible.map((panel) => panel.id),
                [tabs[index].getAttribute('aria-controls')],
            );
        }
        for (const index of [1, 2, 0]) {
            tabs[index].click();
            check(index);
        }
        tabs[0].focus();
        for (const [key, index] of [
            ['ArrowLeft', 2],
            ['ArrowRight', 0],
            ['End', 2],
            ['Home', 0],
        ]) {
            document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key }));
            assert.equal(document.activeElement, tabs[index]);
            check(index);
        }
    } finally {
        window.close();
    }
});

test('daily counts stay expanded across a switch to a single-day metric and back', () => {
    const window = new Window();
    const { document } = window;
    try {
        const tabs = trafficTabs(document);
        runInNewContext(report, { document });
        const views = document.querySelector('#daily-views details');
        const sessions = document.querySelector('#daily-sessions details');
        views.open = true;
        tabs[1].click();
        assert.equal(document.querySelector('#daily-visitors').hidden, false);
        tabs[2].click();
        assert.equal(sessions.open, true);
        sessions.open = false;
        tabs[0].click();
        assert.equal(views.open, false);
    } finally {
        window.close();
    }
});

test('the recent visitor count clears on refresh failure', async () => {
    const window = new Window({ url: 'https://cms.test/admin/plugins/analytics' });
    const { document } = window;
    document.body.innerHTML = '<strong data-recent="/admin/plugins/analytics/recent">3</strong>';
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
        await refresh();
        assert.equal(document.querySelector('[data-recent]').textContent, '7');
        ok = false;
        await refresh();
        assert.equal(document.querySelector('[data-recent]').textContent, '—');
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

test('report ranking buttons sort the same content rows and expose the active choice', () => {
    const window = new Window();
    const { document } = window;
    try {
        document.body.innerHTML = `
            <section class="analytics-ranking">
                <div data-sort-label hidden>
                    <button data-rank="views" aria-pressed="true">Views</button>
                    <button data-rank="gain" aria-pressed="false">Largest gains</button>
                    <button data-rank="loss" aria-pressed="false">Largest declines</button>
                </div>
                <table><tbody>
                    <tr data-hits="12" data-change="-1"><td>One</td></tr>
                    <tr data-hits="9" data-change="-3"><td>Two</td></tr>
                    <tr data-hits="8" data-change="6"><td>Three</td></tr>
                </tbody></table>
            </section>`;
        runInNewContext(report, { document });
        assert.equal(document.querySelector('[data-sort-label]').hidden, false);
        for (const [rank, top] of [
            ['gain', 'Three'],
            ['loss', 'Two'],
            ['views', 'One'],
        ]) {
            document.querySelector('[data-rank="' + rank + '"]').click();
            assert.equal(document.querySelector('tbody td').textContent, top);
            assert.equal(document.querySelectorAll('[aria-pressed=true]').length, 1);
            assert.equal(document.querySelector('[aria-pressed=true]').dataset.rank, rank);
        }
    } finally {
        window.close();
    }
});

test('long charts follow the latest dates on resize unless the reader has scrolled back', () => {
    const window = new Window();
    const { document } = window;
    try {
        document.body.innerHTML = `
            <div class="analytics-trend">
                <div class="analytics-scroll"></div>
                <div class="analytics-pan" hidden>
                    <button data-earlier>Earlier</button>
                    <button data-later>Later</button>
                </div>
            </div>`;
        const plot = document.querySelector('.analytics-scroll');
        const controls = document.querySelector('.analytics-pan');
        const earlier = document.querySelector('[data-earlier]');
        const later = document.querySelector('[data-later]');
        let width = 0;
        let update;
        Object.defineProperties(plot, {
            clientWidth: { get: () => width },
            scrollWidth: { get: () => Math.max(width, 1200) },
        });
        plot.scrollBy = (distance) => {
            plot.scrollLeft = Math.max(0, Math.min(plot.scrollWidth - width, plot.scrollLeft + distance));
            plot.dispatchEvent(new window.Event('scroll'));
        };
        class ResizeObserver {
            constructor(callback) {
                update = callback;
            }
            observe(element) {
                assert.equal(element, plot);
                update();
            }
        }
        runInNewContext(report, { document, ResizeObserver });
        assert.equal(controls.hidden, true);
        width = 600;
        update();
        assert.equal(controls.hidden, false);
        assert.equal(plot.scrollLeft, 600);
        assert.equal(later.disabled, true);
        width = 400;
        update();
        assert.equal(plot.scrollLeft, 800);
        assert.equal(later.disabled, true);
        earlier.click();
        assert.equal(plot.scrollLeft, 400);
        width = 300;
        update();
        assert.equal(plot.scrollLeft, 400);
        assert.equal(later.disabled, false);
        earlier.click();
        earlier.click();
        assert.equal(plot.scrollLeft, 0);
        assert.equal(earlier.disabled, true);
        width = 600;
        update();
        later.click();
        assert.equal(plot.scrollLeft, 600);
        width = 1400;
        update();
        assert.equal(controls.hidden, true);
        assert.equal(plot.tabIndex, -1);
        width = 500;
        update();
        assert.equal(plot.scrollLeft, 700);
        assert.equal(later.disabled, true);
    } finally {
        window.close();
    }
});
