{
    const sort = document.querySelector('[data-rank]');
    if (sort) {
        const body = document.querySelector('.analytics-ranking tbody');
        document.querySelector('[data-sort-label]').hidden = false;
        sort.addEventListener('change', () => {
            const score = (row) =>
                sort.value === 'views'
                    ? Number(row.dataset.hits)
                    : Number(row.dataset.change) * (sort.value === 'gain' ? 1 : -1);
            body.append(...[...body.rows].sort((a, b) => score(b) - score(a)));
        });
    }
    document.querySelector('[data-insights]')?.addEventListener('submit', (event) => {
        const button = event.target.querySelector('button');
        button.disabled = true;
        button.textContent = 'Reviewing report…';
    });
    const dates = document.querySelector('.analytics-filters form');
    if (dates) {
        const { from, to } = dates.elements;
        function validate() {
            const days = (to.valueAsNumber - from.valueAsNumber) / 86400000;
            to.setCustomValidity(days < 0 || days > 365 ? 'Choose a range of 1 to 366 days.' : '');
        }
        dates.addEventListener('input', validate);
    }
}
