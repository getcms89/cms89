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
    let withdrawn = false;
    function withdraw(reload) {
        if (withdrawn) return;
        withdrawn = true;
        document.dispatchEvent(new Event('cms89:withdraw'));
        if (reload) location.reload();
    }
    function reconcile() {
        if (!same(stored, read())) withdraw(true);
        return !withdrawn;
    }

    // Install before any placement. A delayed script can execute before a queued storage event.
    window.cms89Privacy = {
        allows(category) {
            return reconcile() && (allowed?.includes(category) ?? false);
        },
    };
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
                if (!reconcile() || same(allowed, next)) return;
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
                if (allowed?.length) {
                    // Unload previously authorized code, without restoring a grant we failed to remove.
                    withdraw(stored === null || same(stored, next));
                    return;
                }
                allowed = next;
                if (next.length) document.dispatchEvent(new CustomEvent('cms89:privacy', { detail: next }));
            }

            open.hidden = false;
            open.onclick = show;
            root.querySelector('[data-reject]').onclick = () => save([]);
            root.querySelector('[data-accept]').onclick = () => save(choices.map((box) => box.value));
            root.querySelector('[data-save]').onclick = () =>
                save(choices.filter((box) => box.checked).map((box) => box.value));
            if (allowed === null) show();
        },
        { once: true },
    );
}
