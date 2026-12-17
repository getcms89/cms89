{
    const { revision, scope, visitors } = document.currentScript.dataset;
    const storageKey = 'cms89.privacy:' + (scope || '/');
    const unsavedKey = storageKey + ':unsaved';
    const advanced = visitors === 'true';
    // Expiration can be renewed explicitly. A concurrent refusal must still win.
    const expired = { allowed: null };
    const declined = { allowed: [] };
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
            if (saved?.renew) return expired;
            if (saved?.declined) return declined;
            // An expired ID can outlive the Advanced manifest that created it.
            const matches = saved?.revision === revision && Array.isArray(saved?.allowed);
            const grant = matches && advanced && saved.allowed.includes('analytics');
            if ((saved?.visitor || grant || saved?.expires !== undefined) && !(saved.expires > Date.now())) {
                if (localStorage.getItem(storageKey) !== raw) return null;
                try {
                    // Never let an upgraded tab interpret expiry as a first visit.
                    localStorage.setItem(storageKey, JSON.stringify({ renew: true }));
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
    // The persistent record is the only source of permission on a new document.
    // The tab record can only narrow it. Keep the last observed tab value separate
    // because a failed sessionStorage write must not erase the in-memory decision.
    function readTab(fallback) {
        try {
            const raw = window.sessionStorage.getItem(unsavedKey);
            if (raw === null) return null;
            const saved = JSON.parse(raw);
            return saved?.revision === revision && Array.isArray(saved.allowed) ? saved.allowed : [];
        } catch {
            return fallback;
        }
    }
    let tab = readTab(null);
    let pending = tab;
    function rememberPending(next) {
        pending = next;
        try {
            if (next === null) window.sessionStorage.removeItem(unsavedKey);
            else window.sessionStorage.setItem(unsavedKey, JSON.stringify({ revision, allowed: next }));
            tab = next;
        } catch {
            // If neither store can commit a restriction, keep the warning and allow a retry.
        }
    }

    let stored;
    let expiryTimer;
    function setStored(next) {
        stored = next;
        clearTimeout(expiryTimer);
        if (stored?.expires) {
            // A long grant may require several timers. Each wake-up validates the current record.
            const delay = Math.min(2_147_483_647, Math.max(0, stored.expires - Date.now()));
            expiryTimer = setTimeout(() => reconcile(), delay);
        }
    }
    function initialPermissions() {
        const saved = stored?.allowed ?? null;
        return pending === null ? saved : pending.filter((key) => saved?.includes(key));
    }
    // Unknown storage can conceal an older grant. Only a verified absence is safe.
    setStored(record(unavailable));
    let allowed = initialPermissions();
    const active = new Set();
    let withdrawn = false;
    let reloading = false;
    let syncDialog;

    // Unloading the document is the only way to stop arbitrary third-party code.
    // A verified tab restriction also protects the next load from a stale grant.
    function canUnload() {
        if (pending === null || stored === expired || stored?.expires <= Date.now()) return true;
        const permits = (key) => pending.includes(key);
        if (readTab(null)?.every(permits)) return true;
        if (stored === unavailable) return false;
        return !stored || stored.allowed?.every(permits);
    }
    function stop(force = false) {
        if (!withdrawn) {
            withdrawn = true;
            document.dispatchEvent(new Event('cms89:withdraw'));
        }
        if (!reloading && (force || canUnload())) {
            reloading = true;
            location.reload();
        }
    }
    function superseded(latest) {
        if (reloading) return true;
        if (!latest?.foreign || latest.foreign === stored?.foreign) return false;
        if (latest.refused) rememberPending(null);
        stop(true);
        return true;
    }
    function apply(next) {
        if (withdrawn) return stop();
        if (same(allowed, next)) return;
        allowed = next;
        for (const category of active) {
            if (!next?.includes(category)) return stop();
        }
        if (next?.length) document.dispatchEvent(new CustomEvent('cms89:privacy', { detail: next }));
    }

    // Reads by delayed loaders, history restores, timers and other tabs all use
    // the same transition. Never trust a cached document's copy of this tab.
    function reconcile(remote = false) {
        if (reloading) return false;
        const session = readTab(tab);
        const tabChanged = !same(session, tab);
        if (tabChanged) pending = tab = session;
        const latest = record(unavailable);
        if (superseded(latest)) return false;
        if (latest === unavailable) {
            // Keep the last confirmed record for conflict detection and expiry only.
            if (tabChanged || remote || stored?.allowed?.length) apply(null);
            if (tabChanged && !withdrawn) syncDialog?.();
            return !withdrawn;
        }

        const previous = stored;
        setStored(latest);
        const current = stored?.allowed ?? null;
        const changed = !same(previous?.allowed ?? null, current);
        if (pending === null || tabChanged) {
            if (tabChanged || changed || (allowed === null && current !== null)) {
                apply(initialPermissions());
                if (!withdrawn) syncDialog?.();
            }
        } else if (remote || changed || withdrawn) {
            // A confirmed save can complete a pending decision. Otherwise a remote
            // update may remove page-only permissions but can never widen them.
            if (same(current, pending) || (withdrawn && current?.every((key) => pending.includes(key)))) {
                rememberPending(null);
                apply(current);
                if (!withdrawn) syncDialog?.();
            } else {
                apply(allowed?.filter((key) => current?.includes(key)) ?? null);
            }
        }
        return !withdrawn;
    }

    function decide(next, openedWith) {
        const current = record(unavailable);
        if (superseded(current)) return;
        if (current !== expired && current !== unavailable) {
            if (!sameChoice(openedWith, current)) {
                next = next.filter((category) => current?.allowed?.includes(category));
            } else if (pending === null && same(allowed, next)) {
                return;
            }
        }
        try {
            if (current === unavailable) throw new Error('Cannot verify the current choice');
            const saved = choice(next, current);
            localStorage.setItem(storageKey, JSON.stringify(saved));
            setStored(saved);
            rememberPending(null);
        } catch {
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
            pending = next;
            // Another tab's refusal may become readable again before this retry.
            const recovered = record(unavailable);
            if (superseded(recovered)) return;
            if (recovered !== unavailable) {
                if (!sameChoice(stored, recovered)) {
                    next = next.filter((category) => recovered?.allowed?.includes(category));
                }
                setStored(recovered);
            }
            rememberPending(next);
        }
        apply(next);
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
                const running = warning.querySelector('[data-running]');
                if (running) running.hidden = !withdrawn || reloading;
                warning.hidden = false;
                dialog.scrollTop = 0;
                warning.focus({ preventScroll: true });
            }
            function save(next) {
                if (reloading || (withdrawn && pending === null)) return;
                decide(next, openedWith);
                if (pending !== null) {
                    openedWith = stored;
                    reflectSelection(pending);
                    showWarning();
                } else {
                    warning.hidden = true;
                    close();
                }
            }

            syncDialog = () => {
                if (pending !== null) {
                    show();
                    showWarning();
                    return;
                }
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
            syncDialog();
        },
        { once: true },
    );
}
