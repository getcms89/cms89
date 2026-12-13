(() => {
    function sidebarPreview(url) {
        const token = url.searchParams.get('sidebar_preview');
        const area = url.searchParams.get('sidebar_area');
        return (token === 'area' || /^[a-f0-9]{32}$/.test(token || '')) &&
            (!url.searchParams.has('sidebar_area') || /^[a-z][a-zA-Z0-9]{0,39}$/.test(area || ''))
            ? { token, area }
            : null;
    }
    function keepSidebar(url, preview) {
        if (!preview) return;
        url.searchParams.set('sidebar_preview', preview.token);
        if (preview.area) url.searchParams.set('sidebar_area', preview.area);
        else url.searchParams.delete('sidebar_area');
    }
    function liveVersion(preview) {
        const live = new URL(preview);
        for (const key of ['theme_preview', 'sidebar_preview', 'sidebar_area']) live.searchParams.delete(key);
        return live.pathname + live.search + live.hash;
    }
    function syncExitLink() {
        const link = document.querySelector('[data-exit-theme-preview]');
        if (link) link.href = liveVersion(window.location.href);
    }
    function guardSavedDesign(document, window) {
        const form = document.querySelector('[data-theme-design-form]');
        const publish = document.querySelector('[data-theme-design-publish]');
        const message = document.querySelector('[data-theme-design-save-first]');
        if (!form || !publish?.form || !message) return;

        // Reset a copy to read server-rendered values even if browser history
        // restored inputs before this script ran.
        const original = form.cloneNode(true);
        original.reset();
        const values = (target) => new window.URLSearchParams(new window.FormData(target)).toString();
        const saved = values(original);
        const sync = () => {
            const dirty = values(form) !== saved;
            publish.disabled = dirty;
            const text = dirty ? 'Save design first to include these edits.' : '';
            if (message.textContent !== text) message.textContent = text;
            return dirty;
        };
        form.addEventListener('input', sync);
        form.addEventListener('change', sync);
        form.addEventListener('reset', () => window.setTimeout(sync, 0));
        window.addEventListener('pageshow', () => {
            sync();
            window.setTimeout(sync, 0);
        });
        publish.form.addEventListener('submit', (event) => {
            if (sync()) event.preventDefault();
        });
        sync();
    }
    function enhance(document, href, embedded = false) {
        const id = document.body.dataset.themePreview;
        if (!id || !/^[a-z][a-z0-9-]{0,39}$/.test(id)) return;
        const base = new URL(href);
        const sidebar = sidebarPreview(base);
        const prefix = document.body.dataset.basePath || '';
        for (const link of document.querySelectorAll('a[href]')) {
            if (embedded && link.hasAttribute('data-theme-preview-navigation')) {
                link.remove();
                continue;
            }
            if (link.hasAttribute('data-exit-theme-preview')) {
                link.href = liveVersion(base);
                continue;
            }
            if (link.hasAttribute('download') || link.type === 'application/rss+xml') continue;
            let url;
            try {
                url = new URL(link.getAttribute('href'), base);
            } catch {
                continue;
            }
            if (
                url.origin !== base.origin ||
                !['http:', 'https:'].includes(url.protocol) ||
                url.username ||
                url.password
            )
                continue;
            if (prefix && url.pathname !== prefix && !url.pathname.startsWith(prefix + '/')) continue;
            const path = url.pathname.slice(prefix.length) || '/';
            if (
                /^\/(?:admin|account|login|logout|register|verify-email|forgot-password|reset-password|media|themes|_profiler|_wdt)(?:\/|$)/.test(
                    path,
                ) ||
                path.startsWith('/_')
            )
                continue;
            // Public features may define nested routes, including installed plugins.
            url.searchParams.set('theme_preview', id);
            keepSidebar(url, sidebar);
            link.href = url.pathname + url.search + url.hash;
        }
        for (const form of document.querySelectorAll('form')) {
            form.setAttribute('aria-disabled', 'true');
            for (const field of form.elements) field.disabled = true;
        }
        document.addEventListener('submit', (event) => event.preventDefault(), true);
    }
    enhance(document, window.location.href);
    if (document.querySelector('[data-exit-theme-preview]')) window.addEventListener('hashchange', syncExitLink);
    guardSavedDesign(document, window);
    // The frame keeps its real origin for authenticated navigation, while its
    // own scripts stay blocked. Only this core parent script enhances its DOM.
    for (const frame of document.querySelectorAll('[data-theme-preview-frame]')) {
        const selector = document.querySelector('[data-theme-preview-target]');
        const openLink = document.querySelector('[data-theme-preview-open]');
        const liveLink = document.querySelector('[data-theme-preview-live]');
        const initialUrl = new URL(frame.src, window.location.href);
        const themeId = initialUrl.searchParams.get('theme_preview');
        const updateLinks = (url) => {
            if (!themeId || url.origin !== window.location.origin || url.searchParams.get('theme_preview') !== themeId)
                return;
            if (openLink) openLink.href = url.href;
            if (liveLink) liveLink.href = liveVersion(url);
        };
        const syncLinks = () => {
            try {
                if (frame.contentDocument?.body?.dataset.themePreview === themeId)
                    updateLinks(new URL(frame.contentWindow.location.href));
            } catch {
                /* External navigation cannot expose its DOM to this page. */
            }
        };
        const loaded = () => {
            try {
                const child = frame.contentDocument;
                if (child?.body) {
                    enhance(child, frame.contentWindow.location.href, true);
                    frame.contentWindow.addEventListener('hashchange', syncLinks);
                }
                syncLinks();
            } catch {
                /* External navigation cannot expose its DOM to this page. */
            }
        };
        if (selector) {
            const sidebar = sidebarPreview(initialUrl);
            const storageKey = 'cms89:theme-preview:' + themeId;
            const options = [...selector.options];
            let saved;
            try {
                saved = window.sessionStorage.getItem(storageKey);
            } catch {
                /* Session storage is optional. */
            }
            const previous = options.find((option) => option.dataset.previewId === saved);
            if (previous) selector.value = previous.value;
            const update = () => {
                const option = options.find((option) => option.value === selector.value);
                if (!option) return;
                const url = new URL(option.value, window.location.href);
                if (
                    url.origin !== window.location.origin ||
                    !['http:', 'https:'].includes(url.protocol) ||
                    url.searchParams.get('theme_preview') !== themeId
                )
                    return;
                keepSidebar(url, sidebar);
                if (frame.src !== url.href) frame.src = url.href;
                updateLinks(url);
                try {
                    window.sessionStorage.setItem(storageKey, option.dataset.previewId);
                } catch {
                    /* Session storage is optional. */
                }
            };
            selector.addEventListener('change', update);
            update();
            selector.closest('[data-theme-preview-target-controls]')?.removeAttribute('hidden');
        }
        const stage = frame.closest('[data-theme-preview-stage]');
        if (stage) stage.hidden = false;
        const device = document.querySelector('[data-theme-preview-device]');
        const deviceControls = document.querySelector('[data-theme-preview-devices]');
        const sizeLabel = document.querySelector('[data-theme-preview-size]');
        if (stage && device && deviceControls) {
            const sizes = {
                desktop: { width: 1440, height: 960 },
                tablet: { width: 820, height: 1100 },
                mobile: { width: 390, height: 844 },
            };
            const themeId = new URL(frame.src, window.location.href).searchParams.get('theme_preview');
            const storageKey = 'cms89:theme-preview-size:' + themeId;
            let selected;
            try {
                selected = window.sessionStorage.getItem(storageKey);
            } catch {
                /* Session storage is optional. */
            }
            if (Object.hasOwn(sizes, selected)) device.value = selected;
            let dimensions = '';
            const resize = () => {
                if (!Object.hasOwn(sizes, device.value)) device.value = 'desktop';
                const size = sizes[device.value];
                const available = stage.clientWidth;
                if (available <= 0) return;
                const scale = Math.min(1, available / size.width);
                const height = Math.min(
                    size.height,
                    Math.floor(Math.max(250, Math.min(720, window.innerHeight * 0.72)) / scale),
                );
                const key = [size.width, height, available, scale].join(':');
                if (key === dimensions) return;
                dimensions = key;
                stage.classList.add('is-sized');
                stage.style.height = height * scale + 'px';
                frame.style.width = size.width + 'px';
                frame.style.height = height + 'px';
                frame.style.left = Math.max(0, (available - size.width * scale) / 2) + 'px';
                frame.style.transform = 'scale(' + scale + ')';
                if (sizeLabel) sizeLabel.textContent = size.width + ' px' + (scale < 1 ? ' · fitted to panel' : '');
            };
            device.addEventListener('change', () => {
                resize();
                try {
                    window.sessionStorage.setItem(storageKey, device.value);
                } catch {
                    /* Session storage is optional. */
                }
            });
            window.addEventListener('resize', resize);
            if (typeof window.ResizeObserver === 'function') {
                const observer = new window.ResizeObserver(resize);
                observer.observe(stage);
            }
            deviceControls.hidden = false;
            resize();
        }
        frame.addEventListener('load', loaded);
        loaded();
    }
})();
