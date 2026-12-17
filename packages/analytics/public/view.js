{
    const data = document.currentScript.dataset;
    const { mode, campaigns = '', referrers = '' } = JSON.parse(data.options ?? '{}');
    const hybrid = mode === 'hybrid';
    const advanced = mode === 'advanced' || hybrid;
    const counter = document.getElementById?.('cms89-counter');
    const endpoint = data.view ?? document.querySelector('meta[name="cms89-view"]')?.content;
    let withdrawn = false;
    let started = false;
    let browser;
    let eventKey;
    if (counter)
        document.addEventListener(
            'cms89:count-stop',
            () => {
                withdrawn = true;
            },
            { once: true },
        );
    if (mode)
        document.addEventListener(
            'cms89:withdraw',
            () => {
                withdrawn = true;
            },
            { once: true },
        );
    function permitted() {
        if (withdrawn || (mode && !window.cms89Privacy?.allows('analytics'))) return false;
        if (counter && !counter.cms89Allowed?.()) return false;
        if (!hybrid) return true;
        // An automatic policy may load the script. Only an explicit saved grant issues an ID.
        if (!counter?.dataset.countedDay) return false;
        const current = window.cms89Privacy.visitor?.('analytics');
        return /^[a-f0-9]{32}$/.test(current) && (!browser || current === browser);
    }
    async function send(headers) {
        if (!permitted()) return;
        if (hybrid) {
            // Generated only after an explicit grant. The reading sample
            // reuses this document's key and does not send the browser ID.
            if (!eventKey) {
                if (!window.crypto?.getRandomValues) return;
                const bytes = window.crypto.getRandomValues(new Uint8Array(16));
                eventKey = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
                counter.cms89DetailsSent = true;
            }
            headers['X-CMS89-Event'] = eventKey;
        }
        return fetch(endpoint, {
            method: 'POST',
            mode: 'same-origin',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            headers: { 'X-CMS89-View': '1', ...(advanced ? { 'X-CMS89-Advanced': '1' } : {}), ...headers },
        }).catch(() => {});
    }

    function source(headers) {
        if (!document.referrer) return 'Direct or unknown';
        try {
            const host = new URL(document.referrer).hostname;
            if (host === location.hostname) return 'Internal';
            const referral = referrers
                .split(/\s*,\s*/)
                .find((domain) => domain && (host === domain || host.endsWith('.' + domain)));
            if (referral) headers['X-CMS89-Referral'] = referral;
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
        if (counter) document.addEventListener('cms89:count-stop', () => events.abort(), options);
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
            const minutes = article.dataset?.readingMinutes;
            send({
                ...(/^[1-9]\d{0,2}$/.test(minutes) ? { 'X-CMS89-Minutes': minutes } : {}),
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
        if (document.visibilityState !== 'visible' || !permitted() || started) return;
        started = true;
        document.removeEventListener('visibilitychange', countView);
        document.removeEventListener('cms89:privacy', countView);
        document.removeEventListener('cms89:counted', countView);
        document.removeEventListener('cms89:counter-ready', countView);
        if (mode === 'enhanced' || advanced) {
            const campaign = new URLSearchParams(location.search).get('utm_campaign')?.toLowerCase();
            const headers = {};
            if (hybrid) headers['X-CMS89-Day'] = counter.dataset.countedDay;
            headers['X-CMS89-Source'] = source(headers);
            browser = advanced && window.cms89Privacy.visitor?.('analytics');
            if (/^[a-f0-9]{32}$/.test(browser)) headers['X-CMS89-Visitor'] = browser;
            if (campaign && campaigns.split(/\s*,\s*/).includes(campaign)) headers['X-CMS89-Campaign'] = campaign;
            engagement(send(headers));
        } else send(mode === 'consent' ? { 'X-CMS89-Consent': '1' } : {});
    }
    if (endpoint) {
        if (counter) document.addEventListener('cms89:counter-ready', countView);
        if (hybrid) {
            document.addEventListener('cms89:counted', countView);
            document.addEventListener('cms89:privacy', countView);
        }
        document.addEventListener('visibilitychange', countView);
        countView();
    }
}
