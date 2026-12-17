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

async function visit(t) {
    const context = await browser.newContext();
    const errors = [];
    t.after(async () => {
        await context.close();
        assert.deepEqual(errors, []);
    });
    await context.route('**/*', (route) => {
        const { origin: site, pathname } = new URL(route.request().url());
        if (site === origin && ['/', '/blocked'].includes(pathname))
            return route.fulfill({ contentType: 'text/html', body: html });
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
