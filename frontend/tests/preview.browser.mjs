import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { compileComponent } from './helpers/svelte.js';

test('private previews load draft images with the editor session but cannot run scripts', async (t) => {
    const component = await compileComponent('frontend/cms/PageEditor.svelte');
    t.after(() => component.cleanup());
    const browser = await chromium.launch({ channel: 'chromium' });
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(7500);
    const origin = 'https://cms.test';
    const id = 'a'.repeat(32);
    const config = {
        page: {
            id,
            title: 'Private draft',
            slug: 'private',
            version: 1,
            status: 'draft',
            document: { version: 1, type: 'doc', content: [{ type: 'paragraph' }] },
        },
        recoveryKey: 'test:preview:' + id,
        previewUrl: '/preview',
        saveUrl: '/pages/' + id,
        listUrl: '/pages',
        csrf: 'test',
    };
    await page
        .context()
        .addCookies([{ name: 'CMS89SESSID', value: 'editor', url: origin, httpOnly: true, sameSite: 'Lax' }]);
    const imagePath = '/media/images/' + 'b'.repeat(64) + '.png/sizes/640';
    await page.route('**/*', async (route) => {
        const { pathname } = new URL(route.request().url());
        if (pathname === '/editor')
            return route.fulfill({
                contentType: 'text/html',
                body: `<!doctype html><main></main><script type="module">
                import { mountComponent } from '/component.js';
                mountComponent(document.querySelector('main'), {config:${JSON.stringify(config)}});
            </script>`,
            });
        if (pathname === '/component.js')
            return route.fulfill({ contentType: 'application/javascript', body: component.code });
        if (pathname === '/preview')
            return route.fulfill({
                contentType: 'text/html',
                body: `<script>document.title = 'Script ran';</script><img src="${imagePath}">`,
            });
        if (pathname === imagePath) {
            if ((await route.request().allHeaders()).cookie !== 'CMS89SESSID=editor')
                return route.fulfill({ status: 404 });
            return route.fulfill({
                contentType: 'image/svg+xml',
                body: '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="9"/>',
            });
        }
        return route.abort();
    });
    await page.goto(origin + '/editor');
    await page.getByRole('button', { name: 'Preview', exact: true }).click();
    const image = page.frameLocator('iframe[title="Private page preview"]').locator('img');
    await image.waitFor();
    assert.equal(
        await image.evaluate(async (img) => {
            await img.decode();
            return img.naturalWidth;
        }),
        17,
    );
    assert.equal(await image.evaluate((img) => img.ownerDocument.title), '');
});

test('event time survives toggling an unconfirmed date and changing the day', async (t) => {
    const browser = await chromium.launch({ channel: 'chromium' });
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setContent(
        '<div data-event-schedule><input data-event-unconfirmed type="checkbox"><input data-event-start type="datetime-local" value="2026-07-12T13:15"><div data-event-end><input></div></div>',
    );
    await page.addScriptTag({ path: 'packages/events/public/schedule.js' });
    await page.check('[data-event-unconfirmed]');
    await page.fill('[data-event-start]', '2026-07-13');
    await page.uncheck('[data-event-unconfirmed]');
    assert.equal(await page.inputValue('[data-event-start]'), '2026-07-13T13:15');
    await page.fill('[data-event-start]', '');
    await page.check('[data-event-unconfirmed]');
    await page.fill('[data-event-start]', '2026-07-14');
    await page.uncheck('[data-event-unconfirmed]');
    assert.equal(await page.inputValue('[data-event-start]'), '2026-07-14T00:00');
});
