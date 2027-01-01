// Reveal the selected save without moving the page away from the review.
const selected = document.querySelector('.history-version[aria-current]');
if (selected) {
    const list = selected.parentElement;
    list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
    list.scrollLeft = selected.offsetLeft - (list.clientWidth - selected.offsetWidth) / 2;
}

// Native modal dialogs keep the rest of the editor inert and return focus on dismissal.
for (const panel of document.querySelectorAll('dialog.history-panel')) {
    const trigger = document.querySelector('[aria-controls="' + panel.id + '"]');
    trigger?.addEventListener('click', () => {
        panel.querySelector('form').reset();
        panel.showModal();
        panel.scrollTop = 0;
        panel.querySelector('input:checked')?.scrollIntoView({ block: 'nearest' });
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

// Browsers can consider a link visible even when the sticky toolbar covers it.
const toolbar = document.querySelector('.history-toolbar');
toolbar?.closest('.history-detail').addEventListener('focusin', (event) => {
    const target = event.target;
    if (toolbar.contains(target) || target.closest('dialog') || getComputedStyle(toolbar).position !== 'sticky') return;
    const top = target.getBoundingClientRect().top;
    const bottom = toolbar.getBoundingClientRect().bottom;
    if (top < bottom) window.scrollBy(0, top - bottom - 8);
});
