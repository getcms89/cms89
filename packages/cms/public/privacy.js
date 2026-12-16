{
    const { revision, scope } = document.currentScript.dataset;
    const storageKey = 'cms89.privacy:' + (scope || '/');
    function read() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved?.revision === revision && Array.isArray(saved.allowed)) return saved.allowed;
        } catch {
            // Visitors can still make a choice for the current page.
        }
        return null;
    }
    function same(a, b) {
        return (
            a === b || (a !== null && b !== null && a.length === b.length && a.every((choice) => b.includes(choice)))
        );
    }
    let stored = read();
    let allowed = stored;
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
        const current = read();
        if (!same(stored, current)) {
            stored = current;
            apply(current);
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
    window.cms89Privacy = { allows, whenAllowed };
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
            function show() {
                for (const box of choices) box.checked = allowed?.includes(box.value) ?? false;
                dialog.showModal();
            }
            function save(next) {
                dialog.close();
                if (withdrawn) return;
                const current = read();
                if (!same(stored, current)) {
                    // A storage event is still queued. Honor either tab's refusal before starting any scripts.
                    next = next.filter((category) => current?.includes(category));
                } else if (same(allowed, next)) return;
                try {
                    localStorage.setItem(storageKey, JSON.stringify({ revision, allowed: next }));
                    stored = next;
                } catch {
                    try {
                        localStorage.removeItem(storageKey);
                    } catch {
                        /* Storage is inaccessible. */
                    }
                    stored = read();
                    root.querySelector('[role="alert"]').hidden = false;
                }
                // Never reload into an old grant that storage failed to remove.
                apply(next, stored === null || same(stored, next));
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
