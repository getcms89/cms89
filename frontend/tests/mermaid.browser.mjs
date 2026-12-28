import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

test('shipped sandbox renders existing diagrams and TeX, enforces limits and recovers after errors', async (t) => {
    const browser = await chromium.launch({ channel: 'chromium' });
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(7500);
    const requests = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const sources = [
        'graph LR; A-->B',
        'flowchart LR\n    Draft --> Review --> Published',
        'sequenceDiagram\n    Client->>Server: Request\n    Server-->>Client: Response',
        'classDiagram\n    Article --> Author',
        'erDiagram\n    AUTHOR ||--o{ ARTICLE : writes',
        'flowchart LR\nA-->',
        'graph LR\n' + Array.from({ length: 501 }, (_, i) => 'n' + i + '-->n' + (i + 1)).join('\n'),
        '%%{init: {}}%%\ngraph LR; A-->B',
        'graph LR; A["$$x^2$$"]',
        'graph LR; A["$$x^3$$"]',
    ];
    const blocks = sources
        .map(
            (text) =>
                '<details><summary>Diagram</summary><div data-source-block="mermaid"><pre><code>' +
                text.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
                '</code></pre></div></details>',
        )
        .join('');
    await page.route('**/*', (route) => {
        const { origin, pathname } = new URL(route.request().url());
        if (origin !== 'https://cms.test') return route.abort();
        if (pathname === '/')
            return route.fulfill({
                contentType: 'text/html',
                body: '<!doctype html>' + blocks + '<script type="module" src="/technical.js"></script>',
            });
        requests.push(pathname);
        if (!/^\/[\w-]+(?:\.min)?\.(?:js|html)$/.test(pathname)) return route.abort();
        return route.fulfill({ path: 'packages/cms/public/editor' + pathname });
    });
    await page.goto('https://cms.test/');
    const diagrams = page.locator('body > details');
    assert.equal(await diagrams.count(), sources.length);
    assert.equal(await page.locator('iframe').count(), 0);
    async function open(index) {
        const block = diagrams.nth(index);
        await block.locator('summary').first().click();
        return block.locator('.diagram-preview');
    }
    async function image(index) {
        const preview = await open(index);
        return preview.locator('img').evaluate(async (img) => {
            await img.decode();
            if (!img.naturalWidth || !img.naturalHeight) throw Error('Empty diagram');
            return decodeURIComponent(img.src.slice(img.src.indexOf(',') + 1));
        });
    }
    for (let i = 0; i < 5; i++) assert.match(await image(i), /<svg\b/);
    for (const [index, pattern] of [
        [5, /Line 2, column/],
        [6, /limit.*500/i],
        [7, /without configuration/],
    ]) {
        const preview = await open(index);
        await preview.getByText(pattern).waitFor();
    }
    assert.ok(!requests.includes('/diagram-math.js'));
    for (const i of [8, 9]) {
        const svg = await image(i);
        assert.match(svg, /<path\b/);
        assert.doesNotMatch(svg, /\$\$/);
    }
    assert.equal(requests.filter((path) => path === '/diagram-math.js').length, 1);
    assert.equal(requests.filter((path) => path === '/mermaid.min.js').length, 1);
    assert.equal(await page.locator('iframe').getAttribute('sandbox'), 'allow-scripts');
    // A missing bundle must report a useful error instead of timing out each queued diagram.
    await page.route('**/mermaid.min.js', (route) => route.abort());
    await page.reload();
    for (const index of [0, 1]) {
        const preview = await open(index);
        await preview.getByText('Could not load the Mermaid renderer.').waitFor();
    }
    assert.deepEqual(errors, []);
});
