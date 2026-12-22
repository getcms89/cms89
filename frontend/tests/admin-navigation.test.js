import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const source = readFileSync(new URL('../../packages/cms/public/cms.js', import.meta.url), 'utf8');

test('settings warn about restored edits, allow their own save, and resume guarding on return', (t) => {
    const window = new Window({ url: 'https://cms.test/admin/plugins/contact-form' });
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML =
        '<form data-admin-unsaved><input name="heading" value="Contact"><button>Save</button></form><form id="another"><button>Test</button></form>';
    const form = document.querySelector('[data-admin-unsaved]');
    const field = form.elements.heading;
    field.value = 'A browser-restored edit';
    new Function('window', 'document', source)(window, document);
    const warnsBeforeLeaving = () => {
        const event = new window.Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        return event.defaultPrevented;
    };
    const submit = (target) => target.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

    assert.equal(warnsBeforeLeaving(), true);
    submit(document.querySelector('#another'));
    assert.equal(warnsBeforeLeaving(), true);
    submit(form);
    assert.equal(warnsBeforeLeaving(), false);
    window.dispatchEvent(new window.Event('pageshow'));
    assert.equal(warnsBeforeLeaving(), true);
    field.value = 'Contact';
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
    assert.equal(warnsBeforeLeaving(), false);
});

test('compact workspace navigation remembers its own choice without opening the phone menu', (t) => {
    const { document, window, toggle } = setup(t);
    const compact = document.querySelector('[data-compact-navigation]');
    compact.click();
    assert.equal(document.documentElement.classList.contains('compact-navigation'), true);
    assert.equal(compact.getAttribute('aria-pressed'), 'true');
    assert.equal(window.localStorage.getItem('cms89.compactNavigation'), '1');
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    compact.click();
    assert.equal(document.documentElement.classList.contains('compact-navigation'), false);
});

function setup(t) {
    const window = new Window({ url: 'https://cms.test/admin', width: 390, height: 844 });
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML = [
        '<header class="workspace-header"><a class="brand" href="/admin">CMS89</a>',
        '<button type="button" class="sidebar-toggle" data-sidebar-toggle="workspace-sidebar" hidden aria-expanded="false" aria-controls="workspace-sidebar workspace-navigation extension-navigation workspace-account">Menu</button>',
        '<aside class="sidebar" id="workspace-sidebar">',
        '<button hidden data-compact-navigation>Compact navigation</button>',
        '<nav id="workspace-navigation" aria-label="Editorial"><a class="sidebar-link" href="/admin/pages" aria-current="page">Pages</a></nav>',
        '<nav id="extension-navigation" aria-label="Extensions"><a class="sidebar-link" href="/admin/plugins">Plugins</a></nav>',
        '<details id="workspace-account" data-workspace-account><summary>Administrator</summary><a class="sidebar-link" href="/account">My account</a></details></aside>',
        '<details data-review-menu><summary>Needs review</summary><div class="attention-menu-panel"><a href="/admin/comments">Comments</a></div></details>',
        '</header><main><a href="/admin/editor/new">Create page</a></main>',
    ].join('');
    new Function('window', 'document', source)(window, document);
    // Initialize Happy DOM's media-query change tracking for the starting viewport.
    window.dispatchEvent(new window.Event('resize'));
    return {
        window,
        document,
        sidebar: document.querySelector('.sidebar'),
        toggle: document.querySelector('[data-sidebar-toggle]'),
    };
}

test('mobile menu opens and closes with accessible expanded state', (t) => {
    const ui = setup(t);
    assert.equal(ui.sidebar.classList.contains('is-collapsible'), true);
    assert.equal(ui.toggle.hidden, false);
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    ui.toggle.click();
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(ui.sidebar.classList.contains('is-expanded'), true);
    ui.toggle.click();
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(ui.sidebar.classList.contains('is-expanded'), false);
});

test('Escape closes the mobile menu and returns focus to its toggle', (t) => {
    const ui = setup(t);
    ui.toggle.click();
    const link = ui.document.querySelector('#workspace-navigation a');
    link.focus();
    const escape = new ui.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    link.dispatchEvent(escape);
    assert.equal(escape.defaultPrevented, true);
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(ui.document.activeElement, ui.toggle);
    link.focus();
    link.dispatchEvent(new ui.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(ui.document.activeElement, link);
});

test('changing between desktop and mobile resets the expanded menu', (t) => {
    const ui = setup(t);
    ui.toggle.click();
    ui.window.happyDOM.setViewport({ width: 1200, height: 844 });
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(ui.sidebar.classList.contains('is-expanded'), false);
});

test('Tabbing away and pressing outside dismisses the mobile menu without moving focus', (t) => {
    const ui = setup(t);
    const create = ui.document.querySelector('main a');
    ui.toggle.focus();
    ui.toggle.click();
    assert.equal(ui.document.activeElement, ui.toggle);
    ui.sidebar.querySelector('a').focus();
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'true');
    create.focus();
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(ui.document.activeElement, create);
    ui.toggle.click();
    create.dispatchEvent(new ui.window.Event('pointerdown', { bubbles: true }));
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
});

test('Escape dismisses account actions before dismissing the mobile menu', (t) => {
    const ui = setup(t);
    const account = ui.document.querySelector('[data-workspace-account]');
    ui.toggle.click();
    account.open = true;
    account.querySelector('a').focus();
    const escape = () => new ui.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    ui.document.activeElement.dispatchEvent(escape());
    assert.equal(account.open, false);
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(ui.document.activeElement, account.querySelector('summary'));
    ui.document.activeElement.dispatchEvent(escape());
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(ui.document.activeElement, ui.toggle);
});

test('Moving to the review control dismisses navigation and Escape restores the review summary', (t) => {
    const ui = setup(t);
    const review = ui.document.querySelector('[data-review-menu]');
    ui.toggle.click();
    review.querySelector('summary').focus();
    assert.equal(ui.toggle.getAttribute('aria-expanded'), 'false');
    review.open = true;
    const queue = review.querySelector('a');
    queue.focus();
    queue.dispatchEvent(new ui.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    assert.equal(review.open, false);
    assert.equal(ui.document.activeElement, review.querySelector('summary'));
});
