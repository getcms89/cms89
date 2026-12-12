import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
const source = readFileSync(new URL('../../packages/cms/public/galleries.js', import.meta.url), 'utf8');
function session(t, layout = 'grid', lightbox = true, labels = null) {
    const window = new Window({ url: 'https://cms.test/gallery' });
    const document = window.document;
    window.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
    };
    window.HTMLDialogElement.prototype.close = function () {
        this.open = false;
        this.dispatchEvent(new window.Event('close'));
    };
    document.body.innerHTML =
        '<figure class="content-gallery" data-gallery-layout="' +
        layout +
        '" data-gallery-lightbox="' +
        lightbox +
        '"' +
        (labels ? " data-gallery-labels='" + JSON.stringify(labels) + "'" : '') +
        '><div class="gallery-items">' +
        ['First', 'Second', 'Third']
            .map(
                (name, index) =>
                    '<figure class="gallery-item"><a href="/media/images/' +
                    index +
                    '.png"><img src="/thumb/' +
                    index +
                    '.png" alt="' +
                    name +
                    '"></a><figcaption>' +
                    name +
                    ' caption</figcaption></figure>',
            )
            .join('') +
        '</div></figure>' +
        '<figure class="content-image" data-rotation="90"><div><img alt="Chart"><a data-image-zoom href="/chart.png"></a></div><figcaption>Power</figcaption></figure>';
    window.eval(source);
    t.after(() => window.close());
    return { window, document, gallery: document.querySelector('.content-gallery') };
}
test('a single chart can be inspected with the keyboard and closed without losing focus', (t) => {
    const { window, document } = session(t);
    const link = document.querySelector('[data-image-zoom]');
    const modified = new window.MouseEvent('click', { button: 0, ctrlKey: true, bubbles: true, cancelable: true });
    link.dispatchEvent(modified);
    assert.equal(modified.defaultPrevented, false);
    assert.equal(document.querySelector('dialog'), null);
    link.click();
    const dialog = document.querySelector('dialog');
    assert.equal(dialog.querySelector('.gallery-controls').hidden, true);
    assert.equal(dialog.querySelector('.is-sideways img').alt, 'Chart');
    assert.equal(dialog.querySelector('.gallery-lightbox-caption').textContent, 'Power');
    dialog.querySelector('[aria-label="Actual size"]').click();
    const viewport = dialog.querySelector('.gallery-lightbox-viewport');
    assert.equal(document.activeElement, viewport);
    const pan = new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    viewport.dispatchEvent(pan);
    assert.equal(pan.defaultPrevented, false);
    assert.equal(viewport.classList.contains('is-enlarged'), true);
    dialog.querySelector('[aria-label="Fit image"]').click();
    assert.equal(viewport.classList.contains('is-enlarged'), false);
    dialog.close();
    assert.equal(document.activeElement, link);
});
test('a slideshow progressively adds manual controls and announces the current image', (t) => {
    const { window, gallery } = session(t, 'slideshow');
    const items = [...gallery.querySelectorAll('.gallery-item')];
    assert.equal(items[0].hidden, false);
    assert.equal(items[1].hidden, true);
    assert.equal(gallery.getAttribute('aria-roledescription'), 'carousel');
    gallery.querySelector('[aria-label="Next slide"]').click();
    assert.equal(items[1].hidden, false);
    assert.equal(gallery.querySelector('[aria-live]').textContent, 'Image 2 of 3');
    gallery
        .querySelector('[aria-label="Next slide"]')
        .dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    assert.equal(items[0].hidden, false);
    assert.equal(gallery.querySelectorAll('input[type=checkbox]').length, 0);
    items[0].querySelector('a').focus();
    items[0]
        .querySelector('a')
        .dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    assert.equal(window.document.activeElement, items[1].querySelector('a'));
});
test('lightbox uses the original image, supports keyboard navigation and restores focus and scrolling', (t) => {
    const { window, document, gallery } = session(t);
    const first = gallery.querySelector('a');
    first.focus();
    first.click();
    const dialog = document.querySelector('.gallery-lightbox');
    assert.equal(dialog.open, true);
    assert.equal(dialog.querySelector('img').getAttribute('src'), 'https://cms.test/media/images/0.png');
    assert.equal(document.activeElement, dialog.querySelector('[aria-label="Close image viewer"]'));
    dialog.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    assert.equal(dialog.querySelector('img').alt, 'Second');
    assert.equal(dialog.querySelector('.gallery-lightbox-caption').textContent, 'Second caption');
    dialog.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    assert.equal(dialog.open, false);
    assert.equal(document.activeElement, first);
    assert.equal(document.documentElement.style.overflow, '');
    assert.equal(dialog.querySelector('img').hasAttribute('src'), false);
});
test('grid links keep their ordinary behavior when lightbox is disabled or a modified click is used', (t) => {
    const { window, document, gallery } = session(t, 'grid', false);
    assert.equal(gallery.querySelector('.gallery-controls'), null);
    const click = new window.MouseEvent('click', { button: 0, bubbles: true, cancelable: true });
    gallery.querySelector('a').dispatchEvent(click);
    assert.equal(click.defaultPrevented, false);
    assert.equal(document.querySelector('.gallery-lightbox'), null);
    gallery.dataset.galleryEnhanced = '';
    gallery.dataset.galleryLightbox = 'true';
    window.eval(source);
    const modified = new window.MouseEvent('click', { button: 0, ctrlKey: true, bubbles: true, cancelable: true });
    gallery.querySelector('a').dispatchEvent(modified);
    assert.equal(modified.defaultPrevented, false);
    assert.equal(document.querySelector('.gallery-lightbox'), null);
});
test('galleries use the words the page gives them, in the site language', (t) => {
    const labels = {
        viewer: 'Visionneuse d’images',
        closeLabel: 'Fermer la visionneuse',
        position: 'Image %index% sur %total%',
        slideshow: 'Diaporama',
        nextSlide: 'Diapositive suivante',
    };
    const slideshow = session(t, 'slideshow', true, labels);
    assert.equal(slideshow.gallery.getAttribute('aria-label'), 'Diaporama');
    slideshow.gallery.querySelector('[aria-label="Diapositive suivante"]').click();
    assert.equal(slideshow.gallery.querySelector('[aria-live]').textContent, 'Image 2 sur 3');
    assert.ok(
        slideshow.gallery.querySelector('[aria-label="Previous slide"]'),
        'Words the page leaves out stay in English.',
    );
    const grid = session(t, 'grid', true, labels);
    grid.gallery.querySelector('a').click();
    const dialog = grid.document.querySelector('.gallery-lightbox');
    assert.equal(dialog.getAttribute('aria-label'), 'Visionneuse d’images');
    assert.ok(dialog.querySelector('[aria-label="Fermer la visionneuse"]'));
    assert.equal(dialog.querySelector('strong').textContent, 'Image 1 sur 3');
});
