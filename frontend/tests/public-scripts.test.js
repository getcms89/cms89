import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { Window } from 'happy-dom';

const script = (path) => readFileSync(new URL('../../packages/' + path, import.meta.url), 'utf8');

const storageKey = 'cms89.privacy:/';
function page(saved = null, { scope = '', defer = false, blocked = false, advanced = false, now = Date.now } = {}) {
    const window = new Window({
        url: 'https://cms.test/about',
        settings: { disableJavaScriptFileLoading: true, disableJavaScriptEvaluation: true },
    });
    const { document, localStorage } = window;
    document.body.innerHTML =
        '<div class="cms-privacy" data-privacy="v1"><button data-open hidden></button><p role="alert" hidden></p><dialog><input type="checkbox" value="analytics"><input type="checkbox" value="functional"><button data-reject></button><button data-save></button><button data-accept></button></dialog><script></script></div>';
    let reloads = 0;
    const context = {
        Date: { now },
        window,
        document,
        localStorage: blocked ? null : localStorage,
        location: { reload: () => reloads++ },
        Event: window.Event,
        CustomEvent: window.CustomEvent,
    };
    if (saved) localStorage.setItem(storageKey, JSON.stringify(saved));
    const loader = document.createElement('script');
    loader.dataset.revision = 'v1';
    loader.dataset.scope = scope;
    if (advanced) loader.dataset.visitors = 'true';
    loader.dataset.scripts = JSON.stringify([
        { category: 'essential', javascript: 'window.always=true' },
        { category: 'analytics', src: '/bundles/test/load.js', options: { provider: 'google' } },
        { category: 'functional', javascript: 'window.optional=true' },
    ]);
    document.head.append(loader);
    Object.defineProperty(document, 'currentScript', { value: loader, configurable: true });
    runInNewContext(script('cms/public/privacy.js'), context);
    const placement = () => runInNewContext(script('cms/public/public-scripts.js'), context);
    placement();
    const ready = () => document.dispatchEvent(new window.Event('DOMContentLoaded'));
    if (!defer) ready();
    return { window, document, localStorage, context, ready, placement, reloads: () => reloads };
}

test('fresh page runs only essential scripts until visitor allows a category, then supports withdrawal', () => {
    const { window, document, localStorage, reloads } = page();
    assert.equal(document.querySelector('dialog').open, true);
    assert.equal(document.querySelector('head script').textContent, 'window.always=true');
    assert.equal(document.querySelector('script[src]'), null);
    document.querySelector('input').checked = true;
    document.querySelector('[data-save]').click();
    assert.equal(document.querySelectorAll('head script').length, 3);
    assert.equal(document.querySelector('head script[src]').dataset.options, '{"provider":"google"}');
    let withdrawn = false;
    document.addEventListener('cms89:withdraw', () => {
        withdrawn = true;
    });
    document.querySelector('[data-open]').click();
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

test('revoking consent with a failed storage write removes the old grant before reloading', () => {
    const { window, document, context, localStorage, reloads } = page({ revision: 'v1', allowed: ['analytics'] });
    context.localStorage = {
        getItem: (key) => localStorage.getItem(key),
        setItem: () => {
            throw new Error('Storage quota reached');
        },
        removeItem: (key) => localStorage.removeItem(key),
    };
    document.querySelector('[data-open]').click();
    document.querySelector('[data-reject]').click();
    assert.equal(localStorage.getItem(storageKey), null);
    assert.equal(reloads(), 1);
    window.close();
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
    assert.equal(expired.localStorage.getItem(storageKey), null);
    assert.equal(expired.document.querySelector('dialog').open, true);
    expired.document.querySelector('[data-accept]').click();
    assert.notEqual(expired.window.cms89Privacy.visitor(), saved.visitor);
    expired.window.close();

    const changed = page({ ...saved, revision: 'previous', expires: Date.now() - 1 });
    assert.equal(changed.localStorage.getItem(storageKey), null);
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
