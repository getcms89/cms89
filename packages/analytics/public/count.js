{
    // One visible document, one count. The only persisted value is an explicit objection.
    const counter = document.currentScript;
    const key = 'cms89.counts.off:' + (counter.dataset.countScope || '/');
    const panel = document.getElementById('cms89-page-counts');
    let sent = false;
    // A consent withdrawal can force a reload to stop third-party scripts. Mark
    // only this history entry, once. Carry an unused acknowledgement across
    // the reload, never a browser ID, event key or referring URL.
    const marker = 'cms89CountedBeforeReload';
    try {
        const previous = history.state?.[marker];
        if (previous) {
            const state = { ...history.state };
            delete state[marker];
            history.replaceState(state, '');
            if (previous.view === counter.dataset.view) {
                sent = true;
                if (previous.day) counter.dataset.countedDay = previous.day;
            }
        }
    } catch {
        // History access can be blocked independently of storage.
    }
    document.addEventListener('cms89:reload', () => {
        if (!sent) return;
        try {
            if (history.state !== null && Object.getPrototypeOf(history.state) !== Object.prototype) return;
            const day = counter.cms89DetailsSent ? undefined : counter.dataset.countedDay;
            history.replaceState({ ...history.state, [marker]: { view: counter.dataset.view, day } }, '');
        } catch {
            // A restricted browser treats a forced reload as a new document.
        }
    });
    let paused = false;
    let stopOnClick = true;
    function preference() {
        try {
            if (localStorage.getItem(key) !== null) return true;
            return sessionStorage.getItem(key) !== null ? 'tab' : false;
        } catch {
            return null;
        }
    }
    function update(off) {
        // Keep the action aligned with the label, even during a cross-tab change.
        if (off !== null) stopOnClick = off === false;
        if (off !== false) {
            paused = true;
            delete counter.dataset.countedDay;
            document.dispatchEvent(new Event('cms89:count-stop'));
        }
        if (!panel) return;
        panel.hidden = panel.hasAttribute('data-optional-only') && off === false && !panel.open;
        panel.querySelector('[role=status]').hidden = off !== null;
        panel.querySelector('[data-count-temporary]').hidden = off !== 'tab';
        for (const label of panel.querySelectorAll('[data-count-on]')) label.hidden = off !== false;
        for (const label of panel.querySelectorAll('[data-count-off]')) label.hidden = off === false;
        const button = panel.querySelector('[data-count-toggle]');
        button.querySelector('[data-count-retry]').hidden = off !== null;
        if (off === null) button.querySelector('[data-count-off]').hidden = true;
    }
    function toggle() {
        const stop = stopOnClick;
        try {
            if (stop) localStorage.setItem(key, '1');
            else {
                localStorage.removeItem(key);
                sessionStorage.removeItem(key);
            }
        } catch {
            // If persistent storage is full, keep an objection for this tab.
            if (stop) {
                try {
                    sessionStorage.setItem(key, '1');
                } catch {
                    // Still stop the current document and offer a retry.
                }
            }
        }
        const saved = preference();
        update(saved === stop || (stop && saved === 'tab') ? saved : null);
    }
    function showPreference() {
        if (!panel) return;
        const opener = document.querySelector('.cms-privacy-link:not([hidden])');
        const privacy = opener && document.querySelector('#privacy-banner .privacy-content');
        const footer = document.querySelector('footer:not(main footer, article footer), [role="contentinfo"]');
        const links = footer?.querySelector(
            '[data-privacy-links], .after-footer-base, .evergreen-footer-base, .mosaic-footer-base',
        );
        function visible(element) {
            if (!element || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
            return element.checkVisibility
                ? element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                : element.getClientRects().length > 0;
        }
        function place() {
            const target = privacy ?? (visible(links) ? links : visible(footer) ? footer : document.body);
            if (target !== panel.parentElement) target.append(panel);
        }
        place();
        if (!privacy) window.addEventListener('resize', place);
        panel.querySelector('[data-count-toggle]').addEventListener('click', toggle);
        function openSettings() {
            if (location.hash !== '#cms89-page-counts') return;
            panel.hidden = false;
            place();
            if (privacy && !privacy.closest('dialog').open) opener.click();
            panel.open = true;
            panel.querySelector('summary').focus();
        }
        window.addEventListener('hashchange', openSettings);
        // A second activation of the same fragment does not fire hashchange.
        document.addEventListener('click', (event) => {
            if (
                event.defaultPrevented ||
                event.button ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            )
                return;
            const link = event.target.closest?.('a[href]');
            if (
                link?.href === location.href &&
                (!link.target || link.target === '_self') &&
                !link.hasAttribute('download')
            )
                openSettings();
        });
        openSettings();
    }
    async function count() {
        if (sent || paused || !counter.dataset.view || document.visibilityState !== 'visible') return;
        const off = preference();
        if (off !== false) return update(off);
        sent = true;
        const response = await fetch(counter.dataset.view, {
            method: 'POST',
            mode: 'same-origin',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            headers: { 'X-CMS89-View': '1' },
        }).catch(() => null);
        const day = response?.ok && response.headers.get('X-CMS89-Day');
        if (paused || !day || preference() !== false) return;
        // The only hand-off to optional measurements is the site day, shared by every reader.
        counter.dataset.countedDay = day;
        document.dispatchEvent(new Event('cms89:counted'));
    }
    counter.cms89Allowed = () => !paused && preference() === false;
    update(preference());
    document.dispatchEvent(new Event('cms89:counter-ready'));
    // The consent provider wires its footer button at DOMContentLoaded. A deferred
    // script runs earlier, when readyState can already be "interactive".
    if (document.readyState === 'complete') showPreference();
    else {
        const ready = () => {
            window.removeEventListener('load', ready);
            showPreference();
        };
        document.addEventListener('DOMContentLoaded', ready, { once: true });
        window.addEventListener('load', ready, { once: true });
    }
    document.addEventListener('visibilitychange', count);
    window.addEventListener('storage', (event) => {
        if (event.key === key || event.key === null) update(preference());
    });
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) update(preference());
    });
    count();
}
