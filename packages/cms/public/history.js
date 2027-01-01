// Reveal the selected save without moving the page away from the review.
const selected = document.querySelector('.history-version[aria-current]');
if (selected) {
    const list = selected.parentElement;
    const reveal = () => {
        list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
        list.scrollLeft = selected.offsetLeft - (list.clientWidth - selected.offsetWidth) / 2;
    };
    reveal();
    let width = list.clientWidth;
    let height = list.clientHeight;
    let followSelection = true;
    list.addEventListener('scroll', () => {
        // Ignore scroll position changes made by the browser during a resize.
        if (width !== list.clientWidth || height !== list.clientHeight) return;
        const card = selected.getBoundingClientRect();
        const bounds = list.getBoundingClientRect();
        followSelection =
            card.right > bounds.left &&
            card.left < bounds.right &&
            card.bottom > bounds.top &&
            card.top < bounds.bottom;
    });
    new ResizeObserver(() => {
        if (width === list.clientWidth && height === list.clientHeight) return;
        width = list.clientWidth;
        height = list.clientHeight;
        if (followSelection) reveal();
    }).observe(list);
}

// Native modal dialogs keep the rest of the editor inert and return focus on dismissal.
for (const panel of document.querySelectorAll('dialog.history-panel')) {
    const trigger = document.querySelector('[aria-controls="' + panel.id + '"]');
    const revealChoice = () =>
        panel.querySelector('input[type="radio"]:checked')?.closest('label')?.scrollIntoView({ block: 'nearest' });
    panel.addEventListener('change', revealChoice);
    trigger?.addEventListener('click', () => {
        panel.querySelector('form').reset();
        panel.showModal();
        panel.scrollTop = 0;
        revealChoice();
    });
    for (const close of panel.querySelectorAll('[data-history-close]')) {
        close.addEventListener('click', () => panel.close());
    }
    panel.addEventListener('click', (event) => {
        if (event.target !== panel) return;
        const { left, right, top, bottom } = panel.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
            panel.close();
    });
}

// Back can restore a submitted dialog, including permission to discard assignments.
window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    for (const panel of document.querySelectorAll('.history-panel')) {
        panel.close?.();
        panel.querySelector('form')?.reset();
    }
    const consent = document.querySelector('.history-restore input[name="restore_revision[skipUnavailable]"]');
    if (consent) consent.checked = false;
});

// Browsers can consider a link visible even when the sticky toolbar covers it.
const toolbar = document.querySelector('.history-toolbar');
toolbar?.closest('.history-detail').addEventListener('focusin', (event) => {
    const target = event.target;
    if (toolbar.contains(target) || target.closest('dialog') || getComputedStyle(toolbar).position !== 'sticky') return;
    const top = target.getBoundingClientRect().top;
    const bottom = toolbar.getBoundingClientRect().bottom;
    if (top < bottom) window.scrollBy(0, top - bottom - 8);
});
