import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const key = 'cms89.privacy:/';
const origin = 'http://cms.test';
const scripts = [
    {
        category: 'analytics',
        src: '/tracker.js',
        options: { provider: 'matomo', value: 'https://mock.test/', site: '1' },
    },
];
const assets = {
    '/privacy.js': 'consent/public/privacy.js',
    '/placement.js': 'cms/public/public-scripts.js',
    '/tracker.js': 'integrations/public/tracker.js',
    '/count.js': 'analytics/public/count.js',
    '/view.js': 'analytics/public/view.js',
};
// Use the production placement and integration scripts. Only the external library is a
// stand-in. Like a third-party SDK, its link listener ignores CMS-specific events.
const tracker = `
    if (window._paq.some(([name]) => name === 'enableLinkTracking')) {
        window.tracking = true;
        document.addEventListener('click', event => {
            if (event.target.closest('a')) sessionStorage.setItem('tracked', 'yes');
        });
    }`;
const html = `<!doctype html><html><head>
    <script src="/privacy.js" data-revision="v1" data-policy="optin" data-categories='["analytics"]' data-identifiers='{"analytics":90}'></script></head>
    <body><a href="#article">Read article</a><footer></footer>
    <div class="cms-privacy" data-privacy="v1">
        <button data-open hidden>Privacy settings</button>
        <dialog data-category="analytics">
            <h2 tabindex="-1">Analytics</h2><p role="alert" tabindex="-1" hidden>Retry</p>
            <button data-close>Close</button><button data-reject>Decline</button><button data-accept>Allow</button>
        </dialog>
    </div>
    <script src="/placement.js" data-scripts='${JSON.stringify(scripts)}'></script>
    </body></html>`;

let browser;
before(async () => {
    // The full Chromium build supports the browser history cache. Playwright disables it by default.
    browser = await chromium.launch({ channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
});
after(async () => browser?.close());

async function browserPage(t, content) {
    const context = await browser.newContext();
    const errors = [];
    t.after(async () => {
        await context.close();
        assert.deepEqual(errors, []);
    });
    await context.route('**/*', (route) => {
        const { origin: site, pathname } = new URL(route.request().url());
        if (site === origin && ['/', '/blocked'].includes(pathname))
            return route.fulfill({ contentType: 'text/html', body: content });
        if (site === 'https://mock.test' && pathname === '/matomo.js')
            return route.fulfill({ contentType: 'application/javascript', body: tracker });
        if (site === origin && Object.hasOwn(assets, pathname)) {
            return route.fulfill({
                contentType: 'application/javascript',
                body: readFileSync(new URL('../../packages/' + assets[pathname], import.meta.url)),
            });
        }
        return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    page.setDefaultTimeout(7500);
    return page;
}

async function visit(t) {
    const page = await browserPage(t, html);
    await page.addInitScript((storageKey) => {
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) sessionStorage.setItem('restored', 'yes');
        });
        if (location.pathname === '/blocked') {
            Object.defineProperty(window, 'localStorage', {
                get() {
                    throw new DOMException('Unavailable', 'SecurityError');
                },
            });
        } else if (!sessionStorage.getItem('seeded')) {
            sessionStorage.setItem('seeded', 'yes');
            localStorage.setItem(
                storageKey,
                JSON.stringify({
                    revision: 'v1',
                    allowed: ['analytics'],
                    visitor: 'a'.repeat(32),
                    expires: Date.now() + 86400000,
                }),
            );
        }
    }, key);
    await page.goto(origin);
    await page.waitForFunction(() => window.tracking);
    return page;
}

async function assertStopped(page) {
    await page.locator('[role=alert]').waitFor({ state: 'visible' });
    await page.locator('a').click();
    const state = await page.evaluate(() => ({
        loaded: !!window.tracking,
        tracked: sessionStorage.getItem('tracked'),
        allowed: window.cms89Privacy.allows('analytics'),
        id: window.cms89Privacy.visitor(),
    }));
    assert.deepEqual(state, { loaded: false, tracked: null, allowed: false, id: null });
}

test('withdrawing a saved grant unloads a running tracker despite a failed write', async (t) => {
    const page = await visit(t);
    await page.click('[data-open]');
    await page.evaluate(() => {
        Object.defineProperty(window, 'localStorage', {
            get() {
                throw new DOMException('Unavailable', 'SecurityError');
            },
        });
    });
    await Promise.all([page.waitForEvent('load'), page.click('[data-reject]')]);
    await assertStopped(page);
    await page.click('[data-reject]');
    assert.equal(await page.evaluate((k) => sessionStorage.getItem(k + ':unsaved'), key), null);
    assert.deepEqual(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).allowed, key), []);
});

test('Back restores the previous document and honors a refusal made on the next page', async (t) => {
    const page = await visit(t);
    await page.goto(origin + '/blocked');
    await page.click('[data-reject]');
    await page.locator('[role=alert]').waitFor({ state: 'visible' });
    await page.goBack({ waitUntil: 'commit' });
    await assertStopped(page);
    assert.equal(
        await page.evaluate(() => sessionStorage.getItem('restored')),
        'yes',
        'Expected a real history restore, not a fresh navigation',
    );
});

const control = `<details id="cms89-page-counts" hidden>
    <summary><span data-count-on>On</span><span data-count-off hidden>Off</span></summary>
    <button data-count-toggle><span data-count-on>Stop</span><span data-count-off hidden>Resume</span><span data-count-retry hidden>Retry</span></button>
    <p data-count-temporary hidden>Tab only</p><p hidden role="status">Blocked</p>
    </details>`;
const hybrid = html
    .replace(
        '</head>',
        '<script defer id="cms89-counter" src="/count.js" data-count-scope="" data-view="/measure"></script><meta name="cms89-view" content="/measure/details"></head>',
    )
    .replace('data-open hidden', 'class="cms-privacy-link" data-open hidden')
    .replace(
        '<dialog data-category="analytics">',
        '<dialog id="privacy-banner" data-category="analytics"><div class="privacy-content"></div>',
    )
    .replace(
        JSON.stringify(scripts),
        JSON.stringify([{ category: 'analytics', src: '/view.js', options: { mode: 'hybrid' } }]),
    )
    .replace('</body>', control + '</body>');

async function measure(t, policy, waitForBase, acknowledge = true, content = hybrid) {
    const page = await browserPage(t, content.replace('data-policy="optin"', 'data-policy="' + policy + '"'));
    const counts = [],
        details = [];
    await page.context().addCookies([{ name: 'example', value: 'private', url: origin }]);
    await page.route('**/measure**', async (route) => {
        const request = route.request();
        const base = new URL(request.url()).pathname === '/measure';
        (base ? counts : details).push(await request.allHeaders());
        if (base) await waitForBase;
        await route.fulfill({ status: 204, headers: acknowledge ? { 'X-CMS89-Day': '2026-12-17' } : {} });
    });
    await page.goto(origin + '/?utm_campaign=no');
    return { page, counts, details };
}

test('Hybrid sends one uncredentialed count and adds details only after a grant, even under an automatic policy', async (t) => {
    for (const policy of ['optin', 'optout', 'silent']) {
        const { page, counts, details } = await measure(t, policy);
        await page.waitForFunction(() => document.querySelector('[data-count-scope]').dataset.countedDay);
        assert.equal(counts.length, 1);
        assert.equal(counts[0].cookie, undefined);
        assert.equal(counts[0].referer, undefined);
        assert.deepEqual(
            Object.keys(counts[0]).filter((key) => key.startsWith('x-cms89-')),
            ['x-cms89-view'],
        );
        assert.equal(details.length, 0);
        if (policy === 'silent') await page.click('[data-open]');
        const accepted = page.waitForResponse('**/measure/details');
        await page.click('[data-accept]');
        await accepted;
        assert.equal(counts.length, 1);
        assert.equal(details.length, 1);
        assert.match(details[0]['x-cms89-visitor'], /^[a-f0-9]{32}$/);
        assert.match(details[0]['x-cms89-event'], /^[a-f0-9]{32}$/);
        assert.notEqual(details[0]['x-cms89-event'], details[0]['x-cms89-visitor']);
        assert.equal(details[0]['x-cms89-day'], '2026-12-17');
        await page.click('[data-open]');
        await Promise.all([page.waitForEvent('load'), page.click('[data-reject]')]);
        assert.equal(counts.length, 1);
        assert.equal(details.length, 1);
        await page.reload();
        await page.waitForFunction(() => document.querySelector('[data-count-scope]').dataset.countedDay);
        assert.equal(counts.length, 2);
        assert.equal(details.length, 1);
    }
});

test('a grant waits for a successful page count and repeated events cannot duplicate the view', async (t) => {
    for (const acknowledge of [true, false]) {
        let release;
        const waiting = new Promise((resolve) => {
            release = resolve;
        });
        const { page, counts, details } = await measure(t, 'optin', waiting, acknowledge);
        const loaded = page.waitForResponse('**/view.js');
        await page.click('[data-accept]');
        await loaded;
        const wake = () =>
            page.evaluate(() => {
                document.dispatchEvent(new Event('visibilitychange'));
                document.dispatchEvent(new Event('cms89:privacy'));
            });
        await wake();
        assert.equal(details.length, 0);
        const response = page.waitForResponse(acknowledge ? '**/measure/details' : '**/measure');
        release();
        await (await response).finished();
        await wake();
        await page.waitForLoadState('networkidle');
        assert.equal(counts.length, 1);
        assert.equal(details.length, Number(acknowledge));
    }
});

test('an objection blocks a delayed count acknowledgement and survives reloads, including with a saved grant', async (t) => {
    let release;
    const waiting = new Promise((resolve) => {
        release = resolve;
    });
    const { page, counts, details } = await measure(t, 'optin', waiting);
    const loaded = page.waitForResponse('**/view.js');
    await page.click('[data-accept]');
    await loaded;
    await page.click('[data-open]');
    await page.click('#cms89-page-counts summary');
    await page.click('[data-count-toggle]');
    const complete = page.waitForResponse('**/measure');
    release();
    await complete;
    await page.goto(origin + '/#cms89-page-counts');
    await page.locator('#cms89-page-counts[open] [data-count-toggle]').waitFor({ state: 'visible' });
    assert.equal(counts.length, 1);
    assert.equal(details.length, 0);
    await page.click('[data-count-toggle]');
    const accepted = page.waitForResponse('**/measure/details');
    await page.reload();
    await accepted;
    assert.equal(counts.length, 2);
    assert.equal(details.length, 1);
});

test('one optional key per document binds the reading sample while reloads keep only the browser ID', async (t) => {
    const { page, counts, details } = await measure(t, 'optin');
    const accepted = page.waitForResponse('**/measure/details');
    await page.click('[data-accept]');
    await accepted;
    const sampled = page.waitForResponse('**/measure/details');
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await sampled;
    assert.ok(details[1]['x-cms89-engagement']);
    assert.equal(details[1]['x-cms89-event'], details[0]['x-cms89-event']);
    assert.equal(details[1]['x-cms89-visitor'], undefined);
    const next = page.waitForResponse('**/measure/details');
    await page.reload();
    await next;
    assert.equal(counts.length, 2);
    assert.equal(details.length, 3);
    assert.equal(details[2]['x-cms89-visitor'], details[0]['x-cms89-visitor']);
    assert.notEqual(details[2]['x-cms89-event'], details[0]['x-cms89-event']);
});

const mixed = hybrid
    .replace('["analytics"]', '["analytics","marketing"]')
    .replace('data-category="analytics"', '')
    .replace(
        '<div class="privacy-content"></div>',
        `<div class="privacy-content"><p data-summary>Options</p>
        <div data-options hidden><input type="checkbox" value="analytics"><input type="checkbox" value="marketing"></div></div>
        <button data-customize>Customize</button><button data-save>Save</button><button data-back>Back</button>`,
    )
    .replace(
        "data-scripts='[",
        "data-scripts='[" + JSON.stringify({ category: 'marketing', javascript: 'window.ads=true' }) + ',',
    );

test('declining active marketing keeps a newly granted analytics view and never repeats existing details', async (t) => {
    for (const alreadyGranted of [false, true]) {
        const { page, counts, details } = await measure(t, 'optout', undefined, true, mixed);
        await page.waitForFunction(() => window.ads && document.getElementById('cms89-counter').dataset.countedDay);
        if (alreadyGranted) {
            const granted = page.waitForResponse('**/measure/details');
            await page.click('[data-accept]');
            await granted;
            await page.click('[data-open]');
        } else {
            await page.click('[data-customize]');
        }
        await page.check('[value=analytics]');
        await page.uncheck('[value=marketing]');
        await Promise.all([page.waitForEvent('load'), page.click('[data-save]')]);
        await page.waitForLoadState('networkidle');
        assert.equal(await page.evaluate(() => !!window.ads), false);
        assert.equal(counts.length, 1);
        assert.equal(details.length, 1);
        assert.equal(details[0]['x-cms89-visitor'], await page.evaluate(() => window.cms89Privacy.visitor()));
        assert.equal(details[0]['x-cms89-day'], '2026-12-17');
        assert.equal(await page.evaluate(() => history.state?.cms89CountedBeforeReload), undefined);
    }
});

test('withdrawing marketing immediately unloads it even if the page count has no response yet', async (t) => {
    let release;
    const waiting = new Promise((resolve) => {
        release = resolve;
    });
    const { page, counts, details } = await measure(t, 'optout', waiting, true, mixed);
    try {
        await page.waitForFunction(() => window.ads);
        await page.click('[data-customize]');
        await page.check('[value=analytics]');
        await page.uncheck('[value=marketing]');
        await Promise.all([page.waitForEvent('load'), page.click('[data-save]')]);
        assert.equal(await page.evaluate(() => !!window.ads), false);
        assert.ok(await page.evaluate(() => window.cms89Privacy.visitor()));
    } finally {
        release();
    }
    await page.waitForLoadState('networkidle');
    assert.equal(counts.length, 1);
    assert.equal(details.length, 0);
    const next = page.waitForResponse('**/measure/details');
    await page.reload();
    await next;
    assert.equal(counts.length, 2);
    assert.equal(details.length, 1);
});

test('a successful retry of a failed automatic grant sends details without a visibility change', async (t) => {
    const { page, counts, details } = await measure(t, 'optout');
    await page.waitForFunction(() => document.getElementById('cms89-counter').dataset.countedDay);
    await page.evaluate(() => {
        const save = Storage.prototype.setItem;
        Storage.prototype.setItem = function (...args) {
            if (this === localStorage) {
                Storage.prototype.setItem = save;
                throw new DOMException('Full', 'QuotaExceededError');
            }
            return save.apply(this, args);
        };
    });
    await page.click('[data-accept]');
    await page.locator('[role=alert]').waitFor();
    assert.equal(details.length, 0);
    const accepted = page.waitForResponse('**/measure/details');
    await page.click('[data-accept]');
    await accepted;
    assert.equal(counts.length, 1);
    assert.equal(details.length, 1);
    assert.equal(details[0]['x-cms89-visitor'], await page.evaluate(() => window.cms89Privacy.visitor()));
});

test('an explicit grant in another tab starts details once and an objection stops both tabs', async (t) => {
    const { page, counts, details } = await measure(t, 'optout');
    await page.waitForFunction(() => document.getElementById('cms89-counter').dataset.countedDay);
    const other = await page.context().newPage();
    const otherHits = [];
    await other.route('**/measure**', (route) => {
        otherHits.push(route.request().url());
        return route.fulfill({ status: 204, headers: { 'X-CMS89-Day': '2026-12-17' } });
    });
    await other.goto(origin + '/', { waitUntil: 'networkidle' });
    const first = page.waitForResponse('**/measure/details');
    const second = other.waitForResponse('**/measure/details');
    await other.click('[data-accept]');
    await Promise.all([first, second]);
    await other.click('[data-open]');
    await other.click('#cms89-page-counts summary');
    await other.click('[data-count-toggle]');
    await page.waitForFunction(() => !document.getElementById('cms89-counter').cms89Allowed());
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await page.reload({ waitUntil: 'networkidle' });
    await other.reload({ waitUntil: 'networkidle' });
    assert.equal(counts.length, 1);
    assert.equal(details.length, 1);
    assert.deepEqual(otherHits, [origin + '/measure', origin + '/measure/details']);
});

test('the privacy policy link opens on first and repeated clicks, including consent-managed modes', async (t) => {
    for (const mode of ['hybrid', 'advanced', 'enhanced', 'consent']) {
        const template =
            mode === 'hybrid'
                ? hybrid
                : hybrid
                      .replace('data-view="/measure"', '')
                      .replace('<details ', '<details data-optional-only ')
                      .replace('"mode":"hybrid"', '"mode":"' + mode + '"')
                      .replace('/measure/details', '/measure');
        const page = await browserPage(
            t,
            template.replace('#article', '#cms89-page-counts').replace('data-policy="optin"', 'data-policy="silent"'),
        );
        const hits = [];
        await page.route('**/measure**', (route) => {
            hits.push(route.request().url());
            return route.fulfill({ status: 204 });
        });
        await page.goto(origin + '/#cms89-page-counts', { waitUntil: 'networkidle' });
        const button = page.locator('dialog[open] [data-count-toggle]');
        await button.waitFor();
        await page.keyboard.press('Escape');
        await page.click('a');
        await button.waitFor();
        await button.click();
        await page.reload({ waitUntil: 'networkidle' });
        await page.locator('dialog[open] [data-count-toggle] [data-count-off]').waitFor();
        assert.deepEqual(hits, [origin + '/measure']);
    }
});

const basic = `<!doctype html><html><head>
    <script defer id="cms89-counter" src="/count.js" data-count-scope="" data-view="/measure"></script>
    <style>@media(max-width: 720px) { footer { visibility:hidden } }</style>
    </head><body><footer><div data-privacy-links>Footer</div></footer>${control}</body></html>`;

test('a Basic objection survives a change to an automatic policy and can still be reversed', async (t) => {
    const page = await browserPage(t, basic);
    const hits = [];
    await page.route('**/measure**', (route) => {
        hits.push(route.request().url());
        return route.fulfill({ status: 204 });
    });
    const first = page.waitForResponse('**/measure');
    await page.goto(origin + '/#cms89-page-counts');
    await first;
    await page.locator('[data-privacy-links] [data-count-toggle]').waitFor();
    await page.locator('[data-privacy-links]').evaluate((links) => (links.hidden = true));
    await page.setViewportSize({ width: 900, height: 800 });
    await page.locator('footer > #cms89-page-counts [data-count-toggle]').waitFor();
    await page.setViewportSize({ width: 420, height: 800 });
    await page.click('body > #cms89-page-counts [data-count-toggle]');
    await page.locator('[data-count-toggle] [data-count-off]').waitFor();
    for (const mode of ['enhanced', 'advanced', 'consent']) {
        const content = hybrid
            .replace('data-policy="optin"', 'data-policy="silent"')
            .replace('data-view="/measure"', '')
            .replace('<details ', '<details data-optional-only ')
            .replace('"mode":"hybrid"', '"mode":"' + mode + '"');
        await page.route(origin + '/', (route) => route.fulfill({ contentType: 'text/html', body: content }));
        const loaded = page.waitForResponse('**/view.js');
        await page.reload();
        await loaded;
        await page.locator('[data-count-toggle] [data-count-off]').waitFor();
        assert.deepEqual(hits, [origin + '/measure']);
    }
    await page.click('[data-count-toggle]');
    const resumed = page.waitForResponse('**/measure/details');
    await page.reload();
    await resumed;
    assert.equal(hits.length, 2);
});

test('blocked storage pauses Basic and full storage preserves an objection in this tab', async (t) => {
    const page = await browserPage(t, basic);
    let hits = 0;
    await page.route('**/measure', (route) => {
        hits++;
        return route.fulfill({ status: 204 });
    });
    await page.addInitScript(() => {
        if (location.pathname === '/blocked') {
            Object.defineProperty(window, 'localStorage', {
                get() {
                    throw new DOMException('Denied', 'SecurityError');
                },
            });
        } else {
            const write = Storage.prototype.setItem;
            Storage.prototype.setItem = function (...args) {
                if (this === localStorage) throw new DOMException('Full', 'QuotaExceededError');
                return write.apply(this, args);
            };
        }
    });
    await page.goto(origin + '/blocked#cms89-page-counts');
    await page.locator('[data-count-retry]').waitFor();
    assert.equal(hits, 0);
    const first = page.waitForResponse('**/measure');
    await page.goto(origin + '/#cms89-page-counts');
    await first;
    await page.click('[data-count-toggle]');
    await page.reload();
    await page.locator('[data-count-temporary]').waitFor();
    assert.equal(hits, 1);
    await page.click('[data-count-toggle]');
    const resumed = page.waitForResponse('**/measure');
    await page.reload();
    await resumed;
    assert.equal(hits, 2);
});
