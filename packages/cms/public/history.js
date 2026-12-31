// Reveal the selected save without moving the page away from the review.
const selected = document.querySelector('.history-version[aria-current]');
if (selected) {
    const list = selected.parentElement;
    list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
    list.scrollLeft = selected.offsetLeft - (list.clientWidth - selected.offsetWidth) / 2;
}
