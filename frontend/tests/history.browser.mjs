import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

async function historyPage(t, content) {
    const browser = await chromium.launch({ channel: 'chromium' });
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.setContent(`<html data-admin-appearance="dark"><body class="admin-layout">
        <section class="detail-card history-detail">${content}</section>
    </body></html>`);
    for (const name of ['foundation', 'cms', 'document', 'controls', 'workspace-shell', 'admin-appearance']) {
        await page.addStyleTag({ path: `packages/cms/public/${name}.css` });
    }
    await page.addScriptTag({ path: 'packages/cms/public/history.js' });
    return page;
}

test('dismissing a restore clears permission to skip unavailable assignments and returns to the top', async (t) => {
    const page = await historyPage(
        t,
        `
        <button popovertarget="restore-preview">Restore</button>
        <section class="history-panel history-restore" id="restore-preview" popover>
            <div style="height: 1400px">Changes</div>
            <form>
                <input type="checkbox" name="restore_revision[skipUnavailable]">
                <button type="button" popovertarget="restore-preview" popovertargetaction="hide">Cancel</button>
            </form>
        </section>`,
    );
    const open = page.getByRole('button', { name: 'Restore' });
    const checkbox = page.getByRole('checkbox');
    await open.click();
    for (const dismiss of [
        () => page.getByRole('button', { name: 'Cancel' }).click(),
        () => page.keyboard.press('Escape'),
        () => page.mouse.click(2, 2),
    ]) {
        await checkbox.check();
        assert.ok(await page.locator('#restore-preview').evaluate((panel) => panel.scrollTop > 0));
        await dismiss();
        await checkbox.waitFor({ state: 'hidden' });
        await open.click();
        assert.equal(await checkbox.isChecked(), false);
        assert.equal(await page.locator('#restore-preview').evaluate((panel) => panel.scrollTop), 0);
    }
});

test('dark history previews keep highlights, callouts and table headers readable', async (t) => {
    const page = await historyPage(
        t,
        `
        <article class="history-article"><div class="rich-document">
            <mark data-highlight="yellow"><a href="#more"><span data-text-color="green">Highlighted</span></a></mark>
            <div class="composer-button"><a class="composer-button-link" data-variant="primary" href="#more">More</a></div>
            <aside class="content-callout" data-tone="tip">Tip</aside>
            <table><tr><th>Title</th></tr></table>
        </div></article>`,
    );
    const ratios = await page.locator('mark, aside, th, .composer-button-link').evaluateAll((elements) => {
        function luminance(rgb) {
            const [r, g, b] = rgb.match(/\d+/g).map((channel) => {
                const c = Number(channel) / 255;
                return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            return r * 0.2126 + g * 0.7152 + b * 0.0722;
        }
        return elements.map((element) => {
            const { color, backgroundColor } = getComputedStyle(element);
            const a = luminance(color);
            const b = luminance(backgroundColor);
            return [element.tagName, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
        });
    });
    assert.equal(
        await page.locator('mark span').evaluate((span) => getComputedStyle(span).color),
        await page.locator('mark').evaluate((mark) => getComputedStyle(mark).color),
    );
    for (const [tag, ratio] of ratios) assert.ok(ratio >= 4.5, `${tag} contrast was ${ratio}`);
});

test('wide history tables scroll while the saved first column stays pinned', async (t) => {
    const page = await historyPage(
        t,
        `
        <article class="history-article"><div class="rich-document">
            <div class="table-scroll" style="width: 360px" data-table-tools="More columns" data-previous="Left" data-next="Right">
                <table data-pin-first-column="true" style="width: 900px">
                    <colgroup><col style="width: 100px"><col><col></colgroup>
                    <tbody><tr><td>Name</td><td>Middle</td><td>Last</td></tr></tbody>
                </table>
            </div>
        </div></article>`,
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addScriptTag({ path: 'packages/cms/public/reading.js' });
    const first = page.getByText('Name');
    const start = (await first.boundingBox()).x;
    const left = page.getByRole('button', { name: 'Left' });
    assert.ok(await left.isDisabled());
    await page.getByRole('button', { name: 'Right' }).click();
    await page.waitForFunction(() => document.querySelector('.table-scroll').scrollLeft > 100);
    assert.ok(Math.abs((await first.boundingBox()).x - start) < 2);
    await left.click();
    await page.waitForFunction(() => document.querySelector('.table-scroll').scrollLeft === 0);
});
