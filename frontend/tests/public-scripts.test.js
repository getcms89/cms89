import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { Window } from 'happy-dom';

const script = (path) => readFileSync(new URL('../../packages/' + path, import.meta.url), 'utf8');

const storageKey = 'cms89.privacy:/';
function blockSessionWrites(window) {
    const storage = window.sessionStorage;
    Object.defineProperty(window, 'sessionStorage', {
        value: {
            getItem: storage.getItem.bind(storage),
            removeItem: storage.removeItem.bind(storage),
            setItem() {
                throw new Error('Session quota reached');
            },
        },
    });
}
function page(
    saved = null,
    {
        scope = '',
        defer = false,
        blocked = false,
        readOnly = false,
        advanced = false,
        single = false,
        now = Date.now,
        policy = 'optin',
        days = 90,
        identifiers,
        unsaved = null,
        beforePlacement,
    } = {},
) {
    const window = new Window({
        url: 'https://cms.test/about',
        settings: { disableJavaScriptFileLoading: true, disableJavaScriptEvaluation: true },
    });
    const { document, localStorage } = window;
    document.body.innerHTML = `
        <main><a href="/blog">Blog</a></main>
        <footer><a class="rss-link">RSS</a><a href="/login">Sign in</a></footer>
        <div class="cms-privacy" data-privacy="v1">
            <button data-open hidden></button>
            <dialog ${single ? 'data-category="analytics"' : ''}>
                <h2 tabindex="-1">Your privacy</h2>
                <p role="alert" tabindex="-1" hidden><span data-running hidden></span></p>
                <button data-close></button>
                <button data-reject></button><button data-accept></button>
                ${
                    single
                        ? ''
                        : `
                    <p data-summary></p>
                    <button data-customize></button>
                    <div data-options hidden>
                        <input type="checkbox" value="analytics">
                        <input type="checkbox" value="functional">
                    </div>
                    <button data-back hidden></button><button data-save hidden></button>
                `
                }
            </dialog>
        </div>`;
    let reloads = 0;
    // Keep consent deadlines on the same clock as Date.now(), including 90-day grants.
    let timer;
    const context = {
        Date: { now },
        setTimeout(run, delay) {
            timer = { run, delay };
            return timer;
        },
        clearTimeout(id) {
            if (id === timer) timer = null;
        },
        window,
        document,
        localStorage: blocked
            ? null
            : readOnly
              ? {
                    getItem: localStorage.getItem.bind(localStorage),
                    setItem() {
                        throw new Error('Storage quota reached');
                    },
                }
              : localStorage,
        location: { reload: () => reloads++ },
        Event: window.Event,
        CustomEvent: window.CustomEvent,
    };
    if (saved) localStorage.setItem(storageKey, JSON.stringify(saved));
    if (unsaved !== null) window.sessionStorage.setItem(storageKey + ':unsaved', unsaved);
    const loader = document.createElement('script');
    loader.dataset.revision = 'v1';
    loader.dataset.scope = scope;
    loader.dataset.identifiers = JSON.stringify(identifiers ?? (advanced ? { analytics: 90 } : {}));
    loader.dataset.days = String(days);
    loader.dataset.policy = policy;
    loader.dataset.categories = JSON.stringify(single ? ['analytics'] : ['analytics', 'functional']);
    loader.dataset.scripts = JSON.stringify([
        { category: 'essential', javascript: 'window.always=true' },
        { category: 'analytics', src: '/bundles/test/load.js', options: { provider: 'google' } },
        { category: 'functional', javascript: 'window.optional=true' },
    ]);
    document.head.append(loader);
    Object.defineProperty(document, 'currentScript', { value: loader, configurable: true });
    runInNewContext(script('consent/public/privacy.js'), context);
    const placement = () => runInNewContext(script('cms/public/public-scripts.js'), context);
    beforePlacement?.(context);
    placement();
    const ready = () => document.dispatchEvent(new window.Event('DOMContentLoaded'));
    if (!defer) ready();
    return { window, document, localStorage, context, ready, placement, reloads: () => reloads, timer: () => timer };
}

test('only explicit automatic policies start optional tools without a choice and never invent a visitor ID', () => {
    for (const policy of ['optin', 'unknown', 'optout', 'silent']) {
        const { document, window, localStorage, reloads } = page(null, { policy, advanced: true, single: true });
        const automatic = policy === 'optout' || policy === 'silent';
        assert.equal(document.querySelectorAll('script[src]').length, automatic ? 1 : 0);
        assert.equal(window.cms89Privacy.visitor('analytics'), null);
        assert.equal(localStorage.getItem(storageKey), null);
        assert.equal(document.querySelector('dialog').open, policy !== 'silent');
        if (policy === 'silent') document.querySelector('[data-open]').click();
        assert.equal(document.querySelector('[data-accept]').hasAttribute('aria-pressed'), false);
        document.querySelector('[data-reject]').click();
        assert.equal(reloads(), automatic ? 1 : 0);
        const saved = JSON.parse(localStorage.getItem(storageKey));
        assert.deepEqual(saved.allowed, []);
        window.close();
        for (const nextPolicy of ['optout', 'silent', 'optin']) {
            const next = page(saved, { policy: nextPolicy, advanced: true, single: true });
            assert.equal(next.document.querySelector('script[src]'), null);
            assert.equal(next.document.querySelector('dialog').open, false);
            next.window.close();
        }
    }
});

test('an automatic policy can be accepted explicitly and does not override a refusal from another tab', () => {
    const { document, window, localStorage, reloads } = page(null, { policy: 'optout', advanced: true });
    document.querySelector('[data-accept]').click();
    assert.equal(document.querySelector('dialog').open, false);
    assert.match(window.cms89Privacy.visitor('analytics'), /^[a-f0-9]{32}$/);
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: [] }));
    window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    assert.equal(reloads(), 1);
    window.close();
});

test('legacy grants migrate once, honor a shorter duration and expire without a new grant', () => {
    let time = Date.now();
    const day = 86400000;
    const first = page({ revision: 'v1', allowed: ['functional'] }, { days: 30, now: () => time });
    const saved = JSON.parse(first.localStorage.getItem(storageKey));
    assert.equal(saved.expires, time + 30 * day);
    assert.equal(first.window.cms89Privacy.allows('functional'), true);
    assert.equal(first.window.cms89Privacy.allows('analytics'), false);
    first.window.close();
    time += 8 * day;
    const next = page(saved, { days: 7, now: () => time });
    assert.equal(next.window.cms89Privacy.allows('functional'), false);
    assert.equal(next.document.querySelector('dialog').open, true);
    next.window.close();
});

test('editing automatic defaults requires explicitly selecting each identifying purpose', () => {
    for (const policy of ['optout', 'silent']) {
        for (const optIn of [false, true]) {
            const { document, localStorage, window } = page(null, { policy, advanced: true });
            document.querySelector('[data-open]').click();
            const analytics = document.querySelector('input[value=analytics]');
            const functional = document.querySelector('input[value=functional]');
            assert.equal(analytics.checked, false);
            assert.equal(functional.checked, true);
            functional.checked = false;
            if (optIn) analytics.checked = true;
            document.querySelector('[data-save]').click();
            const saved = JSON.parse(localStorage.getItem(storageKey));
            assert.deepEqual(saved.allowed, optIn ? ['analytics'] : []);
            if (optIn) assert.match(saved.visitor, /^[a-f0-9]{32}$/);
            else assert.equal(saved.visitor, undefined);
            window.close();
        }
    }
});

test('each requested identifier is scoped to its purpose and limited by the shortest permission', () => {
    const time = Date.now();
    const { document, localStorage, window } = page(null, {
        days: 180,
        identifiers: { functional: 30, analytics: 90 },
        now: () => time,
    });
    document.querySelector('[data-accept]').click();
    const saved = JSON.parse(localStorage.getItem(storageKey));
    assert.equal(saved.expires, time + 30 * 86400000);
    assert.notEqual(window.cms89Privacy.visitor('functional'), window.cms89Privacy.visitor('analytics'));
    assert.equal(window.cms89Privacy.visitor(), saved.ids.analytics);
    assert.equal(window.cms89Privacy.visitor('marketing'), null);
    document.querySelector('[data-open]').click();
    document.querySelector('input[value=analytics]').checked = false;
    document.querySelector('[data-save]').click();
    const updated = JSON.parse(localStorage.getItem(storageKey));
    assert.equal(updated.ids.analytics, undefined);
    assert.equal(updated.ids.functional, saved.ids.functional);
    window.close();
    const next = page(updated, { identifiers: { functional: 30, analytics: 90 } });
    assert.equal(next.window.cms89Privacy.visitor('functional'), saved.ids.functional);
    assert.equal(next.window.cms89Privacy.visitor(), null);
    next.window.close();
});

test('switching the only identifying purpose never reuses an unrelated ID', () => {
    for (const [first, second] of [
        ['functional', 'analytics'],
        ['analytics', 'functional'],
    ]) {
        const original = page(null, { identifiers: { [first]: 30 } });
        original.document.querySelector('[data-accept]').click();
        assert.match(original.window.cms89Privacy.visitor(first), /^[a-f0-9]{32}$/);
        const saved = JSON.parse(original.localStorage.getItem(storageKey));
        original.window.close();
        const changed = page(saved, { identifiers: { [second]: 30 } });
        assert.equal(changed.window.cms89Privacy.visitor(second), null);
        assert.equal(changed.window.cms89Privacy.visitor(), null);
        changed.window.close();
    }
});

test('automatic policies retain refusals on failed upgrades and after a partial grant expires', () => {
    for (const policy of ['optout', 'silent']) {
        const saved = { revision: 'v1', allowed: [] };
        const first = page(saved, { policy });
        first.context.localStorage = {
            getItem: first.localStorage.getItem.bind(first.localStorage),
            removeItem: first.localStorage.removeItem.bind(first.localStorage),
            setItem() {
                throw new Error('Storage quota reached');
            },
        };
        first.document.querySelector('[data-open]').click();
        first.document.querySelector('input[value=functional]').checked = true;
        first.document.querySelector('[data-save]').click();
        assert.deepEqual(JSON.parse(first.localStorage.getItem(storageKey)), saved);
        assert.equal(first.window.cms89Privacy.allows('analytics'), false);
        first.window.close();
        const partial = { revision: 'v1', allowed: ['functional'], expires: Date.now() - 1 };
        const expired = page(partial, { policy });
        assert.equal(expired.window.cms89Privacy.allows('analytics'), false);
        const next = page(JSON.parse(expired.localStorage.getItem(storageKey)), { policy });
        assert.equal(next.window.cms89Privacy.allows('analytics'), false);
        assert.equal(next.document.querySelector('script[src]'), null);
        expired.window.close();
        next.window.close();
    }
});

test('retrying explicit permission under an automatic policy survives a read or write outage', () => {
    for (const policy of ['optout', 'silent']) {
        for (const readBlocked of [false, true]) {
            const { document, context, localStorage, window, reloads } = page(null, {
                policy,
                advanced: true,
                single: true,
            });
            if (policy === 'silent') document.querySelector('[data-open]').click();
            context.localStorage = readBlocked
                ? null
                : {
                      getItem: localStorage.getItem.bind(localStorage),
                      setItem() {
                          throw new Error('Storage full');
                      },
                  };
            document.querySelector('[data-accept]').click();
            assert.equal(document.querySelector('[role=alert]').hidden, false);
            assert.equal(window.cms89Privacy.visitor(), null);
            assert.equal(reloads(), 0);
            context.localStorage = localStorage;
            document.querySelector('[data-accept]').click();
            assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, ['analytics']);
            assert.match(window.cms89Privacy.visitor(), /^[a-f0-9]{32}$/);
            window.close();
        }
    }
});

test('a session refusal blocks automatic defaults and saved permissions until a successful retry', () => {
    for (const policy of ['optout', 'silent']) {
        const first = page(null, { policy, single: true });
        if (policy === 'silent') first.document.querySelector('[data-open]').click();
        first.context.localStorage = null;
        first.document.querySelector('[data-reject]').click();
        assert.equal(first.reloads(), 1);
        const unsaved = first.window.sessionStorage.getItem(storageKey + ':unsaved');
        first.window.close();
        for (const saved of [null, { revision: 'v1', allowed: ['analytics'] }]) {
            const next = page(saved, { policy, single: true, unsaved });
            assert.equal(next.document.querySelector('script[src]'), null);
            assert.equal(next.window.cms89Privacy.allows('analytics'), false);
            assert.equal(next.document.querySelector('dialog').open, true);
            assert.equal(next.document.querySelector('[role=alert]').hidden, false);
            next.document.querySelector('[data-reject]').click();
            assert.deepEqual(JSON.parse(next.localStorage.getItem(storageKey)).allowed, []);
            assert.equal(next.window.sessionStorage.getItem(storageKey + ':unsaved'), null);
            next.window.close();
        }
    }
});

test('expiry in another tab cannot restart declined tools after a policy upgrade', () => {
    for (const policy of ['optout', 'silent']) {
        for (const legacy of [true, false]) {
            let time = Date.now();
            const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
            const { window, document, localStorage, reloads } = page(saved, {
                policy,
                advanced: true,
                now: () => time,
            });
            assert.equal(window.cms89Privacy.visitor(), saved.visitor);
            assert.equal(window.cms89Privacy.allows('functional'), false);

            time = saved.expires;
            if (legacy) localStorage.removeItem(storageKey);
            else localStorage.setItem(storageKey, JSON.stringify({ renew: true }));
            window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
            assert.equal(reloads(), 1);
            assert.equal(document.head.textContent.includes('window.optional'), false);
            const marker = JSON.parse(localStorage.getItem(storageKey));
            assert.deepEqual(marker, { renew: true });
            window.close();

            const next = page(marker, { policy, advanced: true });
            assert.equal(next.document.querySelector('script[src]'), null);
            assert.equal(next.document.head.textContent.includes('window.optional'), false);
            next.window.close();
        }
    }
});

test('a loaded non-identifying integration stops at its deadline and a renewal moves the deadline', () => {
    let time = Date.now();
    const saved = { revision: 'v1', allowed: ['analytics'], issued: time, expires: time + 1000 };
    const { window, document, localStorage, timer, reloads } = page(saved, { single: true, now: () => time });
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(timer().delay, 1000);
    localStorage.setItem(storageKey, JSON.stringify({ ...saved, expires: time + 2000 }));
    window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
    assert.equal(timer().delay, 2000);
    time += 2000;
    timer().run();
    assert.equal(reloads(), 1);
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), { renew: true });
    window.close();
});

test('automatic tools do not restart on a forced reload when a refusal cannot be saved anywhere', () => {
    for (const policy of ['optout', 'silent']) {
        const { window, document, context, localStorage, reloads } = page(null, { policy, single: true });
        const blocked = () => {
            throw new Error('Read-only storage');
        };
        context.localStorage = {
            getItem: localStorage.getItem.bind(localStorage),
            setItem: blocked,
            removeItem: blocked,
        };
        Object.defineProperty(window, 'sessionStorage', { get: blocked });
        if (policy === 'silent') document.querySelector('[data-open]').click();
        document.querySelector('[data-reject]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(reloads(), 0);
        assert.equal(document.querySelector('[role=alert]').hidden, false);
        context.localStorage = localStorage;
        document.querySelector('[data-reject]').click();
        assert.equal(reloads(), 1);
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
        window.close();
    }
});

test('editing another category cannot reset the age of an existing visitor ID', () => {
    const day = 86400000;
    const start = Date.now();
    for (const legacy of [false, true]) {
        const original = {
            revision: 'v1',
            allowed: ['analytics'],
            visitor: 'a'.repeat(32),
            issued: legacy ? undefined : start,
            expires: start + 90 * day,
        };
        const edit = page(original, { advanced: true, now: () => start + 40 * day });
        edit.document.querySelector('[data-open]').click();
        edit.document.querySelector('input[value=functional]').checked = true;
        edit.document.querySelector('[data-save]').click();
        const saved = JSON.parse(edit.localStorage.getItem(storageKey));
        assert.equal(saved.issued, start);
        assert.equal(saved.visitor, original.visitor);
        edit.window.close();
        for (const options of [{ days: 30, advanced: true }, { identifiers: { analytics: 30 } }]) {
            const next = page(saved, { ...options, now: () => start + 50 * day });
            assert.equal(next.window.cms89Privacy.visitor(), null);
            assert.equal(next.window.cms89Privacy.allows('analytics'), false);
            next.window.close();
        }
    }
});

test('adding a purpose with a shorter lifetime rotates IDs already older than its limit', () => {
    const day = 86400000;
    const start = Date.now();
    const original = {
        revision: 'v1',
        allowed: ['analytics'],
        ids: { analytics: 'a'.repeat(32) },
        issued: start,
        expires: start + 90 * day,
    };
    const { document, localStorage, window } = page(original, {
        identifiers: { analytics: 90, functional: 30 },
        now: () => start + 40 * day,
    });
    document.querySelector('[data-open]').click();
    document.querySelector('input[value=functional]').checked = true;
    document.querySelector('[data-save]').click();
    const saved = JSON.parse(localStorage.getItem(storageKey));
    assert.notEqual(saved.ids.analytics, original.ids.analytics);
    assert.equal(saved.expires, start + 70 * day);
    assert.equal(window.cms89Privacy.visitor(), saved.ids.analytics);
    assert.match(window.cms89Privacy.visitor('functional'), /^[a-f0-9]{32}$/);
    window.close();
});

test('shortening the duration also caps existing 90-day Advanced IDs without extending them', () => {
    const saved = {
        revision: 'v1',
        allowed: ['analytics'],
        visitor: 'f'.repeat(32),
        expires: Date.now() + 60 * 86400000,
    };
    const { window, document, localStorage } = page(saved, { advanced: true, days: 7 });
    assert.equal(window.cms89Privacy.visitor('analytics'), null);
    assert.equal(document.querySelector('script[src]'), null);
    assert.equal(document.querySelector('dialog').open, true);
    assert.equal(JSON.parse(localStorage.getItem(storageKey)).visitor, undefined);
    window.close();
});

// The same assertions run across the storage and navigation boundaries where
// an existing script (unlike a delayed loader) needs to be actively unloaded.
for (const policy of ['optin', 'optout', 'silent']) {
    for (const outage of ['reads', 'writes']) {
        for (const partial of [false, true]) {
            test(`${policy}: ${partial ? 'partial' : 'full'} withdrawal with blocked ${outage}`, () => {
                const saved = {
                    revision: 'v1',
                    allowed: ['analytics', 'functional'],
                    visitor: 'a'.repeat(32),
                    expires: Date.now() + 60000,
                };
                const options = { policy, advanced: true };
                const key = storageKey + ':unsaved';
                for (const fallback of [true, false]) {
                    const first = page(saved, options);
                    const { window, document, localStorage, context } = first;
                    assert.equal(document.querySelectorAll('script[src]').length, 1);
                    if (!fallback) blockSessionWrites(window);
                    let stops = 0;
                    document.addEventListener('cms89:withdraw', () => stops++);
                    document.querySelector('[data-open]').click();
                    context.localStorage =
                        outage === 'reads'
                            ? null
                            : {
                                  getItem: localStorage.getItem.bind(localStorage),
                                  setItem() {
                                      throw new Error('Read only');
                                  },
                                  removeItem() {
                                      throw new Error('Read only');
                                  },
                              };
                    document.querySelector('input[value=analytics]').checked = false;
                    document.querySelector('input[value=functional]').checked = partial;
                    document.querySelector('[data-save]').click();
                    assert.equal(window.cms89Privacy.visitor(), null);
                    assert.equal(stops, 1);
                    assert.equal(first.reloads(), fallback ? 1 : 0);
                    const unsaved = window.sessionStorage.getItem(key);
                    if (!fallback) {
                        assert.equal(unsaved, null);
                        context.localStorage = localStorage;
                        document.querySelector('[data-save]').click();
                        assert.equal(first.reloads(), 1);
                        assert.deepEqual(
                            JSON.parse(localStorage.getItem(storageKey)).allowed,
                            partial ? ['functional'] : [],
                        );
                        window.close();
                        continue;
                    }
                    assert.deepEqual(JSON.parse(unsaved), { revision: 'v1', allowed: partial ? ['functional'] : [] });
                    window.close();

                    const fresh = page(saved, { ...options, unsaved });
                    assert.equal(fresh.document.querySelector('script[src]'), null);
                    assert.equal(fresh.window.cms89Privacy.visitor(), null);
                    assert.equal(fresh.window.cms89Privacy.allows('functional'), partial);
                    assert.equal(fresh.document.querySelector('[role=alert]').hidden, false);
                    fresh.window.close();

                    for (const event of ['pageshow', 'visibilitychange', 'delayed loader']) {
                        const cached = page(saved, options);
                        cached.window.sessionStorage.setItem(key, unsaved);
                        if (event === 'pageshow') {
                            cached.window.dispatchEvent(
                                Object.assign(new cached.window.Event(event), { persisted: true }),
                            );
                        } else if (event === 'visibilitychange') {
                            Object.defineProperty(cached.document, 'visibilityState', { value: 'visible' });
                            cached.document.dispatchEvent(new cached.window.Event(event));
                        } else {
                            cached.window.cms89Privacy.whenAllowed('analytics', () => assert.fail('Stale permission'));
                        }
                        assert.equal(cached.reloads(), 1, event);
                        assert.equal(cached.window.cms89Privacy.visitor(), null);
                        assert.equal(cached.reloads(), 1);
                        cached.window.close();
                    }
                }
            });
        }
    }
}

test('returning to an inactive document picks up the new restriction and permits a retry', () => {
    const { window, document, localStorage, reloads } = page();
    const key = storageKey + ':unsaved';
    window.sessionStorage.setItem(key, JSON.stringify({ revision: 'v1', allowed: [] }));
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: ['analytics'] }));
    window.dispatchEvent(Object.assign(new window.Event('pageshow'), { persisted: true }));
    assert.equal(document.querySelector('script[src]'), null);
    assert.equal(document.querySelector('[role=alert]').hidden, false);
    assert.equal(reloads(), 0);
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(window.sessionStorage.getItem(key), null);
    window.close();
});

test('one optional category needs just one decision and can be reopened in the footer', () => {
    const { document, window, localStorage, reloads } = page(null, { single: true, advanced: true, defer: true });
    const reader = document.querySelector('main a');
    reader.focus();
    document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const banner = document.querySelector('dialog');
    const open = document.querySelector('footer .rss-link + [data-open]');
    assert.equal(document.activeElement, reader);
    assert.equal(open.hidden, false);
    assert.equal(banner.open, true);
    assert.equal(document.querySelector('[data-save]'), null);
    document.querySelector('[data-close]').click();
    assert.equal(banner.open, false);
    assert.equal(localStorage.getItem(storageKey), null);
    assert.equal(document.querySelector('script[src]'), null);
    open.click();
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    open.click();
    assert.equal(document.querySelector('[data-reject]').getAttribute('aria-pressed'), 'true');
    document.querySelector('[data-accept]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, ['analytics']);
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(document.head.textContent.includes('window.optional'), false);
    open.click();
    assert.equal(document.querySelector('[data-accept]').getAttribute('aria-pressed'), 'true');
    document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(banner.open, false);
    assert.equal(document.activeElement, open);
    assert.equal(open.getAttribute('aria-expanded'), 'false');
    open.click();
    document.querySelector('[data-reject]').click();
    assert.equal(reloads(), 1);
    assert.equal(window.cms89Privacy.visitor(), null);
    window.close();
});

test('settings stay accessible if the theme hides the RSS row or the whole footer', () => {
    const { document, window, ready } = page({ revision: 'v1', allowed: [] }, { defer: true });
    const footer = document.querySelector('footer');
    footer.innerHTML = '<div hidden><nav><a class="rss-link">RSS</a></nav></div><div data-privacy-links></div>';
    const links = footer.querySelector('[data-privacy-links]');
    const open = document.querySelector('[data-open]');
    ready();
    assert.equal(open.parentElement, links);
    links.hidden = true;
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(open.parentElement, footer);
    footer.hidden = true;
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(open.parentElement, document.querySelector('[data-privacy]'));
    open.click();
    assert.equal(document.querySelector('dialog').open, true);
    footer.hidden = false;
    links.hidden = false;
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(open.parentElement, links);
    assert.equal(document.querySelectorAll('[data-open]').length, 1);
    window.close();
});

test('reopening a short banner resets scrolling after it becomes visible and before focus', () => {
    for (const single of [true, false]) {
        const { document, window } = page(null, { single });
        const dialog = document.querySelector('dialog');
        const target = dialog.querySelector(single ? 'h2' : 'input');
        let offset = 180;
        Object.defineProperty(dialog, 'scrollTop', {
            get: () => offset,
            set: (value) => {
                if (dialog.open) offset = value;
            },
        });
        dialog.querySelector('[data-close]').click();
        let offsetAtFocus;
        target.addEventListener('focus', () => {
            offsetAtFocus = offset;
        });
        document.querySelector('[data-open]').click();
        assert.equal(document.activeElement, target);
        assert.equal(offsetAtFocus, 0);
        window.close();
    }
});

test('opening settings after dismissing the banner focuses a visible choice without granting consent', () => {
    const { document, window, localStorage } = page();
    document.querySelector('[data-close]').click();
    document.querySelector('[data-open]').click();
    assert.equal(document.querySelector('[data-options]').hidden, false);
    assert.equal(document.activeElement, document.querySelector('input'));
    assert.equal(document.querySelector('[data-accept]').hidden, true);
    assert.equal(localStorage.getItem(storageKey), null);
    assert.equal(document.querySelector('script[src]'), null);
    window.close();
});

test('fresh page runs only essential scripts until visitor allows a category, then supports withdrawal', () => {
    const { window, document, localStorage, reloads } = page();
    assert.equal(document.querySelector('dialog').open, true);
    assert.equal(document.querySelector('head script').textContent, 'window.always=true');
    assert.equal(document.querySelector('script[src]'), null);
    const customize = document.querySelector('[data-customize]');
    const save = document.querySelector('[data-save]');
    assert.equal(save.hidden, true);
    customize.click();
    assert.equal(save.hidden, false);
    assert.equal(document.querySelector('[data-accept]').hidden, true);
    assert.equal(document.activeElement, document.querySelector('input'));
    document.querySelector('input').checked = true;
    document.querySelector('[data-back]').click();
    assert.equal(document.activeElement, customize);
    assert.equal(localStorage.getItem(storageKey), null);
    customize.click();
    save.click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, ['analytics']);
    assert.equal(document.querySelectorAll('head script').length, 3);
    assert.equal(document.querySelector('head script[src]').dataset.options, '{"provider":"google"}');
    let withdrawn = false;
    document.addEventListener('cms89:withdraw', () => {
        withdrawn = true;
    });
    document.querySelector('[data-open]').click();
    assert.equal(document.querySelector('[data-options]').hidden, false);
    document.querySelector('[data-back]').click();
    document.querySelector('[data-reject]').click();
    assert.equal(withdrawn, true);
    assert.equal(reloads(), 1);
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    window.close();
});

test('saved choices apply to one manifest and are reconciled on returning from cache', () => {
    for (const revision of ['v1', 'old']) {
        const { window, document, localStorage, reloads } = page({ revision, allowed: ['analytics'] });
        assert.equal(document.querySelectorAll('script[src]').length, revision === 'v1' ? 1 : 0);
        assert.equal(document.querySelector('dialog').open, revision !== 'v1');
        localStorage.clear();
        window.dispatchEvent(Object.assign(new window.Event('pageshow'), { persisted: true }));
        assert.equal(reloads(), revision === 'v1' ? 1 : 0);
        window.close();
    }
});

test('the three integration loaders initialize the selected site with a single script', () => {
    for (const [provider, value, src] of [
        ['google', 'G-AB1234', 'https://www.googletagmanager.com/gtag/js?id=G-AB1234'],
        ['matomo', 'https://stats.example.com/subdir', 'https://stats.example.com/subdir/matomo.js'],
        ['plausible', 'https://plausible.io/js/pa-ABC.js', 'https://plausible.io/js/pa-ABC.js'],
    ]) {
        const window = {};
        const loaded = [];
        const document = {
            currentScript: {
                dataset: { category: 'essential', options: JSON.stringify({ provider, value, site: '3' }) },
            },
            createElement: () => ({}),
            head: { append: (node) => loaded.push(node.src) },
        };
        runInNewContext(script('integrations/public/tracker.js'), { window, document });
        assert.deepEqual(loaded, [src]);
        if (provider === 'google') assert.equal(window.dataLayer[1][1], value);
        if (provider === 'matomo') assert.equal(window._paq[1][1], '3');
        if (provider === 'plausible') assert.equal(typeof window.plausible.init, 'function');
    }
});

test('a read-only preference never becomes a missing record in another region', () => {
    const first = page({ revision: 'v1', allowed: ['functional'] });
    const before = first.localStorage.getItem(storageKey);
    first.context.localStorage = {
        getItem: first.localStorage.getItem.bind(first.localStorage),
        removeItem: first.localStorage.removeItem.bind(first.localStorage),
        setItem() {
            throw new Error('All writes denied');
        },
    };
    first.document.querySelector('[data-open]').click();
    first.document.querySelector('[data-back]').click();
    first.document.querySelector('[data-reject]').click();
    assert.equal(first.localStorage.getItem(storageKey), before);
    assert.equal(first.reloads(), 1);
    assert.equal(first.document.querySelector('[role=alert]').hidden, false);
    const next = page(JSON.parse(first.localStorage.getItem(storageKey)), { policy: 'silent' });
    assert.equal(next.window.cms89Privacy.allows('analytics'), false);
    first.window.close();
    next.window.close();
});

test('a compact refusal keeps a failed opt-in withdrawal effective across policies and stale dialogs', () => {
    const { window, document, context, localStorage, reloads } = page({ revision: 'v1', allowed: ['analytics'] });
    context.localStorage = {
        getItem: (key) => localStorage.getItem(key),
        setItem: (key, value) => {
            if (value.length > 24) throw new Error('Storage quota reached');
            localStorage.setItem(key, value);
        },
        removeItem: (key) => localStorage.removeItem(key),
    };
    document.querySelector('[data-open]').click();
    document.querySelector('[data-reject]').click();
    const marker = JSON.parse(localStorage.getItem(storageKey));
    assert.deepEqual(marker, { declined: true });
    assert.equal(reloads(), 1);
    const unsavedKey = storageKey + ':unsaved';
    const flag = window.sessionStorage.getItem(unsavedKey);
    assert.deepEqual(JSON.parse(flag), { revision: 'v1', allowed: [] });
    window.close();

    for (const policy of ['optout', 'silent']) {
        const other = page(marker, { policy });
        assert.equal(other.window.cms89Privacy.allows('analytics'), false);
        assert.equal(other.window.cms89Privacy.allows('functional'), false);
        other.window.close();
    }
    const stale = page(
        { revision: 'v1', allowed: ['analytics', 'functional'], visitor: 'a'.repeat(32), expires: Date.now() + 60000 },
        { advanced: true },
    );
    stale.document.querySelector('[data-open]').click();
    assert.equal(stale.document.querySelector('input[value=analytics]').checked, true);
    stale.localStorage.setItem(storageKey, JSON.stringify(marker));
    stale.document.querySelector('input[value=functional]').checked = false;
    stale.document.querySelector('[data-save]').click();
    assert.deepEqual(JSON.parse(stale.localStorage.getItem(storageKey)).allowed, []);
    assert.equal(stale.window.cms89Privacy.visitor(), null);
    stale.window.close();
    const next = page(marker, { unsaved: flag });
    assert.equal(next.document.querySelector('dialog [role=alert]').hidden, false);
    next.document.querySelector('[data-reject]').click();
    assert.equal(next.window.sessionStorage.getItem(unsavedKey), null);
    assert.equal(next.document.querySelector('script[src]'), null);
    next.window.close();
});

test('another installation on the same origin cannot grant consent for this base path', () => {
    const { window, document, localStorage } = page({ revision: 'v1', allowed: ['analytics'] }, { scope: '/second' });
    assert.equal(document.querySelector('script[src]'), null);
    assert.equal(document.querySelector('dialog').open, true);
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem('cms89.privacy:/second')).allowed, []);
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, ['analytics']);
    window.close();
});

test('saving the same permissions in a different order does not restart trackers', () => {
    for (const allowed of [[], ['functional', 'analytics']]) {
        const { window, document, reloads } = page({ revision: 'v1', allowed });
        let withdrawn = 0;
        document.addEventListener('cms89:withdraw', () => withdrawn++);
        document.querySelector('[data-open]').click();
        document.querySelector('[data-save]').click();
        assert.equal(document.querySelector('dialog').open, false);
        assert.equal(withdrawn, 0);
        assert.equal(reloads(), 0);
        assert.equal(document.querySelectorAll('script[src]').length, allowed.length ? 1 : 0);
        window.close();
    }
});

test('storage changes during parsing revoke consent before subsequent placements and delayed loaders', () => {
    for (const dispatch of [false, true]) {
        const { window, document, localStorage, context, ready, placement, reloads } = page(
            { revision: 'v1', allowed: ['analytics'] },
            { defer: true },
        );
        const delayed = document.querySelector('script[src]');
        assert.equal(delayed.dataset.category, 'analytics');
        let withdrawn = 0;
        document.addEventListener('cms89:withdraw', () => withdrawn++);
        localStorage.removeItem(storageKey);
        if (dispatch) window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
        if (dispatch) assert.equal(withdrawn, 1);
        Object.defineProperty(document, 'currentScript', { value: delayed, configurable: true });
        runInNewContext(script('integrations/public/tracker.js'), context);
        assert.equal(window.dataLayer, undefined);
        assert.equal(document.querySelectorAll('script[src]').length, 1);
        delayed.dataset.view = '/_analytics/post/test';
        delayed.dataset.options = JSON.stringify({ mode: 'consent' });
        let requests = 0;
        runInNewContext(script('analytics/public/view.js'), { ...context, fetch: async () => requests++ });
        assert.equal(requests, 0);
        delayed.dataset.scripts = JSON.stringify([{ category: 'analytics', javascript: 'window.unwanted=true' }]);
        placement();
        ready();
        assert.equal(document.head.textContent.includes('unwanted'), false);
        assert.equal(withdrawn, 1);
        assert.equal(reloads(), 1);
        window.close();
    }
});

test('choices still apply to this document when the browser blocks storage', () => {
    const { window, document, reloads } = page(null, { blocked: true });
    document.querySelector('[data-reject]').click();
    assert.equal(document.querySelector('script[src]'), null);
    document.querySelector('[data-open]').click();
    document.querySelector('[data-accept]').click();
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(document.querySelector('[role=alert]').hidden, false);
    assert.equal(reloads(), 0);
    window.close();
});

test('with neither store accessible, a hidden previous grant cannot restart on forced reload', () => {
    const grant = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: Date.now() + 60000 };
    for (const saved of [null, grant]) {
        const { window, document, context, localStorage, reloads } = page(saved, {
            single: true,
            advanced: true,
            blocked: true,
        });
        Object.defineProperty(window, 'sessionStorage', {
            get() {
                throw new Error('Storage unavailable');
            },
        });
        document.querySelector('[data-accept]').click();
        assert.equal(document.querySelectorAll('script[src]').length, 1);
        assert.equal(document.querySelector('[data-running]').hidden, true);
        document.querySelector('[data-reject]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(window.cms89Privacy.visitor(), null);
        assert.equal(document.querySelector('[data-running]').hidden, false);
        assert.equal(reloads(), 0);
        context.localStorage = localStorage;
        document.querySelector('[data-reject]').click();
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
        assert.equal(reloads(), 1);
        window.close();
    }
});

test('a failed withdrawal survives the forced reload before any saved visitor ID can be reused', () => {
    const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: Date.now() + 60000 };
    const key = storageKey + ':unsaved';
    const first = page(saved, { single: true, advanced: true, blocked: true });
    first.document.querySelector('[data-accept]').click();
    assert.equal(first.document.querySelectorAll('script[src]').length, 1);
    first.document.querySelector('[data-reject]').click();
    assert.equal(first.reloads(), 1);
    let unsaved = first.window.sessionStorage.getItem(key);
    first.window.close();
    for (const blocked of [true, false]) {
        const next = page(saved, { single: true, advanced: true, blocked, unsaved, defer: true });
        assert.equal(next.document.querySelector('script[src]'), null);
        assert.equal(next.window.cms89Privacy.visitor(), null);
        next.ready();
        assert.equal(next.document.querySelector('[role=alert]').hidden, false);
        next.context.localStorage = next.localStorage;
        next.window.dispatchEvent(Object.assign(new next.window.Event('pageshow'), { persisted: true }));
        assert.equal(next.window.cms89Privacy.allows('analytics'), false);
        assert.equal(next.document.querySelector('script[src]'), null);
        unsaved = next.window.sessionStorage.getItem(key);
        assert.ok(unsaved);
        if (!blocked) {
            next.document.querySelector('[data-reject]').click();
            assert.deepEqual(JSON.parse(next.localStorage.getItem(storageKey)).allowed, []);
            assert.equal(next.window.sessionStorage.getItem(key), null);
        }
        next.window.close();
    }
});

test('a later matching save in another tab completes an unsaved grant after navigation', () => {
    const choice = JSON.stringify({ revision: 'v1', allowed: ['analytics'] });
    const next = page(null, { unsaved: choice });
    assert.equal(next.document.querySelector('script[src]'), null);
    next.localStorage.setItem(storageKey, choice);
    next.window.dispatchEvent(Object.assign(new next.window.Event('storage'), { key: storageKey }));
    assert.equal(next.document.querySelectorAll('script[src]').length, 1);
    assert.equal(next.window.cms89Privacy.allows('analytics'), true);
    assert.equal(next.window.sessionStorage.getItem(storageKey + ':unsaved'), null);
    assert.equal(next.document.querySelector('[role=alert]').hidden, true);
    next.window.close();
});

test('a pending decision cannot leave a legacy grant running without an expiration', () => {
    let time = Date.now();
    const saved = { revision: 'v1', allowed: ['analytics'] };
    const first = page(saved, { single: true, blocked: true });
    first.document.querySelector('[data-accept]').click();
    const unsaved = first.window.sessionStorage.getItem(storageKey + ':unsaved');
    first.window.close();
    const next = page(saved, { single: true, unsaved, days: 7, now: () => time });
    assert.equal(next.document.querySelectorAll('script[src]').length, 1);
    assert.equal(JSON.parse(next.localStorage.getItem(storageKey)).expires, time + 7 * 86400000);
    time += 7 * 86400000;
    next.timer().run();
    assert.equal(next.reloads(), 1);
    assert.equal(next.window.cms89Privacy.allows('analytics'), false);
    next.window.close();

    const conflicting = { revision: 'v1', allowed: ['analytics', 'functional'] };
    const other = page(conflicting, { unsaved, days: 7 });
    assert.equal(other.document.querySelector('script[src]'), null);
    assert.deepEqual(JSON.parse(other.localStorage.getItem(storageKey)), conflicting);
    other.window.close();
});

test('a partial choice in session storage restricts but never expands saved permissions', () => {
    const unsaved = JSON.stringify({ revision: 'v1', allowed: ['functional'] });
    for (const allowed of [['analytics'], ['analytics', 'functional']]) {
        const next = page({ revision: 'v1', allowed, expires: Date.now() + 60000 }, { unsaved });
        assert.equal(next.window.cms89Privacy.allows('analytics'), false);
        assert.equal(next.window.cms89Privacy.allows('functional'), allowed.includes('functional'));
        assert.equal(next.document.querySelector('script[src]'), null);
        next.window.close();
    }
});

test('a failed grant replaces the previous refusal in both the banner and the category settings', () => {
    for (const single of [true, false]) {
        const { window, document, context, localStorage } = page({ revision: 'v1', allowed: [] }, { single });
        context.localStorage = {
            getItem: localStorage.getItem.bind(localStorage),
            removeItem: localStorage.removeItem.bind(localStorage),
            setItem() {
                throw new Error('Storage quota reached');
            },
        };
        document.querySelector('[data-open]').click();
        if (!single) document.querySelector('[data-back]').click();
        document.querySelector('[data-accept]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), true);
        assert.equal(document.querySelector('dialog [role=alert]').hidden, false);
        if (single) {
            assert.equal(document.querySelector('[data-accept]').getAttribute('aria-pressed'), 'true');
            assert.equal(document.querySelector('[data-reject]').getAttribute('aria-pressed'), 'false');
        } else {
            document.querySelector('[data-customize]').click();
            assert.equal(document.querySelectorAll('input:checked').length, 2);
        }
        window.close();
    }
});

test('a failed choice shows an inline warning and retrying the same choice persists it', () => {
    for (const action of ['accept', 'reject']) {
        const { window, document, context, localStorage } = page(null, { single: true, blocked: true });
        const banner = document.querySelector('dialog');
        const warning = banner.querySelector('[role=alert]');
        const button = banner.querySelector('[data-' + action + ']');
        button.click();
        assert.equal(banner.open, true);
        assert.equal(warning.hidden, false);
        assert.equal(document.activeElement, warning);
        assert.equal(localStorage.getItem(storageKey), null);
        context.localStorage = localStorage;
        button.click();
        assert.equal(warning.hidden, true);
        assert.equal(banner.open, false);
        assert.deepEqual(
            JSON.parse(localStorage.getItem(storageKey)).allowed,
            action === 'accept' ? ['analytics'] : [],
        );
        assert.equal(document.querySelectorAll('script[src]').length, action === 'accept' ? 1 : 0);
        window.close();
    }
});

test('retrying after a read outage compares against the last confirmed preference', () => {
    for (const reopen of [false, true]) {
        const { window, document, context, localStorage } = page({ revision: 'v1', allowed: [] }, { single: true });
        document.querySelector('[data-open]').click();
        context.localStorage = null;
        document.querySelector('[data-accept]').click();
        assert.equal(document.querySelector('[role=alert]').hidden, false);
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
        if (reopen) {
            document.querySelector('[data-close]').click();
            document.querySelector('[data-open]').click();
        }
        context.localStorage = localStorage;
        document.querySelector('[data-accept]').click();
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, ['analytics']);
        assert.equal(document.querySelector('dialog').open, false);
        assert.equal(document.querySelectorAll('script[src]').length, 1);
        window.close();
    }
});

test('retrying a failed save still respects a new refusal in another tab', () => {
    const { window, document, context, localStorage } = page(null, { single: true });
    context.localStorage = null;
    document.querySelector('[data-accept]').click();
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: [] }));
    context.localStorage = localStorage;
    document.querySelector('[data-accept]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    window.close();
});

test('a temporary grant yields to a refusal from a newer script list even before the event arrives', () => {
    for (const queued of [true, false]) {
        const { window, document, context, localStorage, reloads } = page(null, { single: true, advanced: true });
        context.localStorage = null;
        document.querySelector('[data-accept]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), true);
        context.localStorage = localStorage;
        const refusal = JSON.stringify({ revision: 'v2', allowed: [] });
        localStorage.setItem(storageKey, refusal);
        if (!queued) window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
        document.querySelector('[data-accept]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(reloads(), 1);
        assert.equal(localStorage.getItem(storageKey), refusal);
        window.close();
    }
});

test('a failed legacy migration cannot renew a refused grant after writes recover', () => {
    const saved = { revision: 'v1', allowed: ['analytics'] };
    const { window, document, context, localStorage } = page(saved, { single: true, readOnly: true });
    document.querySelector('[data-reject]').click();
    context.localStorage = localStorage;
    window.dispatchEvent(Object.assign(new window.Event('pageshow'), { persisted: true }));
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    assert.equal(document.querySelector('script[src]'), null);
    assert.equal(document.querySelector('[role=alert]').hidden, false);
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), saved);
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    window.close();
});

test('recovering storage cannot undo an unsaved refusal or partial choice', () => {
    for (const single of [true, false]) {
        const saved = { revision: 'v1', allowed: ['analytics', 'functional'] };
        const { window, document, context, localStorage, reloads } = page(saved, { single, blocked: true });
        if (single) document.querySelector('[data-reject]').click();
        else {
            document.querySelector('[data-customize]').click();
            document.querySelector('input[value=functional]').checked = true;
            document.querySelector('[data-save]').click();
        }
        context.localStorage = localStorage;
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        window.dispatchEvent(Object.assign(new window.Event('pageshow'), { persisted: true }));
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(window.cms89Privacy.allows('functional'), !single);
        assert.equal(document.querySelector('script[src]'), null);
        assert.equal(document.querySelector('[role=alert]').hidden, false);
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), saved);
        document.querySelector(single ? '[data-reject]' : '[data-save]').click();
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, single ? [] : ['functional']);
        assert.equal(document.querySelector('[role=alert]').hidden, true);
        assert.equal(reloads(), 0);
        window.close();
    }
});

for (const revision of ['v1', 'v2']) {
    test('a later refusal under ' + revision + ' completes a pending withdrawal exactly once', () => {
        const { window, document, context, localStorage, reloads } = page(
            { revision: 'v1', allowed: ['analytics'] },
            { single: true },
        );
        let withdrawals = 0;
        document.addEventListener('cms89:withdraw', () => withdrawals++);
        blockSessionWrites(window);
        document.querySelector('[data-open]').click();
        context.localStorage = null;
        document.querySelector('[data-reject]').click();
        assert.equal(withdrawals, 1);
        assert.equal(reloads(), 0);
        context.localStorage = localStorage;
        const refusal = JSON.stringify({ revision, allowed: [] });
        localStorage.setItem(storageKey, refusal);
        window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
        assert.equal(reloads(), 1);
        assert.equal(window.sessionStorage.getItem(storageKey + ':unsaved'), null);
        window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
        document.querySelector('[data-reject]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(localStorage.getItem(storageKey), refusal);
        assert.equal(withdrawals, 1);
        assert.equal(reloads(), 1);
        window.close();
    });
}

test('a fresh page can replace a choice for an old script list', () => {
    const { window, document, localStorage, reloads } = page(
        { revision: 'old', allowed: ['analytics'] },
        { single: true },
    );
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    document.querySelector('[data-accept]').click();
    const saved = JSON.parse(localStorage.getItem(storageKey));
    assert.equal(saved.revision, 'v1');
    assert.deepEqual(saved.allowed, ['analytics']);
    assert.equal(reloads(), 0);
    window.close();
});

test('a queued return to the same refusal revokes temporary permissions', () => {
    for (const restore of [false, true]) {
        const refusal = { revision: 'v1', allowed: [] };
        const { window, document, context, localStorage, reloads } = page(refusal, { single: true });
        document.querySelector('[data-open]').click();
        context.localStorage = null;
        document.querySelector('[data-accept]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), true);
        context.localStorage = localStorage;
        localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: ['analytics'] }));
        localStorage.setItem(storageKey, JSON.stringify(refusal));
        if (restore) window.dispatchEvent(Object.assign(new window.Event('pageshow'), { persisted: true }));
        else window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(reloads(), 1);
        window.close();
    }
});

test('an unreadable remote change unloads a page-only grant over a saved refusal', () => {
    const saved = { revision: 'v1', allowed: [] };
    const { window, document, context, localStorage, reloads } = page(saved, { single: true });
    document.querySelector('[data-open]').click();
    context.localStorage = null;
    document.querySelector('[data-accept]').click();
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
    assert.equal(reloads(), 1);
    context.localStorage = localStorage;
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    assert.equal(reloads(), 1);
    window.close();
});

test('a verified grant resumes after a transient outage during script placement', () => {
    const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: Date.now() + 60000 };
    const { window, document, context, localStorage, ready } = page(saved, {
        advanced: true,
        defer: true,
        beforePlacement(context) {
            context.localStorage = null;
        },
    });
    assert.equal(window.cms89Privacy.visitor(), null);
    assert.equal(document.querySelector('script[src]'), null);
    context.localStorage = localStorage;
    ready();
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(document.querySelector('dialog').open, false);
    assert.equal(window.cms89Privacy.visitor(), saved.visitor);
    window.close();
});

test('a failed retry cannot keep a visitor ID active through expiry or an unreadable remote change', () => {
    for (const remote of [true, false]) {
        let time = Date.now();
        const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
        const { window, document, context, localStorage } = page(saved, {
            single: true,
            advanced: true,
            now: () => time,
        });
        document.querySelector('[data-open]').click();
        context.localStorage = null;
        document.querySelector('[data-accept]').click();
        if (remote) {
            const newValue = JSON.stringify({ revision: 'v1', allowed: [] });
            localStorage.setItem(storageKey, newValue);
            window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey, newValue }));
        } else time += 2000;
        assert.equal(window.cms89Privacy.visitor(), null);
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        window.close();
    }
});

test('a refusal recovered after a transient read failure restricts the pending choice', () => {
    const { window, document, context, localStorage } = page(
        { revision: 'v1', allowed: ['analytics'] },
        { single: true },
    );
    document.querySelector('[data-open]').click();
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: [] }));
    context.localStorage = {
        getItem() {
            context.localStorage = localStorage;
            throw new Error('Temporary outage');
        },
    };
    document.querySelector('[data-accept]').click();
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    window.close();
});

test('a failed withdrawal with an undeletable grant can be retried before reloading', () => {
    const { window, document, context, localStorage, reloads } = page(
        { revision: 'v1', allowed: ['analytics'] },
        { single: true },
    );
    const blocked = () => {
        throw new Error('Storage unavailable');
    };
    context.localStorage = { getItem: localStorage.getItem.bind(localStorage), setItem: blocked, removeItem: blocked };
    blockSessionWrites(window);
    document.querySelector('[data-open]').click();
    document.querySelector('[data-reject]').click();
    assert.equal(reloads(), 0);
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    assert.equal(document.querySelector('dialog [role=alert]').hidden, false);
    assert.equal(document.querySelector('[data-reject]').getAttribute('aria-pressed'), 'true');
    document.querySelector('[data-close]').click();
    document.querySelector('[data-open]').click();
    assert.equal(document.activeElement, document.querySelector('dialog [role=alert]'));
    assert.equal(document.querySelector('[data-accept]').getAttribute('aria-pressed'), 'false');
    context.localStorage = localStorage;
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(reloads(), 1);
    window.close();
});

test('repeated storage failures cannot reload into an inaccessible saved grant', () => {
    const saved = { revision: 'v1', allowed: ['analytics'] };
    const { window, document, context, localStorage, reloads } = page(saved, { single: true });
    const persisted = localStorage.getItem(storageKey);
    blockSessionWrites(window);
    document.querySelector('[data-open]').click();
    context.localStorage = null;
    for (let attempt = 0; attempt < 3; attempt++) {
        document.querySelector('[data-reject]').click();
        assert.equal(window.cms89Privacy.allows('analytics'), false);
        assert.equal(reloads(), 0);
    }
    assert.equal(localStorage.getItem(storageKey), persisted);
    context.localStorage = localStorage;
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(reloads(), 1);
    window.close();
});

test('the warning survives a partial withdrawal even when a stored refusal remains', () => {
    const saved = { revision: 'v1', allowed: [] };
    const first = page(saved);
    const fail = () => {
        throw new Error('Storage is read-only');
    };
    first.context.localStorage = {
        getItem: first.localStorage.getItem.bind(first.localStorage),
        setItem: fail,
        removeItem: fail,
    };
    first.document.querySelector('[data-open]').click();
    first.document.querySelector('[data-back]').click();
    first.document.querySelector('[data-accept]').click();
    first.document.querySelector('[data-customize]').click();
    first.document.querySelector('input[value=analytics]').checked = false;
    first.document.querySelector('[data-save]').click();
    assert.equal(first.reloads(), 1);
    const key = storageKey + ':unsaved';
    const next = page(saved, { unsaved: first.window.sessionStorage.getItem(key) });
    first.window.close();
    assert.equal(next.document.querySelector('dialog').open, true);
    assert.equal(next.document.querySelector('[role=alert]').hidden, false);
    assert.equal(next.window.cms89Privacy.allows('analytics'), false);
    assert.ok(next.window.sessionStorage.getItem(key));
    next.window.close();
});

test('other tabs apply rejection and successive grants without reloading or repeating scripts', () => {
    const { window, document, localStorage, reloads } = page();
    const update = (allowed) => {
        localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed }));
        window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
    };
    let withdrawals = 0;
    document.addEventListener('cms89:withdraw', () => withdrawals++);
    update([]);
    assert.equal(document.querySelector('dialog').open, false);
    assert.equal(document.querySelectorAll('script[src]').length, 0);
    update(['analytics']);
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(document.head.textContent.includes('window.optional'), false);
    update(['analytics', 'functional']);
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(document.head.textContent.split('window.optional').length, 2);
    document.querySelector('[data-open]').click();
    assert.equal(document.querySelectorAll('input:checked').length, 2);
    assert.equal(reloads(), 0);
    assert.equal(withdrawals, 0);
    update(['functional']);
    assert.equal(reloads(), 1);
    assert.equal(withdrawals, 1);
    window.close();
});

test('adding a category locally starts only the newly allowed scripts', () => {
    const { window, document, reloads } = page({ revision: 'v1', allowed: ['analytics'] });
    document.querySelector('[data-open]').click();
    document.querySelector('[data-accept]').click();
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(document.head.textContent.split('window.optional').length, 2);
    assert.equal(reloads(), 0);
    window.close();
});

test('revoking a category with no matching script on this page preserves the document', () => {
    const { window, document, localStorage, reloads } = page({ revision: 'v1', allowed: ['marketing'] });
    document.querySelector('[data-open]').click();
    document.querySelector('[data-reject]').click();
    assert.equal(reloads(), 0);
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(window.cms89Privacy.allows('marketing'), false);
    window.close();
});

test('a grant during parsing starts queued scripts once and leaves the privacy dialog closed', () => {
    const { window, document, localStorage, ready, reloads } = page(null, { defer: true });
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: ['analytics'] }));
    assert.equal(window.cms89Privacy.allows('analytics'), true);
    window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
    ready();
    assert.equal(document.querySelector('dialog').open, false);
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    assert.equal(reloads(), 0);
    window.close();
});

test('a queued remote grant cannot overrule a local refusal or start a tracker', () => {
    const { window, document, localStorage, reloads } = page();
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: ['analytics', 'functional'] }));
    document.querySelector('[data-reject]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(document.querySelector('script[src]'), null);
    assert.equal(document.head.textContent.includes('window.optional'), false);
    assert.equal(reloads(), 0);
    window.close();
});

test('a queued remote withdrawal cannot be undone by stale local choices', () => {
    const { window, document, localStorage, reloads } = page({ revision: 'v1', allowed: ['analytics'] });
    document.querySelector('[data-open]').click();
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: [] }));
    document.querySelector('[data-accept]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(window.cms89Privacy.allows('analytics'), false);
    assert.equal(document.head.textContent.includes('window.optional'), false);
    assert.equal(reloads(), 1);
    window.close();
});

test('an active tracker still expires when storage becomes unreadable during a retry', () => {
    let time = Date.now();
    const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
    const { document, window, context, timer, reloads } = page(saved, {
        single: true,
        advanced: true,
        now: () => time,
    });
    assert.equal(document.querySelectorAll('script[src]').length, 1);
    document.querySelector('[data-open]').click();
    context.localStorage = null;
    document.querySelector('[data-accept]').click();
    assert.equal(reloads(), 0);
    time = saved.expires;
    timer().run();
    assert.equal(reloads(), 1);
    window.close();
});

test('expiry unloads an active tracker without a permission query, even after long or throttled timers', () => {
    for (const visible of [false, true]) {
        let time = Date.now();
        const { window, document, localStorage, reloads, timer } = page(null, {
            single: true,
            advanced: true,
            now: () => time,
        });
        document.querySelector('[data-accept]').click();
        assert.equal(document.querySelectorAll('script[src]').length, 1);
        const expires = JSON.parse(localStorage.getItem(storageKey)).expires;
        let withdrawals = 0;
        document.addEventListener('cms89:withdraw', () => withdrawals++);
        assert.ok(timer().delay > 0 && timer().delay <= 2_147_483_647);
        time += timer().delay;
        timer().run();
        assert.equal(reloads(), 0);
        assert.ok(timer().delay > 0 && timer().delay <= 2_147_483_647);
        time = expires;
        if (visible) {
            Object.defineProperty(document, 'visibilityState', { value: 'visible' });
            document.dispatchEvent(new window.Event('visibilitychange'));
        } else timer().run();
        assert.equal(withdrawals, 1);
        assert.equal(reloads(), 1);
        window.close();
    }
});

test('advanced browser IDs require consent, survive reloads, and expire or disappear on withdrawal', () => {
    const first = page(null, { advanced: true });
    assert.equal(first.window.cms89Privacy.visitor(), null);
    assert.equal(first.localStorage.getItem(storageKey), null);
    first.document.querySelector('[data-accept]').click();
    const saved = JSON.parse(first.localStorage.getItem(storageKey));
    assert.match(saved.visitor, /^[a-f0-9]{32}$/);
    assert.equal(first.window.cms89Privacy.visitor(), saved.visitor);
    assert.ok(saved.expires > Date.now() + 89 * 86400000);
    first.window.close();

    const next = page(saved, { advanced: true });
    assert.equal(next.window.cms89Privacy.visitor(), saved.visitor);
    next.document.querySelector('[data-open]').click();
    next.document.querySelector('[data-reject]').click();
    assert.equal(next.window.cms89Privacy.visitor(), null);
    assert.equal(JSON.parse(next.localStorage.getItem(storageKey)).visitor, undefined);
    next.window.close();

    const expired = page({ ...saved, expires: Date.now() - 1 }, { advanced: true });
    assert.equal(expired.window.cms89Privacy.visitor(), null);
    assert.deepEqual(JSON.parse(expired.localStorage.getItem(storageKey)), { renew: true });
    assert.equal(expired.document.querySelector('dialog').open, true);
    expired.document.querySelector('[data-accept]').click();
    assert.notEqual(expired.window.cms89Privacy.visitor(), saved.visitor);
    expired.window.close();

    const changed = page({ ...saved, revision: 'previous', expires: Date.now() - 1 });
    assert.deepEqual(JSON.parse(changed.localStorage.getItem(storageKey)), { renew: true });
    assert.equal(changed.window.cms89Privacy.visitor(), null);
    changed.window.close();
});

test('other modes and denied or unavailable storage never issue a persistent browser ID', () => {
    for (const options of [{}, { advanced: true }, { advanced: true, blocked: true }]) {
        const { window, document, localStorage } = page(null, options);
        const reject = options.advanced && !options.blocked;
        document.querySelector(reject ? '[data-reject]' : '[data-accept]').click();
        assert.equal(window.cms89Privacy.visitor(), null);
        assert.equal(JSON.parse(localStorage.getItem(storageKey))?.visitor, undefined);
        window.close();
    }
});

test('renewing an expired analytics grant works before and during the dialog, even for the same choices', () => {
    for (const expireWhileOpen of [false, true]) {
        let time = Date.now();
        const saved = {
            revision: 'v1',
            allowed: ['analytics', 'functional'],
            visitor: 'a'.repeat(32),
            expires: time + 1000,
        };
        const { document, localStorage, window } = page(saved, { advanced: true, now: () => time });
        if (!expireWhileOpen) time += 2000;
        document.querySelector('[data-open]').click();
        assert.equal(document.querySelector('input').checked, expireWhileOpen);
        if (expireWhileOpen) time += 2000;
        document.querySelector('[data-accept]').click();
        const renewed = JSON.parse(localStorage.getItem(storageKey));
        assert.deepEqual(renewed.allowed, ['analytics', 'functional']);
        assert.match(renewed.visitor, /^[a-f0-9]{32}$/);
        assert.notEqual(renewed.visitor, saved.visitor);
        assert.equal(renewed.expires, time + 90 * 86400000);
        assert.equal(window.cms89Privacy.visitor(), renewed.visitor);
        window.close();
    }
});

test('a remote refusal still takes precedence when the old grant expires in an open dialog', () => {
    let time = Date.now();
    const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
    const { document, localStorage, window } = page(saved, { advanced: true, now: () => time });
    document.querySelector('[data-open]').click();
    time += 2000;
    localStorage.setItem(storageKey, JSON.stringify({ revision: 'v1', allowed: [] }));
    document.querySelector('[data-accept]').click();
    assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)).allowed, []);
    assert.equal(window.cms89Privacy.visitor(), null);
    window.close();
});

test('a change detected while marking expiry prevents a stale form overwriting another tab', () => {
    for (const legacy of [false, true]) {
        let time = Date.now();
        const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
        const { document, localStorage, window, context } = page(saved, { advanced: true, now: () => time });
        document.querySelector('[data-open]').click();
        time = saved.expires;
        if (legacy) localStorage.removeItem(storageKey);

        const refusal = { revision: 'v1', allowed: [] };
        let reads = 0;
        let writes = 0;
        context.localStorage = {
            getItem(key) {
                if (++reads === 2) localStorage.setItem(storageKey, JSON.stringify(refusal));
                return localStorage.getItem(key);
            },
            setItem(key, value) {
                writes++;
                localStorage.setItem(key, value);
            },
        };
        document.querySelector('[data-save]').click();
        assert.equal(writes, 0);
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), refusal);
        assert.equal(window.cms89Privacy.visitor(), null);
        window.close();
    }
});

test('a concurrent renewal with the same categories cannot grant extras from an older dialog', () => {
    for (const queued of [true, false]) {
        let time = Date.now();
        const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
        const { document, localStorage, window } = page(saved, { advanced: true, now: () => time });
        document.querySelector('[data-open]').click();
        time += 2000;
        const renewal = { ...saved, visitor: 'b'.repeat(32), expires: time + 90000 };
        localStorage.setItem(storageKey, JSON.stringify(renewal));
        if (!queued) window.dispatchEvent(Object.assign(new window.Event('storage'), { key: storageKey }));
        document.querySelector('[data-accept]').click();
        assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), renewal);
        assert.equal(document.head.textContent.includes('window.optional'), false);
        window.close();
    }
});

test('failed cleanup cannot turn an expired grant into a refusal or reuse its ID', () => {
    for (const writable of [true, false]) {
        let time = Date.now();
        const saved = { revision: 'v1', allowed: ['analytics'], visitor: 'a'.repeat(32), expires: time + 1000 };
        const { document, localStorage, window, context } = page(saved, { advanced: true, now: () => time });
        const blocked = () => {
            throw new Error('Storage unavailable');
        };
        context.localStorage = {
            getItem: localStorage.getItem.bind(localStorage),
            setItem: writable ? localStorage.setItem.bind(localStorage) : blocked,
            removeItem: blocked,
        };
        time += 2000;
        document.querySelector('[data-open]').click();
        document.querySelector('[data-accept]').click();
        assert.equal(window.cms89Privacy.allows('functional'), true);
        const id = window.cms89Privacy.visitor();
        if (writable) {
            assert.match(id, /^[a-f0-9]{32}$/);
            assert.notEqual(id, saved.visitor);
        } else {
            assert.equal(id, null);
            assert.equal(document.querySelector('[role=alert]').hidden, false);
        }
        window.close();
    }
});
