// Native details handles activation and announces the expanded state.
export function enhanceAccountMenu(menu) {
    const document = menu.ownerDocument;
    const window = document.defaultView;
    const header = menu.closest('header');
    const trigger = menu.querySelector('summary');
    const panel = menu.querySelector('.site-account-panel');
    const fit = () => {
        if (!menu.open) return;
        panel.style.right = '';
        const bounds = panel.getBoundingClientRect();
        // A theme may place another control between the trigger and the edge.
        if (bounds.left < 12) panel.style.right = bounds.left - 12 + 'px';
        else if (bounds.right > window.innerWidth - 12)
            panel.style.right = bounds.right - window.innerWidth + 12 + 'px';
    };
    const dismiss = (event) => {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
    };
    menu.addEventListener('toggle', () => {
        if (!menu.open) return;
        // A theme can render the same slot again inside its mobile navigation.
        for (const other of header?.querySelectorAll('details[open]') ?? []) {
            if (!other.contains(menu) && !menu.contains(other)) other.open = false;
        }
        fit();
    });
    if (header && menu.parentElement.closest('details')) {
        const sync = () => {
            menu.hidden = [...header.querySelectorAll('details.site-account-menu')].some(
                (other) => !other.parentElement.closest('details') && other.getClientRects().length > 0,
            );
        };
        sync();
        window.addEventListener('resize', sync);
    }
    menu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || event.isComposing || !menu.open) return;
        event.preventDefault();
        event.stopPropagation();
        menu.open = false;
        trigger.focus();
    });
    document.addEventListener('click', dismiss);
    document.addEventListener('focusin', dismiss);
    window.addEventListener('resize', fit);
}

if (typeof document !== 'undefined') {
    for (const menu of document.querySelectorAll('details.site-account-menu')) enhanceAccountMenu(menu);
}
