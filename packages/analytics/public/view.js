{
    const data = document.currentScript.dataset;
    const { mode, campaigns } = JSON.parse(data.options ?? '{}');
    const endpoint = data.view ?? document.querySelector('meta[name="cms89-view"]')?.content;
    let withdrawn = false;
    if (mode)
        document.addEventListener(
            'cms89:withdraw',
            () => {
                withdrawn = true;
            },
            { once: true },
        );
    function permitted() {
        return !withdrawn && (!mode || window.cms89Privacy?.allows('analytics'));
    }
    async function send(headers) {
        if (!permitted()) return;
        return fetch(endpoint, {
            method: 'POST',
            mode: 'same-origin',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            headers: { 'X-CMS89-View': '1', ...headers },
        }).catch(() => {});
    }

    function source() {
        if (!document.referrer) return 'Direct or unknown';
        try {
            const host = new URL(document.referrer).hostname;
            if (host === location.hostname) return 'Internal';
            const sources = {
                Google: ['google.com', 'google.fr', 'google.de', 'google.co.uk'],
                Bing: ['bing.com'],
                DuckDuckGo: ['duckduckgo.com'],
                LinkedIn: ['linkedin.com', 'lnkd.in'],
                Reddit: ['reddit.com'],
                Bluesky: ['bsky.app'],
                X: ['x.com', 't.co', 'twitter.com'],
                Facebook: ['facebook.com'],
                ChatGPT: ['chatgpt.com', 'chat.openai.com'],
                Claude: ['claude.ai'],
                Perplexity: ['perplexity.ai'],
            };
            for (const [label, domains] of Object.entries(sources)) {
                if (domains.some((domain) => host === domain || host.endsWith('.' + domain))) return label;
            }
            return 'Other referral';
        } catch {
            return 'Direct or unknown';
        }
    }

    function engagement(view) {
        const article = document.querySelector('[data-reading-article],.rich-document') ?? document.documentElement;
        let furthest = 0,
            active = 0,
            last = performance.now(),
            interaction = last;
        let internal = 0,
            external = 0,
            finished = false;
        const events = new AbortController();
        const options = { signal: events.signal, passive: true };
        document.addEventListener('cms89:withdraw', () => events.abort(), options);
        function sample() {
            const now = performance.now();
            active += Math.max(0, Math.min(now, interaction + 30000) - last);
            last = now;
            const rect = article.getBoundingClientRect();
            // Images can still be loading. Measure distance until the final layout is known.
            furthest = Math.max(furthest, Math.min(rect.height, innerHeight - rect.top));
            return rect.height;
        }
        function touch() {
            sample();
            interaction = last;
        }
        for (const name of ['scroll', 'pointerdown', 'keydown', 'pointermove']) {
            window.addEventListener(
                name,
                () => {
                    if (performance.now() - interaction >= 300) touch();
                },
                options,
            );
        }
        document.addEventListener(
            'click',
            (event) => {
                const link = event.target.closest?.('a[href]');
                if (!link || !['https:', 'http:'].includes(link.protocol)) return;
                if (link.origin === location.origin) internal++;
                else external++;
            },
            { ...options, capture: true },
        );
        async function finish() {
            if (finished) return;
            finished = true;
            const height = sample();
            const depth = height > 0 ? Math.min(4, Math.floor((4 * furthest) / height)) : 0;
            events.abort();
            const day = (await view)?.headers.get('X-CMS89-Day');
            if (!day) return;
            send({
                'X-CMS89-Day': day,
                'X-CMS89-Engagement': [
                    depth,
                    Math.min(3600, Math.round(active / 1000)),
                    Math.min(50, internal),
                    Math.min(50, external),
                ].join(','),
            });
        }
        document.addEventListener(
            'visibilitychange',
            () => {
                if (document.visibilityState === 'hidden') finish();
            },
            options,
        );
        window.addEventListener('pagehide', finish, options);
        sample();
    }

    function countView() {
        if (!permitted() || document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', countView);
        if (mode === 'enhanced') {
            const campaign = new URLSearchParams(location.search).get('utm_campaign')?.toLowerCase();
            const headers = { 'X-CMS89-Source': source() };
            if (campaign && campaigns.split(/\s*,\s*/).includes(campaign)) headers['X-CMS89-Campaign'] = campaign;
            engagement(send(headers));
        } else send(mode === 'consent' ? { 'X-CMS89-Consent': '1' } : {});
    }
    if (endpoint) {
        document.addEventListener('visibilitychange', countView);
        countView();
    }
}
