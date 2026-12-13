import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
const source = readFileSync(new URL('../../packages/cms/public/theme-preview.js', import.meta.url), 'utf8');

function setup(t, preview = true, prefix = '', sidebar = '', area = '') {
    const window = new Window({
        url:
            'https://cms.test' +
            prefix +
            '/?theme_preview=editorial' +
            (sidebar ? '&sidebar_preview=' + encodeURIComponent(sidebar) : '') +
            (area ? '&sidebar_area=' + encodeURIComponent(area) : ''),
    });
    const { document } = window;
    if (preview) document.body.dataset.themePreview = 'editorial';
    document.body.dataset.basePath = prefix;
    document.body.innerHTML =
        '<a id="rss" type="application/rss+xml" href="/blog/tag/energy/feed.xml">RSS</a>' +
        '<a id="page" href="' +
        prefix +
        '/about?x=1#intro">About</a><a id="post" href="' +
        prefix +
        '/blog/post">Post</a><a id="external" href="https://elsewhere.test/about">Elsewhere</a><a id="admin" href="' +
        prefix +
        '/admin/appearance">Admin</a><a id="account" href="' +
        prefix +
        '/account">Account</a><a id="exit" data-exit-theme-preview href="' +
        prefix +
        '/">Exit</a><form><input name="name"><button>Submit</button></form>';
    new Function('window', 'document', source)(window, document);
    t.after(() => window.close());
    return { window, document };
}
test('preview navigation keeps its theme while preserving queries and fragments', (t) => {
    const { document } = setup(t);
    assert.equal(document.querySelector('#page').getAttribute('href'), '/about?x=1&theme_preview=editorial#intro');
    assert.equal(document.querySelector('#post').getAttribute('href'), '/blog/post?theme_preview=editorial');
    for (const [id, url] of [
        ['external', 'https://elsewhere.test/about'],
        ['admin', '/admin/appearance'],
        ['account', '/account'],
        ['rss', '/blog/tag/energy/feed.xml'],
        ['exit', '/'],
    ])
        assert.equal(document.querySelector('#' + id).getAttribute('href'), url);
});
test('preview disables forms and cancels even synthetic submission', (t) => {
    const { window, document } = setup(t);
    assert.equal(document.querySelector('input').disabled, true);
    assert.equal(document.querySelector('button').disabled, true);
    assert.equal(
        document.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })),
        false,
    );
});
test('ordinary public pages keep links and forms unchanged', (t) => {
    const { document } = setup(t, false);
    assert.equal(document.querySelector('#page').getAttribute('href'), '/about?x=1#intro');
    assert.equal(document.querySelector('input').disabled, false);
});
test('preview navigation supports a CMS installed under a path prefix', (t) => {
    const { document } = setup(t, true, '/cms');
    assert.equal(document.querySelector('#page').getAttribute('href'), '/cms/about?x=1&theme_preview=editorial#intro');
    assert.equal(document.querySelector('#admin').getAttribute('href'), '/cms/admin/appearance');
});

test('full-size preview can return to its design or exit to the same public page', (t) => {
    const window = new Window({
        url: 'https://cms.test/cms/about?lang=en&theme_preview=editorial&sidebar_preview=area&sidebar_area=mainSidebar#intro',
    });
    t.after(() => window.close());
    const { document } = window;
    document.body.dataset.themePreview = 'editorial';
    document.body.dataset.basePath = '/cms';
    document.body.innerHTML =
        '<a id="customize" data-theme-preview-navigation href="/cms/admin/appearance/editorial/design">Customize</a><a id="exit" data-theme-preview-navigation data-exit-theme-preview href="/cms/">Exit</a><a id="workspace" data-theme-preview-navigation href="/cms/admin">Workspace</a>';
    new Function('window', 'document', source)(window, document);
    assert.equal(document.querySelector('#customize').hidden, false);
    assert.equal(document.querySelector('#customize').getAttribute('href'), '/cms/admin/appearance/editorial/design');
    assert.equal(document.querySelector('#exit').getAttribute('href'), '/cms/about?lang=en#intro');
    assert.equal(document.querySelector('#workspace').getAttribute('href'), '/cms/admin');
    window.location.hash = 'main-content';
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal(document.querySelector('#exit').getAttribute('href'), '/cms/about?lang=en#main-content');
});

test('core admin code enhances a script-disabled same-origin preview frame after navigation', (t) => {
    const parent = new Window({ url: 'https://cms.test/admin/appearance/editorial/design' });
    const child = new Window({ url: 'https://cms.test/about?theme_preview=editorial' });
    t.after(() => {
        parent.close();
        child.close();
    });
    parent.document.body.innerHTML = '<iframe data-theme-preview-frame sandbox="allow-same-origin"></iframe>';
    const frame = parent.document.querySelector('iframe');
    Object.defineProperty(frame, 'contentDocument', { value: child.document });
    Object.defineProperty(frame, 'contentWindow', { value: child });
    child.document.body.dataset.themePreview = 'editorial';
    child.document.body.innerHTML =
        '<header><a class="button site-workspace-link" data-theme-preview-navigation href="/admin">Workspace</a></header><a href="/blog/post">Post</a><a data-theme-preview-navigation href="/admin/appearance/editorial/design">Customize</a><footer><a data-theme-preview-navigation href="/admin">Workspace</a></footer><form><button>Comment</button></form>';
    new Function('window', 'document', source)(parent, parent.document);
    assert.equal(frame.sandbox.contains('allow-scripts'), false);
    assert.equal(child.document.querySelector('a').getAttribute('href'), '/blog/post?theme_preview=editorial');
    assert.equal(child.document.querySelectorAll('[data-theme-preview-navigation]').length, 0);
    assert.equal(child.document.querySelector('button').disabled, true);
    child.document.body.innerHTML = '<a href="/another">Another page</a>';
    frame.dispatchEvent(new parent.Event('load'));
    assert.equal(child.document.querySelector('a').getAttribute('href'), '/another?theme_preview=editorial');
});

function designGuard(t, restoreInputs = false) {
    const window = new Window({ url: 'https://cms.test/admin/appearance/editorial/design' });
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML = `
        <form id="publish"><button data-theme-design-publish>Activate theme</button></form>
        <p data-theme-design-save-first role="status"></p>
        <form data-theme-design-form>
            <input type="text" name="heading" value="Stories">
            <input type="checkbox" name="showTopics" checked>
            <select name="layout"><option value="plain">Plain</option><option value="reading" selected>Reading</option></select>
            <button>Save design</button>
        </form>`;
    const form = document.querySelector('[data-theme-design-form]');
    const heading = form.querySelector('[name="heading"]');
    const checkbox = form.querySelector('[name="showTopics"]');
    const layout = form.querySelector('select');
    if (restoreInputs) {
        heading.value = 'Restored unsaved heading';
        checkbox.checked = false;
        layout.value = 'plain';
    }
    new Function('window', 'document', source)(window, document);
    return {
        window,
        form,
        heading,
        checkbox,
        layout,
        publish: document.querySelector('#publish'),
        status: document.querySelector('[role="status"]'),
    };
}

test('edits disable publishing until all controls match the saved design', (t) => {
    const { window, form, heading, checkbox, layout, publish, status } = designGuard(t);
    const publishButton = publish.querySelector('button');
    assert.equal(publishButton.disabled, false);
    heading.value = 'Draft heading';
    heading.dispatchEvent(new window.Event('input', { bubbles: true }));
    assert.equal(publishButton.disabled, true);
    assert.equal(status.textContent, 'Save design first to include these edits.');
    assert.equal(form.querySelector('button').disabled, false);
    assert.equal(publish.dispatchEvent(new window.Event('submit', { cancelable: true })), false);
    checkbox.checked = false;
    checkbox.dispatchEvent(new window.Event('change', { bubbles: true }));
    layout.value = 'plain';
    layout.dispatchEvent(new window.Event('change', { bubbles: true }));
    heading.value = 'Stories';
    heading.dispatchEvent(new window.Event('input', { bubbles: true }));
    assert.equal(publishButton.disabled, true);
    checkbox.checked = true;
    layout.value = 'reading';
    layout.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.equal(publishButton.disabled, false);
    assert.equal(status.textContent, '');
});

test('browser-restored design edits are detected at initialization and on pageshow', (t) => {
    const { window, heading, checkbox, layout, publish } = designGuard(t, true);
    const publishButton = publish.querySelector('button');
    assert.equal(publishButton.disabled, true);
    heading.value = 'Stories';
    checkbox.checked = true;
    layout.value = 'reading';
    window.dispatchEvent(new window.Event('pageshow'));
    assert.equal(publishButton.disabled, false);
    heading.value = 'Another history edit';
    window.dispatchEvent(new window.Event('pageshow'));
    assert.equal(publishButton.disabled, true);
});

function previewSelector(t, saved = null) {
    const parent = new Window({ url: 'https://cms.test/admin/appearance/editorial/design' });
    t.after(() => parent.close());
    parent.document.body.innerHTML =
        '<select data-theme-preview-target><option data-preview-id="home" value="/?theme_preview=editorial">Home</option><option data-preview-id="post-a" value="/blog/a-story?theme_preview=editorial">A story</option></select><a data-theme-preview-open href="/?theme_preview=editorial">Open</a><a data-theme-preview-live href="/">View live</a><iframe data-theme-preview-frame></iframe>';
    const frame = parent.document.querySelector('iframe');
    let url = 'https://cms.test/?theme_preview=editorial';
    Object.defineProperty(frame, 'src', {
        get: () => url,
        set: (value) => {
            url = value;
        },
    });
    Object.defineProperty(frame, 'contentDocument', { value: null });
    if (saved) parent.sessionStorage.setItem('cms89:theme-preview:editorial', saved);
    new Function('window', 'document', source)(parent, parent.document);
    return {
        parent,
        frame,
        selector: parent.document.querySelector('select'),
        link: parent.document.querySelector('a'),
    };
}
test('Appearance preview selector switches to a published post and updates Open preview', (t) => {
    const { parent, frame, selector, link } = previewSelector(t);
    selector.value = '/blog/a-story?theme_preview=editorial';
    selector.dispatchEvent(new parent.Event('change'));
    assert.equal(frame.src, 'https://cms.test/blog/a-story?theme_preview=editorial');
    assert.equal(link.href, frame.src);
    assert.equal(parent.document.querySelector('[data-theme-preview-live]').getAttribute('href'), '/blog/a-story');
    assert.equal(parent.sessionStorage.getItem('cms89:theme-preview:editorial'), 'post-a');
});
test('saved Appearance preview selection survives design reload and missing targets return home', (t) => {
    const restored = previewSelector(t, 'post-a');
    assert.equal(restored.frame.src, 'https://cms.test/blog/a-story?theme_preview=editorial');
    const removed = previewSelector(t, 'deleted-post');
    assert.equal(removed.frame.src, 'https://cms.test/?theme_preview=editorial');
    assert.equal(removed.selector.selectedOptions[0].dataset.previewId, 'home');
});

function viewportPreview(t, saved = null) {
    const window = new Window({ url: 'https://cms.test/admin/appearance/atlas/design' });
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML =
        '<div data-theme-preview-devices hidden><select data-theme-preview-device><option value="desktop">Desktop</option><option value="tablet">Tablet</option><option value="mobile">Mobile</option></select><span data-theme-preview-size></span></div><div data-theme-preview-stage><iframe src="/?theme_preview=atlas" data-theme-preview-frame sandbox="allow-same-origin"></iframe></div>';
    const stage = document.querySelector('[data-theme-preview-stage]');
    let width = 600,
        observer;
    Object.defineProperty(stage, 'clientWidth', { get: () => width });
    window.ResizeObserver = class {
        constructor(callback) {
            observer = callback;
        }
        observe() {}
    };
    if (saved) window.sessionStorage.setItem('cms89:theme-preview-size:atlas', saved);
    const frame = document.querySelector('iframe');
    Object.defineProperty(frame, 'contentDocument', { value: null });
    new Function('window', 'document', source)(window, document);
    const selector = document.querySelector('[data-theme-preview-device]');
    return {
        window,
        document,
        stage,
        frame,
        selector,
        resize: (value) => {
            width = value;
            observer();
        },
    };
}
test('desktop preview keeps a real desktop width while fitting its panel', (t) => {
    const ui = viewportPreview(t);
    assert.equal(ui.document.querySelector('[data-theme-preview-devices]').hidden, false);
    assert.equal(ui.frame.style.width, '1440px');
    assert.equal(ui.frame.style.transform, 'scale(' + 600 / 1440 + ')');
    assert.equal(ui.stage.style.height, '400px');
    assert.match(ui.document.querySelector('[data-theme-preview-size]').textContent, /1440 px.*fitted/);
    assert.equal(ui.frame.sandbox.contains('allow-scripts'), false);
});
test('screen-size selection changes the iframe viewport and survives a design reload', (t) => {
    const ui = viewportPreview(t);
    ui.selector.value = 'mobile';
    ui.selector.dispatchEvent(new ui.window.Event('change'));
    assert.equal(ui.frame.style.width, '390px');
    assert.equal(ui.frame.style.transform, 'scale(1)');
    assert.equal(ui.frame.style.left, '105px');
    assert.equal(ui.window.sessionStorage.getItem('cms89:theme-preview-size:atlas'), 'mobile');
    const restored = viewportPreview(t, 'tablet');
    assert.equal(restored.frame.style.width, '820px');
});
test('resizing the panel refits the viewport and unknown saved screen sizes are ignored', (t) => {
    const ui = viewportPreview(t, 'untrusted');
    assert.equal(ui.selector.value, 'desktop');
    ui.resize(360);
    assert.equal(ui.frame.style.width, '1440px');
    assert.equal(ui.frame.style.transform, 'scale(0.25)');
    assert.equal(ui.stage.style.height, '240px');
    ui.selector.value = 'mobile';
    ui.selector.dispatchEvent(new ui.window.Event('change'));
    assert.equal(ui.frame.style.width, '390px');
    assert.ok(Number.parseFloat(ui.stage.style.height) <= 720);
});

test('a sidebar preview remains selected across public navigation without leaking to exits', (t) => {
    const id = 'b'.repeat(32);
    const { document } = setup(t, true, '', id);
    assert.equal(
        document.querySelector('#page').getAttribute('href'),
        '/about?x=1&theme_preview=editorial&sidebar_preview=' + id + '#intro',
    );
    assert.equal(
        document.querySelector('#post').getAttribute('href'),
        '/blog/post?theme_preview=editorial&sidebar_preview=' + id,
    );
    assert.equal(document.querySelector('#admin').getAttribute('href'), '/admin/appearance');
    assert.equal(document.querySelector('#exit').getAttribute('href'), '/');
});
test('default-area previews survive navigation and malformed sidebar preview values are dropped', (t) => {
    const area = setup(t, true, '/cms', 'area');
    assert.equal(
        area.document.querySelector('#post').getAttribute('href'),
        '/cms/blog/post?theme_preview=editorial&sidebar_preview=area',
    );
    const malformed = setup(t, true, '', 'unexpected');
    assert.equal(malformed.document.querySelector('#post').getAttribute('href'), '/blog/post?theme_preview=editorial');
});
test('sidebar preview target selection keeps the same arrangement on another published page', (t) => {
    const parent = new Window({ url: 'https://cms.test/admin/appearance/editorial/areas' });
    t.after(() => parent.close());
    const id = 'b'.repeat(32);
    parent.document.body.innerHTML =
        '<select data-theme-preview-target><option data-preview-id="home" value="/?theme_preview=editorial">Home</option><option data-preview-id="post-a" value="/blog/a-story?theme_preview=editorial">Story</option></select><a data-theme-preview-open>Open</a><iframe data-theme-preview-frame></iframe>';
    const frame = parent.document.querySelector('iframe');
    let url = 'https://cms.test/?theme_preview=editorial&sidebar_preview=' + id;
    Object.defineProperty(frame, 'src', {
        get: () => url,
        set: (value) => {
            url = value;
        },
    });
    Object.defineProperty(frame, 'contentDocument', { value: null });
    new Function('window', 'document', source)(parent, parent.document);
    const selector = parent.document.querySelector('select');
    selector.value = '/blog/a-story?theme_preview=editorial';
    selector.dispatchEvent(new parent.Event('change'));
    assert.equal(frame.src, 'https://cms.test/blog/a-story?theme_preview=editorial&sidebar_preview=' + id);
    assert.equal(parent.document.querySelector('a').href, frame.src);
});

test('region-scoped previews keep that region across navigation and ignore malformed scopes', (t) => {
    const scoped = setup(t, true, '', 'area', 'navigationRail');
    assert.equal(
        scoped.document.querySelector('#page').getAttribute('href'),
        '/about?x=1&theme_preview=editorial&sidebar_preview=area&sidebar_area=navigationRail#intro',
    );
    assert.equal(scoped.document.querySelector('#admin').getAttribute('href'), '/admin/appearance');
    const malformed = setup(t, true, '', 'area', '../wrong');
    assert.equal(malformed.document.querySelector('#post').getAttribute('href'), '/blog/post?theme_preview=editorial');
});
test('changing the preview page preserves the selected sidebar region', (t) => {
    const parent = new Window({ url: 'https://cms.test/admin/appearance/editorial/areas' });
    t.after(() => parent.close());
    parent.document.body.innerHTML =
        '<select data-theme-preview-target><option data-preview-id="home" value="/?theme_preview=editorial">Home</option><option data-preview-id="post-a" value="/blog/a-story?theme_preview=editorial">Story</option></select><a data-theme-preview-open>Open</a><iframe data-theme-preview-frame></iframe>';
    const frame = parent.document.querySelector('iframe');
    let url = 'https://cms.test/?theme_preview=editorial&sidebar_preview=area&sidebar_area=navigationRail';
    Object.defineProperty(frame, 'src', {
        get: () => url,
        set: (value) => {
            url = value;
        },
    });
    Object.defineProperty(frame, 'contentDocument', { value: null });
    new Function('window', 'document', source)(parent, parent.document);
    const selector = parent.document.querySelector('select');
    selector.value = '/blog/a-story?theme_preview=editorial';
    selector.dispatchEvent(new parent.Event('change'));
    assert.equal(
        frame.src,
        'https://cms.test/blog/a-story?theme_preview=editorial&sidebar_preview=area&sidebar_area=navigationRail',
    );
    assert.equal(parent.document.querySelector('a').href, frame.src);
});

test('site search keeps its query, filters and selected theme/sidebar region in a prefixed preview', (t) => {
    const window = new Window({
        url: 'https://cms.test/cms/?theme_preview=mosaic&sidebar_preview=area&sidebar_area=navigationRail',
    });
    t.after(() => window.close());
    const { document } = window;
    document.body.dataset.themePreview = 'mosaic';
    document.body.dataset.basePath = '/cms';
    document.body.innerHTML = '<a id="search" href="/cms/search/results?q=words&amp;type=page#results">Search</a>';
    new Function('window', 'document', source)(window, document);
    const url = new URL(document.querySelector('#search').href);
    assert.equal(url.pathname, '/cms/search/results');
    assert.equal(url.searchParams.get('q'), 'words');
    assert.equal(url.searchParams.get('type'), 'page');
    assert.equal(url.searchParams.get('theme_preview'), 'mosaic');
    assert.equal(url.searchParams.get('sidebar_preview'), 'area');
    assert.equal(url.searchParams.get('sidebar_area'), 'navigationRail');
    assert.equal(url.hash, '#results');
});

test('nested public feature routes keep theme previews without rewriting system or out-of-app links', (t) => {
    const window = new Window({ url: 'https://cms.test/cms/?theme_preview=editorial' });
    t.after(() => window.close());
    const { document } = window;
    document.body.dataset.themePreview = 'editorial';
    document.body.dataset.basePath = '/cms';
    const links = [
        ['/cms/forms/contact?from=home#message', '/cms/forms/contact?from=home&theme_preview=editorial#message'],
        ['/cms/calendar/events/2026', '/cms/calendar/events/2026?theme_preview=editorial'],
        ['/cms/admin/plugins', '/cms/admin/plugins'],
        ['/cms/login', '/cms/login'],
        ['/cms/logout', '/cms/logout'],
        ['/cms/account', '/cms/account'],
        ['/cms/reset-password/token', '/cms/reset-password/token'],
        ['/cms/media/files/example.pdf', '/cms/media/files/example.pdf'],
        ['/cms/_internal/action', '/cms/_internal/action'],
        ['/outside-cms/page', '/outside-cms/page'],
        ['/cms-other/page', '/cms-other/page'],
        ['https://elsewhere.test/forms/contact', 'https://elsewhere.test/forms/contact'],
        ['https://user:password@cms.test/cms/forms/contact', 'https://user:password@cms.test/cms/forms/contact'],
        ['javascript:alert(1)', 'javascript:alert(1)'],
    ];
    for (const [href] of links) {
        const link = document.createElement('a');
        link.setAttribute('href', href);
        document.body.append(link);
    }
    new Function('window', 'document', source)(window, document);
    [...document.querySelectorAll('a')].forEach((link, index) =>
        assert.equal(link.getAttribute('href'), links[index][1]),
    );
});
