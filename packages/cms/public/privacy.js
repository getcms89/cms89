{
    const { revision, scope, visitors } = document.currentScript.dataset;
    const storageKey = 'cms89.privacy:' + (scope || '/');
    const advanced = visitors === 'true';
    // Expiration can be renewed explicitly. A concurrent refusal must still win.
    const expired = { allowed: null };
    function record() {
        try {
            const raw = localStorage.getItem(storageKey);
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
    let stored = record();
    let allowed = stored?.allowed ?? null;
    const active = new Set();
    let withdrawn = false;
    let syncDialog;
    function apply(next, reload = true) {
        if (withdrawn || same(allowed, next)) return;
        for (const category of active) {
            if (!next?.includes(category)) {
                withdrawn = true;
                document.dispatchEvent(new Event('cms89:withdraw'));
                if (reload) location.reload();
                return;
            }
        }
        allowed = next;
        syncDialog?.();
        if (next?.length) document.dispatchEvent(new CustomEvent('cms89:privacy', { detail: next }));
    }
    function reconcile() {
        const previous = stored?.allowed ?? null;
        stored = record();
        const current = stored?.allowed ?? null;
        if (!same(previous, current)) apply(current);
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
        if (event.key === storageKey || event.key === null) reconcile();
    });
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) reconcile();
    });

    document.addEventListener(
        'DOMContentLoaded',
        () => {
            if (!reconcile()) return;
            const root = document.querySelector('.cms-privacy[data-privacy]');
            const dialog = root.querySelector('dialog');
            const choices = [...dialog.querySelectorAll('input')];
            const open = root.querySelector('[data-open]');
            let openedWith;
            function show() {
                openedWith = stored;
                const selected = openedWith?.expires <= Date.now() ? null : allowed;
                for (const box of choices) box.checked = selected?.includes(box.value) ?? false;
                dialog.showModal();
            }
            function save(next) {
                dialog.close();
                if (withdrawn) return;
                const current = record();
                if (current !== expired) {
                    // A renewal in another tab can keep the same categories. Honor both choices.
                    if (
                        openedWith?.visitor !== current?.visitor ||
                        openedWith?.expires !== current?.expires ||
                        !same(openedWith?.allowed ?? null, current?.allowed ?? null)
                    ) {
                        next = next.filter((category) => current?.allowed.includes(category));
                    } else if (same(allowed, next)) return;
                }
                try {
                    const saved = choice(next, current);
                    localStorage.setItem(storageKey, JSON.stringify(saved));
                    stored = saved;
                } catch {
                    try {
                        localStorage.removeItem(storageKey);
                    } catch {
                        /* Storage is inaccessible. */
                    }
                    stored = record();
                    root.querySelector('[role="alert"]').hidden = false;
                }
                // Never reload into an old grant that storage failed to remove.
                apply(next, !stored?.allowed || same(stored.allowed, next));
            }

            syncDialog = () => {
                if (allowed === null) show();
                else if (dialog.open) dialog.close();
            };
            open.hidden = false;
            open.onclick = show;
            root.querySelector('[data-reject]').onclick = () => save([]);
            root.querySelector('[data-accept]').onclick = () => save(choices.map((box) => box.value));
            root.querySelector('[data-save]').onclick = () =>
                save(choices.filter((box) => box.checked).map((box) => box.value));
            syncDialog();
        },
        { once: true },
    );
}
