{
    const { revision, scope, policy, days, identifiers, categories } = document.currentScript.dataset;
    const storageKey = 'cms89.privacy:' + (scope || '/');
    const unsavedKey = storageKey + ':unsaved';
    const limits = JSON.parse(identifiers || '{}');
    const purposes = Object.keys(limits);
    const lifetime = (list) => Math.min(Number(days) || 90, ...list.map((key) => limits[key] ?? Infinity)) * 86400000;
    const automatic = ['optout', 'silent'].includes(policy) ? { allowed: JSON.parse(categories || '[]') } : null;
    // Expiration can be renewed explicitly. A concurrent refusal must still win.
    const expired = { allowed: null };
    const declined = { allowed: [] };
    const unavailable = Symbol('storage unavailable');
    function readStored() {
        try {
            return localStorage.getItem(storageKey);
        } catch {
            return unavailable;
        }
    }
    function renew(raw) {
        // A changed or unreadable snapshot is not permission to renew from an old form.
        if (readStored() !== raw) return unavailable;
        try {
            localStorage.setItem(storageKey, JSON.stringify({ renew: true }));
        } catch {
            // Keep the renewal requirement in memory if the store is read-only.
        }
        return expired;
    }
    function record() {
        const raw = readStored();
        if (raw === unavailable) return unavailable;
        try {
            if (raw === null) {
                // Older loaders deleted expiring grants. Do not start automatic
                // categories the visitor declined just because that tab expired first.
                if (stored === expired || stored?.expires <= Date.now()) return renew(raw);
                return pending === null ? automatic : null;
            }
            const saved = JSON.parse(raw);
            if (saved?.declined) return declined;
            if (saved?.renew) return expired;
            const matches = saved?.revision === revision && Array.isArray(saved?.allowed);
            const identified = matches && purposes.some((key) => saved.allowed.includes(key));
            // Before the split, identifying grants always expired 90 days after issue.
            const issued = saved?.issued ?? (identified ? saved.expires - 90 * 86400000 : null);
            if (matches && issued != null) {
                saved.issued = issued;
                saved.expires = Math.min(saved.expires, issued + lifetime(saved.allowed));
            }
            if ((saved?.visitor || identified || saved?.expires !== undefined) && !(saved.expires > Date.now())) {
                return renew(raw);
            }
            // Legacy, non-identifying grants had no expiry. Start their first renewal period on upgrade.
            if (matches && saved.allowed.length && !saved.expires) {
                // A conflicting legacy grant is useful for detecting concurrent changes,
                // but renewing it would extend permissions the visitor just refused.
                if (pending !== null && !same(saved.allowed, pending)) return saved;
                saved.issued = Date.now();
                saved.expires = saved.issued + lifetime(saved.allowed);
                if (readStored() !== raw) return unavailable;
                localStorage.setItem(storageKey, JSON.stringify(saved));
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
        if (previous?.revision === revision && (!next.length || previous.expires) && same(previous.allowed, next))
            return previous;
        const saved = { revision, allowed: next };
        if (!next.length) return saved;
        // A retained identifier keeps its original age, even when other purposes change.
        const now = Date.now();
        const duration = lifetime(next);
        const retaining =
            previous?.issued + duration > now && purposes.some((key) => next.includes(key) && token(previous, key));
        saved.issued = retaining ? previous.issued : now;
        saved.expires = Math.min(previous?.expires ?? Infinity, saved.issued + duration);
        for (const key of purposes) {
            if (!next.includes(key)) continue;
            let id = retaining ? token(previous, key) : null;
            if (!id && window.crypto?.getRandomValues) {
                const bytes = window.crypto.getRandomValues(new Uint8Array(16));
                id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
            }
            // Only Analytics has a legacy unscoped ID. Other purposes always keep their name.
            if (purposes.length === 1 && key === 'analytics') saved.visitor = id;
            else (saved.ids ??= {})[key] = id;
        }
        return saved;
    }
    function same(a, b) {
        return (
            a === b || (a !== null && b !== null && a.length === b.length && a.every((choice) => b.includes(choice)))
        );
    }
    function sameChoice(a, b) {
        return (
            purposes.every((key) => token(a, key) === token(b, key)) &&
            a?.expires === b?.expires &&
            same(a?.allowed ?? null, b?.allowed ?? null)
        );
    }
    // A new document starts with the site's policy or a saved decision.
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
        if (pending === null) return saved;
        // A conflicting legacy record has no verified lifetime.
        return stored?.expires ? pending.filter((key) => saved.includes(key)) : [];
    }
    // Unknown storage can conceal an older grant. Only a verified absence is safe.
    setStored(record());
    let allowed = initialPermissions();
    let notified = stored;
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
        return stored ? stored.allowed?.every(permits) : !automatic;
    }
    function stop(force = false) {
        if (!withdrawn) {
            withdrawn = true;
            document.dispatchEvent(new Event('cms89:withdraw'));
        }
        if (!reloading && (force || canUnload())) {
            reloading = true;
            document.dispatchEvent(new Event('cms89:reload'));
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
    function newIdentifier(previous, current) {
        return purposes.some((key) => token(current, key) && token(current, key) !== token(previous, key));
    }
    function apply(next) {
        if (withdrawn) return stop();
        // A successful retry or another tab can supply the first saved ID
        // without changing the list of allowed categories.
        if (same(allowed, next) && !newIdentifier(notified, stored)) return;
        notified = stored;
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
        const latest = record();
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
        const changed =
            !same(previous?.allowed ?? null, current) ||
            (previous === automatic) !== (stored === automatic) ||
            newIdentifier(previous, stored);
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
        const current = record();
        if (superseded(current)) return;
        if (current !== expired && current !== unavailable) {
            if (!sameChoice(openedWith, current)) {
                next = next.filter((category) => current?.allowed?.includes(category));
            } else if (current !== automatic && pending === null && same(allowed, next)) {
                return;
            }
        }
        try {
            if (current === unavailable) throw new Error('Cannot verify the current choice');
            const saved = choice(next, current);
            if (saved !== current) localStorage.setItem(storageKey, JSON.stringify(saved));
            setStored(saved);
            rememberPending(null);
        } catch {
            if (current !== unavailable) {
                setStored(current);
                if (current?.allowed?.some((key) => !next.includes(key))) {
                    try {
                        // Never turn a refusal into a first visit on automatic sites.
                        localStorage.setItem(storageKey, JSON.stringify({ declined: true }));
                        setStored(declined);
                    } catch {
                        // The previous grant may still be present.
                    }
                }
            }
            if (stored === automatic) setStored(null);
            pending = next;
            // Another tab's refusal may become readable again before this retry.
            const recovered = record();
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
    function token(record, category) {
        if (!record?.allowed?.includes(category)) return null;
        return record.ids?.[category] ?? (category === 'analytics' ? record.visitor : null) ?? null;
    }
    // Older Analytics loaders call visitor() without a purpose.
    function visitor(category = 'analytics') {
        if (!purposes.includes(category) || !allows(category)) return null;
        return token(stored, category);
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
                // Automatic collection is not an explicit decision to store an identifier.
                let selected = allowed;
                if (automatic && openedWith === automatic) {
                    selected = category ? null : allowed?.filter((key) => !purposes.includes(key));
                } else if (openedWith?.expires <= Date.now()) {
                    selected = null;
                }
                reflectSelection(selected);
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
                if (policy !== 'silent' && (allowed === null || stored === automatic)) show();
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
                    const box = dialog.getBoundingClientRect();
                    const height = dialog.open
                        ? Math.ceil(root.dataset.position === 'top' ? box.bottom : window.innerHeight - box.top)
                        : 0;
                    document.documentElement.style.setProperty('--cms-privacy-height', height + 'px');
                }).observe(dialog);
            }
            syncDialog();
        },
        { once: true },
    );
}
