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
    const recent = document.querySelector('[data-recent]');
    if (recent) {
        let latest = 0;
        async function refresh() {
            if (document.visibilityState !== 'visible') return;
            const request = ++latest;
            try {
                const response = await fetch(recent.dataset.recent, {
                    mode: 'same-origin',
                    cache: 'no-store',
                    redirect: 'error',
                });
                if (!response.ok) throw new Error();
                const data = await response.json();
                if (request === latest) recent.textContent = data.visitors.toLocaleString();
            } catch {
                if (request === latest) recent.textContent = '—';
            }
        }
        window.setInterval(refresh, 60000);
        document.addEventListener('visibilitychange', refresh);
    }

    const series = document.querySelector('[data-series]');
    if (series) {
        const chart = document.querySelector('[data-days]');
        const days = JSON.parse(chart.dataset.days);
        const views = {};
        for (const { dataset } of chart.children) {
            views[dataset.day] = Number(dataset.count);
            views[dataset.prior] = Number(dataset.before);
        }
        const value = (day) => {
            if (series.value === 'views') return views[day];
            return days[day]?.[series.value] ?? null;
        };
        const format = (count) => (count === null ? '—' : count.toLocaleString());
        function draw() {
            const label = series.selectedOptions[0].textContent;
            const measured = Array.from(chart.children, (bar) => value(bar.dataset.day)).filter(
                (count) => count !== null,
            );
            const peak = measured.length ? Math.max(...measured) : null;
            const scale = Math.max(1, ...Object.keys(views).map((day) => value(day) ?? 0));
            document.querySelector('[data-chart-heading]').textContent = 'Daily ' + label.toLowerCase();
            document.querySelector('[data-peak]').textContent = 'Peak · ' + format(peak);
            for (const bar of chart.children) {
                const { day, prior } = bar.dataset;
                const current = value(day),
                    previous = value(prior);
                bar.style.setProperty('--height', ((current ?? 0) * 100) / scale + '%');
                bar.style.setProperty('--prior', ((previous ?? 0) * 100) / scale + '%');
                bar.firstElementChild.replaceChildren(
                    day + ' · ' + format(current) + ' ' + label.toLowerCase(),
                    document.createElement('br'),
                    prior + ' · ' + format(previous) + ' previously',
                );
            }
            for (const heading of document.querySelectorAll('#traffic [data-metric]')) heading.textContent = label;
            for (const cell of document.querySelectorAll('#traffic [data-date]'))
                cell.textContent = format(value(cell.dataset.date));
        }
        document.querySelector('[data-series-label]').hidden = false;
        series.addEventListener('change', draw);
        draw();
    }
}
