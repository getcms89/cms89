{
    const sorts = document.querySelectorAll('[data-rank]');
    if (sorts.length) {
        const body = document.querySelector('.analytics-ranking tbody');
        document.querySelector('[data-sort-label]').hidden = false;
        for (const button of sorts) {
            button.addEventListener('click', () => {
                const sort = button.dataset.rank;
                const score = (row) =>
                    sort === 'views'
                        ? Number(row.dataset.hits)
                        : Number(row.dataset.change) * (sort === 'gain' ? 1 : -1);
                body.append(...[...body.children].sort((a, b) => score(b) - score(a)));
                for (const control of sorts) control.setAttribute('aria-pressed', String(control === button));
            });
        }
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

    for (const plot of document.querySelectorAll('.analytics-scroll')) {
        const controls = plot.parentElement.querySelector('.analytics-pan');
        const earlier = controls.querySelector('[data-earlier]');
        const later = controls.querySelector('[data-later]');
        let atLatest = true;
        function update(resized) {
            if (!plot.clientWidth) return;
            const end = plot.scrollWidth - plot.clientWidth;
            if (resized && atLatest) plot.scrollLeft = end;
            atLatest = plot.scrollLeft >= end - 1;
            controls.hidden = end <= 0;
            plot.tabIndex = end > 0 ? 0 : -1;
            earlier.disabled = plot.scrollLeft <= 0;
            later.disabled = atLatest;
        }
        earlier.addEventListener('click', () => plot.scrollBy(-plot.clientWidth, 0));
        later.addEventListener('click', () => plot.scrollBy(plot.clientWidth, 0));
        plot.addEventListener('scroll', () => update(false));
        new ResizeObserver(() => update(true)).observe(plot);
    }

    const tabs = Array.from(document.querySelectorAll('[data-series]'));
    if (tabs.length) {
        const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
        let expanded = false;
        function select(tab) {
            const details = panels.find((panel) => !panel.hidden)?.querySelector('details');
            if (details) expanded = details.open;
            tabs.forEach((other, index) => {
                const selected = other === tab;
                other.setAttribute('aria-selected', String(selected));
                other.tabIndex = selected ? 0 : -1;
                panels[index].hidden = !selected;
                const table = panels[index].querySelector('details');
                if (selected && table) table.open = expanded;
            });
        }
        document.querySelector('[data-series-label]').hidden = false;
        document.querySelector('[data-chart-heading]').textContent = 'Daily traffic';
        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => select(tab));
            tab.addEventListener('keydown', (event) => {
                const next = {
                    ArrowLeft: (index + tabs.length - 1) % tabs.length,
                    ArrowRight: (index + 1) % tabs.length,
                    Home: 0,
                    End: tabs.length - 1,
                }[event.key];
                if (next === undefined) return;
                event.preventDefault();
                tabs[next].focus();
                select(tabs[next]);
            });
        });
    }
}
