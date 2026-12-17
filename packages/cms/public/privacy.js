{
    const { revision, scope, visitors } = document.currentScript.dataset;
    const storageKey = 'cms89.privacy:' + (scope || '/');
    const unsavedKey = storageKey + ':unsaved';
    const advanced = visitors === 'true';
    // Expiration can be renewed explicitly. A concurrent refusal must still win.
    const expired = { allowed: null };
    const unavailable = Symbol('storage unavailable');
    function record(fallback = null) {
        let raw;
        try {
            raw = localStorage.getItem(storageKey);
        } catch {
            return fallback;
        }
        try {
            const saved = JSON.parse(raw);
            // An expired ID can outlive the Advanced manifest that created it.
            const matches = saved?.revision === revision && Array.isArray(saved?.allowed);
            const grant = matches && advanced && saved.allowed.includes('analytics');
            if ((saved?.visitor || grant) && !(saved.expires > Date.now())) {
                if (localStorage.getItem(storageKey) !== raw) return null;
                try {
                    localStorage.removeItem(storageKey);
                } catch {
                    // A read-only store still contains an expired grant. Never reuse its ID.
                }
                return grant ? expired : null;
            }
            // A choice from another script list grants nothing here. Keep its identity
            // so an already open tab cannot overwrite a more recent decision.
            if (!matches && saved?.revision)
                return { foreign: raw, allowed: null, refused: Array.isArray(saved.allowed) && !saved.allowed.length };
            return matches ? saved : null;
        } catch {
            // Visitors can still make a choice for the current page.
        }
        return null;
    }
    function choice(next, previous) {
        const saved = { revision, allowed: next };
        if (advanced && next.includes('analytics')) {
            saved.expires = previous?.expires ?? Date.now() + 90 * 86400000;
            if (previous?.visitor) saved.visitor = previous.visitor;
            else if (window.crypto?.getRandomValues) {
                const bytes = window.crypto.getRandomValues(new Uint8Array(16));
                saved.visitor = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
            }
        }
        return saved;
    }
    function same(a, b) {
        return (
            a === b || (a !== null && b !== null && a.length === b.length && a.every((choice) => b.includes(choice)))
        );
    }
    function sameChoice(a, b) {
        return a?.visitor === b?.visitor && a?.expires === b?.expires && same(a?.allowed ?? null, b?.allowed ?? null);
    }
    function restorePending() {
        try {
            const raw = window.sessionStorage.getItem(unsavedKey);
            if (raw === null) return null;
            const saved = JSON.parse(raw);
            // Older warning flags and choices from another script list grant nothing.
            return saved?.revision === revision && Array.isArray(saved.allowed) ? saved.allowed : [];
        } catch {
            return null;
        }
    }
    function rememberPending(next) {
        pending = next;
        try {
            if (next === null) window.sessionStorage.removeItem(unsavedKey);
            else window.sessionStorage.setItem(unsavedKey, JSON.stringify({ revision, allowed: next }));
            return true;
        } catch {
            return false;
        }
    }
    let pending = restorePending();
    let stored;
    let expiryTimer;
    function setStored(next) {
        stored = next;
        clearTimeout(expiryTimer);
        if (stored?.expires && (stored.visitor || (advanced && stored.allowed?.includes('analytics')))) {
            // Long grants exceed the browser's maximum timer delay. Recheck and reschedule.
            const delay = Math.min(2_147_483_647, Math.max(0, stored.expires - Date.now()));
            expiryTimer = setTimeout(() => reconcile(), delay);
        }
    }
    setStored(record());
    // A tab-local choice may restrict saved permissions, never grant new ones on reload.
    let allowed =
        pending === null ? (stored?.allowed ?? null) : pending.filter((key) => stored?.allowed?.includes(key));
    const active = new Set();
    let withdrawn = false;
    let reloading = false;
    let syncDialog;
    function reloadOnce() {
        if (reloading) return;
        reloading = true;
        if (!withdrawn) {
            withdrawn = true;
            document.dispatchEvent(new Event('cms89:withdraw'));
        }
        location.reload();
    }
    function superseded(latest) {
        if (reloading) return true;
        if (!latest?.foreign || latest.foreign === stored?.foreign) return false;
        if (latest.refused) rememberPending(null);
        reloadOnce();
        return true;
    }
    function apply(next, reload = true) {
        if (withdrawn || same(allowed, next)) return;
        allowed = next;
        for (const category of active) {
            if (!next?.includes(category)) {
                withdrawn = true;
                document.dispatchEvent(new Event('cms89:withdraw'));
                if (reload) reloadOnce();
                return;
            }
        }
        if (next?.length) document.dispatchEvent(new CustomEvent('cms89:privacy', { detail: next }));
    }
    function reconcile(remote = false) {
        const latest = record(unavailable);
        if (superseded(latest)) return false;
        if (latest === unavailable) {
            // Keep the last snapshot for conflict detection only. An unreadable grant
            // cannot authorize a visitor ID or override a change from another tab.
            if (remote || stored?.allowed?.length) {
                const safeToReload = pending === null || stored?.allowed?.length === 0 || stored?.expires <= Date.now();
                apply(null, safeToReload);
                if (withdrawn && safeToReload) reloadOnce();
            }
            return !withdrawn;
        }
        const previous = stored?.allowed ?? null;
        setStored(latest);
        const current = stored?.allowed ?? null;
        if (pending !== null) {
            // A recovered grant cannot undo an unsaved refusal. A remote refusal
            // can still restrict page-only grants and finish a deferred withdrawal.
            if (remote || !same(previous, current)) {
                if (!withdrawn && same(current, pending)) {
                    rememberPending(null);
                    apply(current);
                    if (!withdrawn) syncDialog?.();
                    return !withdrawn;
                }
                apply(allowed?.filter((key) => current?.includes(key)) ?? null, false);
            }
            // The storage event itself may have arrived while reads were blocked.
            if (withdrawn && !current?.some((key) => !pending.includes(key))) {
                if (current) rememberPending(null);
                reloadOnce();
            }
            return !withdrawn;
        }
        // A temporary read failure can suspend an unchanged grant before scripts load.
        if ((allowed === null && current !== null) || !same(previous, current)) {
            apply(current);
            if (!withdrawn) syncDialog?.();
        }
        return !withdrawn;
    }

    // Install before any placement. A delayed script can execute before a queued storage event.
    function allows(category) {
        return reconcile() && (allowed?.includes(category) ?? false);
    }
    function whenAllowed(category, run) {
        if (allows(category)) {
            active.add(category);
            run();
            return;
        }
        if (withdrawn) return;
        function onGrant(event) {
            if (!event.detail?.includes(category)) return;
            document.removeEventListener('cms89:privacy', onGrant);
            whenAllowed(category, run);
        }
        document.addEventListener('cms89:privacy', onGrant);
    }
    function visitor() {
        if (!advanced || !allows('analytics')) return null;
        return stored?.allowed?.includes('analytics') ? stored.visitor : null;
    }
    window.cms89Privacy = { allows, whenAllowed, visitor };
    window.addEventListener('storage', (event) => {
        if (event.key === storageKey || event.key === null) reconcile(true);
    });
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) reconcile(true);
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reconcile();
    });

    document.addEventListener(
        'DOMContentLoaded',
        () => {
            if (!reconcile()) return;
            const root = document.querySelector('.cms-privacy[data-privacy]');
            const dialog = root.querySelector('dialog');
            const choices = [...dialog.querySelectorAll('input')];
            const open = root.querySelector('[data-open]');
            const accept = dialog.querySelector('[data-accept]');
            const reject = dialog.querySelector('[data-reject]');
            const customize = dialog.querySelector('[data-customize]');
            const back = dialog.querySelector('[data-back]');
            const confirm = dialog.querySelector('[data-save]');
            const warning = dialog.querySelector('[role="alert"]');
            const category = dialog.dataset.category;
            const categories = category ? [category] : choices.map((box) => box.value);
            // A theme may hide its RSS link or its entire footer at a breakpoint.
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
            function placeOpener() {
                const target = visible(links) ? links : visible(footer) ? footer : root;
                if (open.parentElement === target) return;
                const feed = target.querySelector(':scope > .rss-link');
                if (feed) feed.after(open);
                else target.append(open);
            }

            let openedWith;
            let fromFooter = false;
            function customizeChoices(editing) {
                dialog.scrollTop = 0;
                if (!customize) return;
                dialog.querySelector('[data-summary]').hidden = editing;
                dialog.querySelector('[data-options]').hidden = !editing;
                customize.hidden = accept.hidden = reject.hidden = editing;
                back.hidden = confirm.hidden = !editing;
            }
            function reflectSelection(selected) {
                for (const box of choices) box.checked = selected?.includes(box.value) ?? false;
                if (category && selected) {
                    accept.setAttribute('aria-pressed', String(selected.includes(category)));
                    reject.setAttribute('aria-pressed', String(!selected.includes(category)));
                } else {
                    accept.removeAttribute('aria-pressed');
                    reject.removeAttribute('aria-pressed');
                }
            }
            function show(manual = false) {
                openedWith = stored;
                reflectSelection(openedWith?.expires <= Date.now() ? null : allowed);
                fromFooter = manual;
                // A non-modal banner must not take focus from the page on arrival.
                dialog.open = true;
                customizeChoices(manual);
                open.setAttribute('aria-expanded', 'true');
                if (!warning.hidden) showWarning();
                else if (manual) (category ? dialog.querySelector('h2') : choices[0]).focus();
            }
            function close() {
                if (!dialog.open) return;
                const restore = fromFooter && dialog.contains(document.activeElement);
                dialog.open = false;
                open.setAttribute('aria-expanded', 'false');
                if (restore) open.focus({ preventScroll: true });
                fromFooter = false;
            }
            function showWarning() {
                warning.hidden = false;
                dialog.scrollTop = 0;
                warning.focus({ preventScroll: true });
            }
            function save(next) {
                if (withdrawn && warning.hidden) return;
                const current = record(unavailable);
                if (superseded(current)) return;
                if (current !== expired && current !== unavailable) {
                    // A renewal in another tab can keep the same categories. Honor both choices.
                    if (!sameChoice(openedWith, current)) {
                        next = next.filter((category) => current?.allowed?.includes(category));
                    } else if (warning.hidden && same(allowed, next)) {
                        close();
                        return;
                    }
                }
                try {
                    if (current === unavailable) throw new Error('Cannot verify the current choice');
                    const saved = choice(next, current);
                    localStorage.setItem(storageKey, JSON.stringify(saved));
                    setStored(saved);
                } catch {
                    // A failed read is not a deletion. Keep the last confirmed snapshot for retries.
                    if (current !== unavailable) {
                        setStored(current);
                        if (current?.allowed?.some((key) => !next.includes(key))) {
                            try {
                                localStorage.removeItem(storageKey);
                                setStored(null);
                            } catch {
                                // The previous grant may still be present.
                            }
                        }
                    }
                    // A queued refusal may become readable between the failed save and this retry.
                    const recovered = record(unavailable);
                    if (superseded(recovered)) return;
                    if (recovered !== unavailable) {
                        if (!sameChoice(stored, recovered)) {
                            next = next.filter((category) => recovered?.allowed?.includes(category));
                        }
                        setStored(recovered);
                    }
                    rememberPending(next);
                    openedWith = stored;
                    apply(next, false);
                    reflectSelection(next);
                    showWarning();
                    // Unload page-only scripts, but never reload into a grant we failed to revoke.
                    if (withdrawn && !stored?.allowed?.some((category) => !next.includes(category))) {
                        reloadOnce();
                    }
                    return;
                }
                rememberPending(null);
                warning.hidden = true;
                close();
                if (withdrawn) reloadOnce();
                else apply(next);
            }

            syncDialog = () => {
                warning.hidden = true;
                if (allowed === null) show();
                else close();
            };
            open.hidden = false;
            placeOpener();
            window.addEventListener('resize', placeOpener);
            open.onclick = () => show(true);
            dialog.querySelector('[data-close]').onclick = close;
            document.addEventListener('keydown', (event) => {
                if (
                    event.key === 'Escape' &&
                    !event.defaultPrevented &&
                    (event.target === document.body || dialog.contains(event.target))
                )
                    close();
            });
            reject.onclick = () => save([]);
            accept.onclick = () => save(categories);
            if (customize) {
                customize.onclick = () => {
                    customizeChoices(true);
                    choices[0].focus();
                };
                back.onclick = () => {
                    customizeChoices(false);
                    customize.focus();
                };
                confirm.onclick = () => save(choices.filter((box) => box.checked).map((box) => box.value));
            }
            // Keep the last lines of the page and the footer reachable below the fixed banner.
            if (window.ResizeObserver) {
                new window.ResizeObserver(() => {
                    const height = dialog.open ? Math.ceil(window.innerHeight - dialog.getBoundingClientRect().top) : 0;
                    document.documentElement.style.setProperty('--cms-privacy-height', height + 'px');
                }).observe(dialog);
            }
            if (pending !== null) {
                show();
                showWarning();
            } else syncDialog();
        },
        { once: true },
    );
}
