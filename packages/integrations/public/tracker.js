if (document.currentScript.dataset.category === 'essential' || window.cms89Privacy?.allows('analytics')) {
    const { provider, value, site } = JSON.parse(document.currentScript.dataset.options);
    const load = (src) => {
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = src;
        document.head.append(tag);
    };

    if (provider === 'google') {
        window.dataLayer ??= [];
        window.gtag ??= function () {
            window.dataLayer.push(arguments);
        };
        window.gtag('js', new Date());
        window.gtag('config', value);
        load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(value));
    } else if (provider === 'matomo') {
        const base = value.replace(/\/?$/, '/');
        const queue = (window._paq ??= []);
        queue.push(['setTrackerUrl', base + 'matomo.php']);
        queue.push(['setSiteId', site]);
        queue.push(['trackPageView']);
        queue.push(['enableLinkTracking']);
        load(base + 'matomo.js');
    } else if (provider === 'plausible') {
        const plausible = (window.plausible ??= function (...args) {
            (plausible.q ??= []).push(args);
        });
        plausible.init ??= (options) => {
            plausible.o = options ?? {};
        };
        plausible.init();
        load(value);
    }
}
