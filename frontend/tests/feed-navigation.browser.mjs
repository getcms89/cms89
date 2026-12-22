import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

test('reselecting the current feed cancels a pending tab without adding history', async (t) => {
    const browser = await chromium.launch({ channel: 'chromium' });
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);
    const url = 'https://cms.test/blog';
    const news = url + '?category=news';
    const feed = (title) => ({
        contentType: 'text/html',
        body: `<section data-feed-navigation><nav data-feed-tabs>
            <a href="/blog">All</a><a href="?category=news">News</a>
        </nav><h2>${title}</h2></section>`,
    });
    await page.route(url, (route) => route.fulfill(feed('All posts')));
    await page.goto(url);
    await page.addScriptTag({ path: 'packages/cms/public/feed-navigation.js', type: 'module' });
    const length = await page.evaluate(() => history.length);
    await page.route(news, () => {});
    const request = page.waitForRequest(news);
    await page.getByText('News').click();
    const pending = await request;
    assert.equal(await page.locator('section').getAttribute('aria-busy'), 'true');
    const aborted = page.waitForEvent('requestfailed', (event) => event === pending);
    await page.getByRole('link', { name: 'All' }).click();
    await aborted;
    assert.equal(await page.locator('section').getAttribute('aria-busy'), null);
    assert.equal(await page.textContent('h2'), 'All posts');
    assert.equal(page.url(), url);
    assert.equal(await page.evaluate(() => history.length), length);

    // Back changes the URL before the previous feed has finished loading.
    await page.route(news, (route) => route.fulfill(feed('Latest posts')));
    await page.getByText('News').click();
    await page.getByRole('heading', { name: 'Latest posts' }).waitFor();
    await page.route(url, () => {}, { times: 1 });
    const restore = page.waitForRequest(url);
    await page.goBack();
    await restore;
    await page.getByRole('link', { name: 'All' }).click();
    await page.getByRole('heading', { name: 'All posts' }).waitFor();
    assert.equal(page.url(), url);
    assert.equal(await page.evaluate(() => history.length), length + 1);
});
