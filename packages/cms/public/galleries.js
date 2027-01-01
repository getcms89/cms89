(() => {
    let lightbox;
    let active;
    let previousOverflow = '';
    // The page writes each gallery's words in the site's language; these are the English ones.
    const englishLabels = {
        viewer: 'Image viewer',
        close: 'Close ×',
        closeLabel: 'Close image viewer',
        previous: '← Previous',
        previousImage: 'Previous image',
        next: 'Next →',
        nextImage: 'Next image',
        position: 'Image %index% of %total%',
        openImage: 'Open image %index%',
        slideshow: 'Image slideshow',
        previousSlide: 'Previous slide',
        nextSlide: 'Next slide',
        actual: 'Actual size',
        fit: 'Fit image',
    };
    function labelsOf(gallery) {
        try {
            return { ...englishLabels, ...JSON.parse(gallery.dataset.galleryLabels || '{}') };
        } catch {
            return englishLabels;
        }
    }
    function position(labels, index, total) {
        return labels.position.replace('%index%', String(index)).replace('%total%', String(total));
    }
    function button(text, label, action) {
        const element = document.createElement('button');
        element.type = 'button';
        element.textContent = text;
        element.setAttribute('aria-label', label);
        element.addEventListener('click', action);
        return element;
    }
    function imageData(item) {
        const link = item.querySelector('a[href]'),
            img = item.querySelector('img');
        if (!link || !img) return null;
        let url;
        try {
            url = new URL(link.href, window.location.href);
        } catch {
            return null;
        }
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
        return {
            source: url.href,
            alt: img.alt || '',
            caption: item.querySelector('figcaption')?.textContent || '',
            link,
            rotation: Number(item.dataset.rotation || 0),
            flipX: item.dataset.flipX === 'true',
            flipY: item.dataset.flipY === 'true',
        };
    }
    function createLightbox(labels) {
        const dialog = document.createElement('dialog');
        dialog.className = 'gallery-lightbox';
        dialog.setAttribute('aria-label', labels.viewer);
        const header = document.createElement('div');
        header.className = 'gallery-lightbox-header';
        const title = document.createElement('strong');
        title.setAttribute('aria-live', 'polite');
        const close = button(labels.close, labels.closeLabel, () => dialog.close());
        const image = document.createElement('img');
        image.className = 'gallery-lightbox-image';
        image.decoding = 'async';
        const caption = document.createElement('p');
        caption.className = 'gallery-lightbox-caption';
        const controls = document.createElement('div');
        controls.className = 'gallery-controls';
        const previous = button(labels.previous, labels.previousImage, () => showLightbox(active.index - 1));
        const next = button(labels.next, labels.nextImage, () => showLightbox(active.index + 1));
        const viewport = document.createElement('div');
        viewport.className = 'gallery-lightbox-viewport';
        viewport.setAttribute('role', 'region');
        viewport.setAttribute('aria-label', labels.viewer);
        const frame = document.createElement('div');
        frame.className = 'gallery-lightbox-frame';
        frame.append(image);
        viewport.append(frame);
        // A quarter turn swaps the painted dimensions, but not the image's layout box.
        image.addEventListener('load', () => {
            frame.style.setProperty('--rotated-width', image.naturalHeight + 'px');
            frame.style.setProperty('--rotated-height', image.naturalWidth + 'px');
        });
        image.addEventListener('error', () => {
            const data = active?.images[active.index];
            if (dialog.open && data && image.src === data.source && image.complete && !image.naturalWidth) {
                data.unavailable?.();
            }
        });
        const zoom = button(labels.actual, labels.actual, () => {
            // The sticky failure notice keeps zoom available even below the image.
            if (active?.notice) dialog.scrollTop = 0;
            const enlarged = viewport.classList.toggle('is-enlarged');
            zoom.textContent = enlarged ? labels.fit : labels.actual;
            zoom.setAttribute('aria-label', zoom.textContent);
            viewport.tabIndex = enlarged ? 0 : -1;
            if (enlarged) {
                viewport.focus({ preventScroll: true });
                viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
                viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
            } else {
                zoom.focus({ preventScroll: true });
            }
        });
        image.addEventListener('click', () => zoom.click());
        header.append(title, zoom, close);
        controls.append(previous, next);
        dialog.append(header, viewport, caption, controls);
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                dialog.close();
                return;
            }
            if (event.altKey || event.ctrlKey || event.metaKey || !active || active.images.length < 2) return;
            if (viewport.classList.contains('is-enlarged')) return;
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                showLightbox(active.index - 1);
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                showLightbox(active.index + 1);
            }
            if (event.key === 'Home') {
                event.preventDefault();
                showLightbox(0);
            }
            if (event.key === 'End') {
                event.preventDefault();
                showLightbox(active.images.length - 1);
            }
        });
        dialog.addEventListener('close', () => {
            document.documentElement.style.overflow = previousOverflow;
            image.removeAttribute('src');
            const trigger = active?.trigger;
            active = null;
            if (trigger?.isConnected) trigger.focus();
        });
        document.body.append(dialog);
        return { dialog, title, close, image, frame, caption, previous, next, controls, viewport, zoom, labels };
    }
    function showLightbox(index, notice = '') {
        if (!active || !lightbox) return;
        active.notice = notice;
        lightbox.dialog.classList.toggle('has-gallery-notice', Boolean(notice));
        active.index = (index + active.images.length) % active.images.length;
        const data = active.images[active.index];
        lightbox.viewport.classList.remove('is-enlarged');
        lightbox.viewport.tabIndex = -1;
        lightbox.zoom.textContent = lightbox.labels.actual;
        lightbox.zoom.setAttribute('aria-label', lightbox.labels.actual);
        lightbox.image.style.transform = `scaleX(${data.flipX ? -1 : 1}) scaleY(${data.flipY ? -1 : 1}) rotate(${data.rotation}deg)`;
        lightbox.frame.classList.toggle('is-sideways', data.rotation % 180 !== 0);
        lightbox.image.src = data.source;
        lightbox.image.alt = data.alt;
        lightbox.caption.textContent = data.caption;
        lightbox.caption.hidden = !data.caption;
        updateLightboxControls();
        // Keep the new image visible after navigating from below a long caption.
        if (data.unavailable) lightbox.dialog.scrollTop = 0;
    }
    function updateLightboxControls() {
        const counter =
            active.images.length > 1 ? position(lightbox.labels, active.index + 1, active.images.length) : '';
        lightbox.title.textContent = [active.notice, counter].filter(Boolean).join(' · ');
        if (active.images.length < 2 && lightbox.controls.contains(document.activeElement)) {
            lightbox.close.focus();
        }
        lightbox.controls.hidden = active.images.length < 2;
        lightbox.previous.disabled = active.images.length < 2;
        lightbox.next.disabled = active.images.length < 2;
    }
    function openLightbox(images, index, trigger, labels) {
        lightbox ||= createLightbox(labels);
        active = { images, index, trigger };
        previousOverflow = document.documentElement.style.overflow;
        showLightbox(index);
        lightbox.dialog.showModal();
        document.documentElement.style.overflow = 'hidden';
        lightbox.close.focus();
    }
    function bindLightbox(images, labels) {
        images.forEach(({ link }) => {
            link.addEventListener('click', (event) => {
                if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                const index = images.findIndex((image) => image.link === link);
                if (index >= 0) openLightbox(images, index, link, labels);
            });
        });
    }
    const canOpenDialog =
        typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';
    if (canOpenDialog) {
        for (const link of document.querySelectorAll('a[data-image-zoom]')) {
            const data = imageData(link.closest('.content-image'));
            if (data) bindLightbox([data], labelsOf(link));
        }
    }
    for (const gallery of document.querySelectorAll('.content-gallery')) {
        if (gallery.dataset.galleryEnhanced) continue;
        gallery.dataset.galleryEnhanced = 'true';
        const items = Array.from(gallery.querySelectorAll('.gallery-items>.gallery-item'));
        if (!items.length) continue;
        const labels = labelsOf(gallery);
        const images = items.map(imageData).filter(Boolean);
        if (canOpenDialog && gallery.dataset.galleryLightbox !== 'false') {
            bindLightbox(images, labels);
        }
        let refreshSlides;
        // A saved file can disappear or fail to decode before or after lazy loading.
        if (gallery.closest('.history-article')) {
            for (const item of [...items]) {
                const thumbnail = item.querySelector('img');
                if (!thumbnail) continue;
                const unavailable = () => {
                    const slide = items.indexOf(item);
                    if (slide < 0) return;
                    const lostFocus =
                        item.contains(document.activeElement) ||
                        (items.length === 1 && gallery.contains(document.activeElement));
                    const warning = document.createElement('p');
                    warning.className = 'history-live';
                    warning.tabIndex = -1;
                    warning.textContent = thumbnail.alt ? 'Image unavailable · ' + thumbnail.alt : 'Image unavailable';
                    gallery.before(warning);
                    const index = images.findIndex((image) => item.contains(image.link));
                    items.splice(slide, 1);
                    item.remove();
                    items.slice(slide).forEach((remaining, offset) => {
                        remaining
                            .querySelector('a[data-gallery-numbered]')
                            ?.setAttribute(
                                'aria-label',
                                labels.openImage.replace('%index%', String(slide + offset + 1)),
                            );
                    });
                    if (!items.length) gallery.hidden = true;
                    else refreshSlides?.(slide);
                    // The viewer may have advanced independently of the visible slide.
                    const fallback = () => gallery.querySelector('.gallery-item:not([hidden]) a') ?? warning;
                    if (lostFocus) fallback().focus();
                    if (index >= 0) {
                        images.splice(index, 1);
                        if (active?.images === images) {
                            if (!active.trigger.isConnected) active.trigger = fallback();
                            if (!images.length) {
                                lightbox.dialog.close();
                            } else {
                                if (index === active.index) showLightbox(index, 'Image unavailable');
                                else {
                                    if (index < active.index) active.index--;
                                    updateLightboxControls();
                                }
                            }
                        }
                    }
                };
                const data = images.find((image) => item.contains(image.link));
                if (data) data.unavailable = unavailable;
                const retryOriginal = () => {
                    // A failed resized variant says nothing about the original.
                    const original = data?.source || thumbnail.dataset.galleryOriginal;
                    if (!original || !item.isConnected || (thumbnail.currentSrc || thumbnail.src) === original) {
                        unavailable();
                        return;
                    }
                    thumbnail.addEventListener('error', unavailable, { once: true });
                    thumbnail.loading = 'eager';
                    thumbnail.removeAttribute('srcset');
                    thumbnail.src = original;
                };
                if (thumbnail.complete && !thumbnail.naturalWidth) retryOriginal();
                else thumbnail.addEventListener('error', retryOriginal, { once: true });
            }
        }
        if (gallery.dataset.galleryLayout !== 'slideshow') continue;
        if (items.length < 2 && !gallery.closest('.history-article')) continue;
        gallery.classList.add('is-gallery-slideshow');
        if (items.length < 2) continue;
        gallery.setAttribute('role', 'region');
        gallery.setAttribute('aria-roledescription', 'carousel');
        gallery.setAttribute('aria-label', labels.slideshow);
        let current = 0;
        const controls = document.createElement('div');
        controls.className = 'gallery-controls';
        const count = document.createElement('span');
        count.setAttribute('aria-live', 'polite');
        count.setAttribute('aria-atomic', 'true');
        function show(index) {
            const focusInSlide = items.some((item) => item.contains(document.activeElement));
            current = (index + items.length) % items.length;
            items.forEach((item, position) => {
                item.hidden = position !== current;
            });
            count.textContent = position(labels, current + 1, items.length);
            if (focusInSlide) items[current].querySelector('a')?.focus({ preventScroll: true });
        }
        const previous = button('←', labels.previousSlide, () => show(current - 1));
        const next = button('→', labels.nextSlide, () => show(current + 1));
        controls.append(previous, count, next);
        refreshSlides = (removed) => {
            show(current - Number(removed < current));
            if (items.length < 2 && controls.contains(document.activeElement)) {
                const target = items[current].querySelector('a') ?? gallery;
                if (target === gallery) target.tabIndex = -1;
                target.focus();
            }
            controls.hidden = items.length < 2;
        };
        gallery.append(controls);
        show(0);
        gallery.addEventListener('keydown', (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                show(current - 1);
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                show(current + 1);
            }
        });
    }
})();
