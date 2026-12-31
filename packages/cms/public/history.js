// Reveal the selected save without moving the page away from the review.
const selected = document.querySelector('.history-version[aria-current]');
if (selected) {
    const list = selected.parentElement;
    list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
    list.scrollLeft = selected.offsetLeft - (list.clientWidth - selected.offsetWidth) / 2;
}

// Each restore attempt needs fresh confirmation, including after Escape or light dismissal.
const restorePanel = document.querySelector('#restore-preview[popover]');
restorePanel?.addEventListener('beforetoggle', (event) => {
    if (event.newState === 'closed') {
        restorePanel.querySelector('form').reset();
        restorePanel.scrollTop = 0;
    }
});
