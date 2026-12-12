// Tables remain ordinary scroll regions if scripting or measurement is unavailable.
for (const region of document.querySelectorAll('[data-table-tools]')) {
    const table = region.querySelector('table');
    const first = table?.rows[0]?.cells[0];
    if (!first) continue;

    const pin = table.dataset.pinFirstColumn;
    const simple = !table.querySelector('tr > :first-child[colspan]:not([colspan="1"]), [rowspan]:not([rowspan="1"])');
    const shouldPin = simple && (pin === 'true' || (pin !== 'false' && first.tagName === 'TH'));
    const tools = document.createElement('div');
    tools.className = 'table-tools';
    const label = document.createElement('span');
    label.textContent = region.dataset.tableTools;
    function arrow(text, name, direction) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.setAttribute('aria-label', name);
        button.addEventListener('click', () => {
            const fixed = region.classList.contains('has-pinned-column') ? first.offsetWidth : 0;
            const step = Math.max(1, region.clientWidth - fixed - 20);
            region.scrollBy({
                left: direction * step,
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            });
        });
        return button;
    }
    const previous = arrow('←', region.dataset.previous, -1);
    const next = arrow('→', region.dataset.next, 1);
    tools.append(label, previous, next);
    region.before(tools);
    function update() {
        previous.disabled = region.scrollLeft < 1;
        next.disabled = region.scrollLeft + region.clientWidth >= region.scrollWidth - 1;
    }
    function measure() {
        const overflow = region.scrollWidth > region.clientWidth + 1;
        tools.hidden = !overflow;
        region.classList.toggle(
            'has-pinned-column',
            overflow && shouldPin && first.offsetWidth < region.clientWidth / 2,
        );
        update();
    }
    region.addEventListener('scroll', update, { passive: true });
    if (typeof ResizeObserver === 'function') {
        const observer = new ResizeObserver(measure);
        observer.observe(region);
        observer.observe(table);
    } else {
        window.addEventListener('resize', measure);
    }
    measure();
}

const article = document.querySelector('[data-reading-article]');
if (article) {
    const progress = document.createElement('progress');
    progress.className = 'reading-progress';
    progress.setAttribute('aria-label', article.dataset.readingArticle);
    document.body.append(progress);
    function updateProgress() {
        const { top, height } = article.getBoundingClientRect();
        const distance = height - window.innerHeight;
        progress.hidden = distance < window.innerHeight || top > 0 || top + height <= 0;
        progress.value = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 0;
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    if (typeof ResizeObserver === 'function') new ResizeObserver(updateProgress).observe(article);
    updateProgress();
}
