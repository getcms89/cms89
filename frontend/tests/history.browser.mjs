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
        <button aria-controls="restore-preview">Restore</button>
        <dialog class="history-panel history-restore" id="restore-preview">
            <button type="button" data-history-close>Close</button>
            <div style="height: 1400px">Changes</div>
            <form>
                <input type="checkbox" name="restore_revision[skipUnavailable]">
                <button type="button" data-history-close>Cancel</button>
            </form>
        </dialog>`,
    );
    const open = page.getByRole('button', { name: 'Restore' });
    const checkbox = page.getByRole('checkbox');
    await open.click();
    for (const dismiss of [
        () => page.getByRole('button', { name: 'Cancel' }).click(),
        () => page.keyboard.press('Escape'),
        () => page.mouse.click(2, 2),
        async () => {
            await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
            assert.equal(await page.locator('#restore-preview input').isChecked(), false);
        },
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
        <article class="history-article"><figure class="blog-featured-image"><figcaption>Caption</figcaption></figure><div class="rich-document">
            <mark data-highlight="yellow"><a href="#more"><span data-text-color="green">Highlighted</span></a></mark>
            <div class="composer-button"><a class="composer-button-link" data-variant="primary" href="#more">More</a></div>
            <aside class="content-callout" data-tone="tip">Tip</aside>
            <table><tr><th>Title</th></tr></table>
        </div></article>`,
    );
    const ratios = await page.locator('mark, aside, th, .composer-button-link, figcaption').evaluateAll((elements) => {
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
            const b = luminance(
                element.tagName === 'FIGCAPTION'
                    ? getComputedStyle(element.parentElement).backgroundColor
                    : backgroundColor,
            );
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

test('comparison stays modal and discards unsubmitted choices', async (t) => {
    const page = await historyPage(
        t,
        `
        <button aria-controls="compare-picker">Compare</button><a href="#changes">Changes</a>
        <dialog class="history-panel" id="compare-picker">
            <button data-history-close>Close</button>
            <form><label><input type="radio" name="compare" checked>Current</label>
                <label><input type="radio" name="compare">Earlier</label><button>Apply</button></form>
        </dialog>`,
    );
    const open = page.getByText('Compare', { exact: true });
    await open.focus();
    await page.keyboard.press('Enter');
    assert.ok(await page.locator('dialog:modal').isVisible());
    await page.getByLabel('Earlier').check();
    for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        assert.equal(await page.locator('a:focus, [aria-controls]:focus').count(), 0);
    }
    await page.keyboard.press('Escape');
    assert.ok(await open.evaluate((button) => button === document.activeElement));
    await open.click();
    assert.ok(await page.getByLabel('Current').isChecked());
});

test('reopening a long comparison list reveals the entire selected version label', async (t) => {
    const choices = Array.from(
        { length: 49 },
        (_, i) =>
            '<label><input type="radio" name="compare" ' +
            (i === 5 ? 'checked' : '') +
            '><span>Version ' +
            (49 - i) +
            ' · Dec 30, 12:00:00<small>Alexandra · Content, Title +2</small></span></label>',
    ).join('');
    const page = await historyPage(
        t,
        '<button aria-controls="compare-picker">Compare</button>' +
            '<dialog class="history-panel" id="compare-picker"><button data-history-close>Close</button><form><fieldset><legend>Compare version 50 with</legend>' +
            '<div class="history-options">' +
            choices +
            '</div></fieldset><button>Apply</button></form></dialog>',
    );
    await page.setViewportSize({ width: 320, height: 568 });
    const open = page.getByText('Compare', { exact: true });
    const list = page.locator('.history-options');
    const assertVisibleChoice = async (index) => {
        assert.ok(await list.locator('input').nth(index).isChecked());
        const bounds = await list.boundingBox();
        const selected = await list.locator('label:has(:checked)').boundingBox();
        assert.ok(selected.y >= bounds.y - 1 && selected.y + selected.height <= bounds.y + bounds.height + 1);
    };
    for (let i = 0; i < 2; i++) {
        await open.click();
        await assertVisibleChoice(5);
        await page.keyboard.press('Tab');
        for (const index of [4, 3]) {
            await page.keyboard.press('ArrowUp');
            await assertVisibleChoice(index);
        }
        for (const index of [4, 5, 6, 7, 8]) {
            await page.keyboard.press('ArrowDown');
            await assertVisibleChoice(index);
        }
        await list.evaluate((nav) => (nav.scrollTop = nav.scrollHeight));
        await page.keyboard.press('Escape');
    }
});

test('history lightbox toggles between fitted and actual size', async (t) => {
    const page = await historyPage(
        t,
        `
        <figure class="content-gallery" data-gallery-lightbox="true">
            <div class="gallery-items"><figure class="gallery-item"><a href="https://example.test/large.svg"><img alt="Photo"></a></figure></div>
        </figure>`,
    );
    await page.route('https://example.test/large.svg', (route) =>
        route.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="1000"></svg>',
        }),
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    await page.locator('a').click();
    const image = page.locator('.gallery-lightbox-image');
    await image.evaluate((img) => img.decode());
    const fitted = (await image.boundingBox()).width;
    assert.ok(fitted < 2200);
    await page.getByRole('button', { name: 'Actual size' }).click();
    assert.equal((await image.boundingBox()).width, 2200);
    await page.getByRole('button', { name: 'Fit image' }).click();
    assert.equal((await image.boundingBox()).width, fitted);
});

test('authored fragment links reveal every heading below the history toolbar', async (t) => {
    const page = await historyPage(
        t,
        '<div class="history-toolbar"><button>Restore</button><nav class="history-modes">Changes</nav></div>' +
            '<article class="history-article"><div class="rich-document">' +
            [1, 2, 3, 4].map((level) => '<a href="#section-' + level + '">Heading ' + level + '</a>').join('') +
            [1, 2, 3, 4]
                .map(
                    (level) =>
                        '<div style="height:900px"></div><h' +
                        level +
                        ' id="section-' +
                        level +
                        '">FAQ</h' +
                        level +
                        '>',
                )
                .join('') +
            '<div style="height:900px"></div></div></article>',
    );
    for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 700 });
        for (const level of [1, 2, 3, 4]) {
            await page.getByText('Heading ' + level).click();
            const top = (await page.locator('#section-' + level).boundingBox()).y;
            const bottom = await page.locator('.history-toolbar').evaluate((bar) => bar.getBoundingClientRect().bottom);
            assert.ok(top >= bottom && top < 670);
        }
    }
});

test('long titles wrap and reverse tabbing keeps preview links below the sticky toolbar', async (t) => {
    const page = await historyPage(
        t,
        `
        <div class="page-heading history-heading"><div><h1>Revision history</h1><p class="muted">${'x'.repeat(200)}</p></div></div>
        <div class="history-toolbar"><nav class="history-step"><a href="#previous">Previous</a></nav>
        <button>Restore</button><nav class="history-modes"><a href="#changes">Changes</a></nav></div>
        <article class="history-article"><div class="rich-document">
        <ul><li data-type="taskItem" data-checked="true"><div><p>Completed</p></div></li></ul>
        ${Array.from({ length: 50 }, (_, i) => `<p><a href="#link${i}">Link ${i}</a></p>`).join('')}
        </div></article>`,
    );
    for (const width of [375, 1280]) {
        await page.setViewportSize({ width, height: 720 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
        const links = page.locator('.history-article a');
        await links.nth(30).evaluate((link) => {
            link.scrollIntoView({ block: 'center' });
            link.focus();
        });
        for (let i = 29; i >= 12; i--) {
            await page.keyboard.press('Shift+Tab');
            const bottom = await page.locator('.history-toolbar').evaluate((bar) => bar.getBoundingClientRect().bottom);
            assert.ok((await links.nth(i).boundingBox()).y >= bottom);
        }
    }
    for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => (document.documentElement.dataset.adminAppearance = value), theme);
        assert.ok(
            await page
                .locator('li p')
                .evaluate((p) => getComputedStyle(p).color === getComputedStyle(p.closest('article')).color),
        );
    }
});

test('early and late thumbnail failures leave the remaining slideshow and lightbox usable', async (t) => {
    const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    const page = await historyPage(
        t,
        `<article class="history-article">
        <figure class="content-gallery" data-gallery-layout="slideshow" data-gallery-lightbox="true">
        <div class="gallery-items">${['Bad', 'First', 'Late', 'Last']
            .map(
                (alt, i) => `<figure class="gallery-item">
        <a href="https://example.test/${i}.svg"><img alt="${alt}" src="${i ? pixel : 'data:image/gif;base64,AA=='}"></a></figure>`,
            )
            .join('')}</div>
        </figure></article>`,
    );
    await page.route('https://example.test/*.svg', (route) =>
        /\/(0|2)\.svg$/.test(route.request().url())
            ? route.fulfill({ status: 404 })
            : route.fulfill({
                  contentType: 'image/svg+xml',
                  body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"></svg>',
              }),
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    await page.getByText('Image unavailable · Bad').waitFor();
    await page.getByAltText('First').click();
    const dialog = page.locator('dialog');
    await dialog.getByAltText('First').waitFor();
    await dialog.getByRole('button', { name: 'Actual size' }).click();
    await page.locator('.gallery-item img[alt="Late"]').evaluate((img) => (img.src = 'data:image/gif;base64,AA=='));
    await page.getByText('Image unavailable · Late').waitFor();
    assert.ok(await dialog.getByRole('button', { name: 'Fit image' }).isVisible());
    await dialog.getByRole('button', { name: 'Next image' }).click();
    await dialog.getByAltText('Last').waitFor();
    assert.equal(await dialog.locator('strong').innerText(), 'Image 2 of 2');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await page.locator('.gallery-item img[alt="Last"]').waitFor();
});

test('one surviving history slide retains the full image without a lightbox', async (t) => {
    const slide =
        '<figure class="gallery-item"><img alt="Portrait" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="></figure>';
    const page = await historyPage(
        t,
        '<article class="history-article">' +
            [slide, slide + slide]
                .map(
                    (items) =>
                        '<figure class="content-gallery" data-gallery-layout="slideshow" data-gallery-lightbox="false" data-columns="4"><div class="gallery-items">' +
                        items +
                        '</div></figure>',
                )
                .join('') +
            '</article>',
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    await page.locator('.gallery-item img').last().dispatchEvent('error');
    assert.equal(await page.locator('.gallery-item img').count(), 2);
    for (const image of await page.locator('.gallery-item img').all()) {
        assert.ok(
            await image.evaluate(
                (img) =>
                    getComputedStyle(img).objectFit === 'contain' &&
                    img.clientWidth === img.closest('.gallery-items').clientWidth,
            ),
        );
    }
    assert.equal(await page.locator('.gallery-controls:visible').count(), 0);
});

async function slideshowPage(t, names, caption = '', missing = ['Missing']) {
    const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    const page = await historyPage(
        t,
        '<article class="history-article"><figure class="content-gallery" data-gallery-layout="slideshow"><div class="gallery-items">' +
            names
                .map(
                    (alt) =>
                        '<figure class="gallery-item"><a href="https://example.test/' +
                        alt +
                        '.svg"><img loading="lazy" alt="' +
                        alt +
                        '" src="' +
                        pixel +
                        '"></a><figcaption>' +
                        caption +
                        '</figcaption></figure>',
                )
                .join('') +
            '</div></figure></article>',
    );
    await page.route('https://example.test/*.svg', (route) =>
        missing.some((name) =>
            route
                .request()
                .url()
                .endsWith('/' + name + '.svg'),
        )
            ? route.fulfill({ status: 404 })
            : route.fulfill({
                  contentType: 'image/svg+xml',
                  body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"></svg>',
              }),
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    return page;
}

test('removing a broken image renumbers localized links and preserves descriptive labels', async (t) => {
    const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    const page = await historyPage(
        t,
        '<article class="history-article"><figure class="content-gallery" data-gallery-layout="slideshow" data-gallery-labels="{&quot;openImage&quot;:&quot;Agrandir l’image %index%&quot;}"><div class="gallery-items">' +
            [1, 2, 3, 4]
                .map(
                    (i) =>
                        '<figure class="gallery-item"><a href="https://example.test/' +
                        i +
                        '.svg" ' +
                        (i === 3
                            ? 'aria-label="Agrandir Paris"'
                            : 'data-gallery-numbered aria-label="Agrandir l’image ' + i + '"') +
                        '><img alt="' +
                        (i === 3 ? 'Paris' : '') +
                        '" src="' +
                        pixel +
                        '"></a></figure>',
                )
                .join('') +
            '</div></figure></article>',
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    await page.route('https://example.test/1.svg', (route) => route.fulfill({ status: 404 }));
    await page.locator('.gallery-item img').first().dispatchEvent('error');
    await page.locator('.history-live').waitFor();
    const links = page.locator('.gallery-item a');
    assert.deepEqual(await links.evaluateAll((items) => items.map((item) => item.getAttribute('aria-label'))), [
        'Agrandir l’image 1',
        'Agrandir Paris',
        'Agrandir l’image 3',
    ]);
    assert.equal(await page.locator('.gallery-controls span').innerText(), 'Image 1 of 3');
});

test('a late thumbnail error retries the original without removing the open image', async (t) => {
    const page = await slideshowPage(t, ['First', 'Second']);
    const thumbnail = page.locator('.gallery-item img').first();
    await page.route('https://example.test/preview.svg', (route) => route.fulfill({ status: 503 }));
    await page.getByAltText('First').click();
    const dialog = page.locator('dialog[open]');
    await dialog.getByAltText('First').evaluate((img) => img.decode());
    await thumbnail.evaluate((img) => (img.srcset = 'https://example.test/preview.svg 1x'));
    await page.waitForFunction(() => document.querySelector('.gallery-item img').currentSrc.endsWith('/First.svg'));
    await thumbnail.evaluate((img) => img.decode());
    assert.equal(await dialog.getByAltText('First').count(), 1);
    assert.equal(await dialog.locator('strong').innerText(), 'Image 1 of 2');
    assert.equal(await page.locator('.history-live').count(), 0);
});

test('a missing original advances the lightbox and is removed only once', async (t) => {
    const page = await slideshowPage(t, ['First', 'Missing', 'Last']);
    const missing = await page.getByAltText('Missing').elementHandle();
    await page.getByAltText('First').click();
    const dialog = page.locator('dialog');
    await dialog.getByRole('button', { name: 'Next image' }).click();
    await dialog.getByAltText('Last').waitFor();
    await missing.evaluate((img) => img.dispatchEvent(new Event('error')));
    assert.equal(await page.getByText('Image unavailable · Missing').count(), 1);
    assert.equal(await dialog.locator('strong[aria-live]').innerText(), 'Image unavailable · Image 2 of 2');
    await dialog.getByRole('button', { name: 'Previous image' }).click();
    await dialog.getByAltText('First').waitFor();
    assert.equal(await dialog.locator('strong').innerText(), 'Image 1 of 2');
    await page.keyboard.press('Escape');
    await page.getByText('Image unavailable · Missing').waitFor();
    await page.getByRole('button', { name: 'Next slide' }).click();
    await page.locator('.gallery-item img[alt="Last"]').waitFor();
});

test('missing original notice stays visible above long captions on mobile', async (t) => {
    const page = await slideshowPage(t, ['First', 'Missing', 'Last'], 'Example caption. '.repeat(58));
    await page.setViewportSize({ width: 320, height: 568 });
    await page.getByAltText('First').click();
    const dialog = page.locator('dialog[open]');
    const next = dialog.getByRole('button', { name: 'Next image' });
    await next.focus();
    await dialog.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await page.keyboard.press('Enter');
    await dialog.getByAltText('Last').waitFor();
    assert.equal(await dialog.evaluate((el) => el.scrollTop), 0);
    const box = await dialog.boundingBox();
    const replacement = await dialog.getByAltText('Last').boundingBox();
    assert.ok(replacement.y >= box.y && replacement.y < box.y + box.height);
    const warning = await dialog.getByText('Image unavailable · Image 2 of 2').boundingBox();
    assert.ok(warning.y >= box.y && warning.y + warning.height <= box.y + box.height);
    assert.ok(await next.evaluate((button) => document.activeElement === button));
    const controls = await next.boundingBox();
    assert.ok(controls.y >= box.y && controls.y + controls.height <= box.y + box.height);
    await dialog.getByRole('button', { name: 'Actual size' }).click();
    const header = await dialog.locator('.gallery-lightbox-header').boundingBox();
    const image = await dialog.getByAltText('Last').boundingBox();
    assert.ok(image.y >= header.y + header.height && image.y + image.height <= box.y + box.height);
    await dialog.getByRole('button', { name: 'Fit image' }).click();
    await dialog.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await page.keyboard.press('ArrowRight');
    const first = await dialog.getByAltText('First').boundingBox();
    assert.ok(first.y >= box.y && first.y < box.y + box.height);
});

test('losing the final navigation buttons keeps focus in the lightbox', async (t) => {
    const page = await slideshowPage(t, ['First', 'Missing']);
    await page.getByAltText('First').click();
    await page.getByRole('button', { name: 'Next image' }).click();
    await page.getByText('Image unavailable · Missing').waitFor();
    await page.locator('dialog[open] button[aria-label="Close image viewer"]:focus').waitFor();
    assert.equal(await page.locator('dialog strong[aria-live]').innerText(), 'Image unavailable');
    await page.keyboard.press('Escape');
    await page.locator('.gallery-item a:focus img[alt="First"]').waitFor();
    await page.keyboard.press('Enter');
    await page.locator('dialog[open] img[alt="First"]').waitFor();
    assert.equal(await page.locator('dialog strong').innerText(), '');
});

test('late thumbnail failures keep focus on a visible slide even after viewer navigation', async (t) => {
    const page = await slideshowPage(t, ['First', 'Second', 'Third', 'Last'], '', ['First', 'Third']);
    const fail = (name) => page.locator('.gallery-item img[alt="' + name + '"]').dispatchEvent('error');
    await page.locator('.gallery-item a').first().focus();
    await fail('First');
    await page.locator('.gallery-item a:focus img[alt="Second"]').waitFor();
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.locator('dialog img[alt="Last"]').waitFor();
    // Simulate both the thumbnail and its retry failing, even if the viewer cached the original.
    await page.locator('.gallery-item img[alt="Second"]').evaluate((img) => {
        img.dispatchEvent(new Event('error'));
        img.dispatchEvent(new Event('error'));
    });
    await page.getByText('Image unavailable · Second').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.gallery-item a:focus img[alt="Third"]').waitFor();
    await page.keyboard.press('ArrowRight');
    await page.locator('.gallery-item a:focus img[alt="Last"]').waitFor();
    await page.getByRole('button', { name: 'Next slide' }).focus();
    await fail('Third');
    await page.locator('.gallery-item a:focus img[alt="Last"]').waitFor();
});

test('a disabled lightbox still allows thumbnail recovery from the original', async (t) => {
    const page = await historyPage(
        t,
        '<article class="history-article"><figure class="content-gallery" data-gallery-lightbox="false"><div class="gallery-items"><figure class="gallery-item"><img alt="Portrait" data-gallery-original="https://example.test/portrait.svg" src="data:image/gif;base64,AA=="></figure></div></figure></article>',
    );
    await page.route('https://example.test/portrait.svg', (route) =>
        route.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"></svg>',
        }),
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    await page.getByAltText('Portrait').evaluate((img) => img.decode());
    assert.equal(await page.locator('.history-live').count(), 0);
    assert.equal(await page.locator('.gallery-item a').count(), 0);
});

test('a slideshow without links returns focus to the warning when every thumbnail fails', async (t) => {
    const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    const page = await historyPage(
        t,
        '<article class="history-article"><figure class="content-gallery" data-gallery-layout="slideshow" data-gallery-lightbox="false"><div class="gallery-items">' +
            ['First', 'Last']
                .map((name) => '<figure class="gallery-item"><img alt="' + name + '" src="' + pixel + '"></figure>')
                .join('') +
            '</div></figure></article>',
    );
    await page.addScriptTag({ path: 'packages/cms/public/galleries.js' });
    await page.getByRole('button', { name: 'Next slide' }).focus();
    await page.getByAltText('First').dispatchEvent('error');
    await page.locator('.content-gallery:focus').waitFor();
    await page.getByAltText('Last').dispatchEvent('error');
    assert.equal(await page.locator('.history-live:focus').innerText(), 'Image unavailable · Last');
});

test('the selected save stays visible across tablet and phone rotations', async (t) => {
    const cards = Array.from(
        { length: 50 },
        (_, index) =>
            '<a href="#" class="history-version" ' +
            (index === 38 ? 'aria-current="true"' : '') +
            '><strong>Version ' +
            (50 - index) +
            '</strong><time>Dec 30, 2026</time><small>Writer</small><b>Content</b></a>',
    ).join('');
    const page = await historyPage(
        t,
        '<div class="history-layout"><aside class="detail-card history-list"><nav>' + cards + '</nav></aside></div>',
    );
    for (const width of [768, 1024, 768, 375, 768, 320]) {
        await page.setViewportSize({ width, height: 720 });
        await page.waitForFunction(
            () => {
                const selected = document.querySelector('.history-version[aria-current]');
                const card = selected.getBoundingClientRect();
                const list = selected.parentElement.getBoundingClientRect();
                return (
                    card.top >= list.top - 1 &&
                    card.bottom <= list.bottom + 1 &&
                    card.left >= list.left - 1 &&
                    card.right <= list.right + 1
                );
            },
            null,
            { timeout: 3000 },
        );
    }

    const list = page.locator('.history-list nav');
    await list.evaluate(
        (nav) =>
            new Promise((resolve) => {
                nav.addEventListener('scroll', () => resolve(), { once: true });
                nav.scrollLeft = 0;
            }),
    );
    await page.setViewportSize({ width: 425, height: 720 });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await list.evaluate((nav) => nav.scrollLeft), 0);
});
