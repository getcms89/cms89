const selector = '[data-feed-navigation]';
let pending;
let renderedUrl = location.href;

function region() {
    return document.querySelector(selector);
}

async function navigate(url, { push, focus = null }) {
    const current = region();
    pending?.abort();
    pending = new AbortController();
    const { signal } = pending;
    current.setAttribute('aria-busy', 'true');
    try {
        const response = await fetch(url, { signal });
        if (!response.ok || response.redirected) throw new Error('Feed is unavailable');
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        const next = html.querySelector(selector);
        if (!next) throw new Error('Feed is unavailable');
        if (push) history.pushState({ cmsFeed: true }, '', url);
        document.title = html.title;
        current.replaceWith(next);
        renderedUrl = url;
        if (focus === 'tab') {
            next.querySelector('[data-feed-tabs] [aria-current]')?.focus({ preventScroll: true });
        } else if (focus === 'pagination') {
            (next.querySelector('.blog-card :is(h2,h3) a') || next).focus();
        }
    } catch {
        if (!signal.aborted) window.location.assign(url);
    } finally {
        if (pending?.signal === signal) {
            pending = null;
            current.removeAttribute('aria-busy');
        }
    }
}

document.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest(selector + ' a');
    if (
        !link ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target
    )
        return;
    if (link.origin !== location.origin || link.pathname !== location.pathname) return;
    const pagination = link.closest('[data-feed-pagination]');
    const tabs = link.closest(selector).querySelectorAll('[data-feed-tabs] a');
    if (!pagination && !Array.from(tabs).some((tab) => tab.href === link.href)) return;
    event.preventDefault();
    const push = link.href !== location.href;
    if (!push && link.href === renderedUrl) {
        pending?.abort();
        return;
    }
    navigate(link.href, { push, focus: pagination ? 'pagination' : 'tab' });
});

window.addEventListener('popstate', () => {
    if (region()) navigate(location.href, { push: false });
});
