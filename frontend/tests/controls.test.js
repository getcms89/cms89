import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
function controls(t, shell, markup, theme = null) {
    const window = new Window({ width: 1440, height: 900 });
    t.after(() => window.close());
    const styles = ['packages/cms/public/foundation.css', shell];
    if (theme) {
        const manifest = JSON.parse(read('packages/cms/themes/' + theme + '/theme.json'));
        styles.push(...manifest.styles.map((path) => 'packages/cms/themes/' + theme + '/' + path));
    }
    styles.push('packages/cms/public/controls.css');
    window.document.head.innerHTML = styles.map((path) => '<style>' + read(path) + '</style>').join('');
    window.document.body.className = theme
        ? 'public-layout theme-' + theme
        : shell === 'packages/cms/public/cms.css'
          ? 'admin-layout'
          : 'public-layout';
    window.document.body.innerHTML = markup;
    return {
        document: window.document,
        style: (selector) => window.getComputedStyle(window.document.querySelector(selector)),
    };
}

test('sign-in password visibility preserves the value and exposes the next action', (t) => {
    const window = new Window();
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML =
        '<input id="password" type="password" autocomplete="current-password">' +
        '<button type="button" hidden aria-controls="password" data-password-visibility><span>Show</span><span> password</span></button>';
    const password = document.getElementById('password');
    const toggle = document.querySelector('button');
    password.value = 'a value typed by the caller';
    new Function('document', read('packages/cms/public/sign-in.js'))(document);
    assert.equal(toggle.hidden, false);
    toggle.click();
    assert.equal(password.type, 'text');
    assert.equal(toggle.textContent, 'Hide password');
    toggle.click();
    assert.equal(password.type, 'password');
    assert.equal(password.value, 'a value typed by the caller');
    assert.equal(toggle.textContent, 'Show password');
});

test('the shared account header constrains uploaded logos and allows long site names to wrap', (t) => {
    const { style } = controls(
        t,
        'packages/cms/public/cms.css',
        '<header class="site-header"><a class="brand" href="/"><img class="site-brand-logo" width="1200" height="800"><span>Site name</span></a></header>',
    );
    const cap = parseFloat(style('.site-brand-logo').maxHeight);
    assert.ok(cap > 0 && cap <= 54);
    assert.equal(style('.brand span').overflowWrap, 'anywhere');
});

test('single selects get a visible affordance while native listboxes stay native', (t) => {
    const { style } = controls(
        t,
        'packages/cms/public/cms.css',
        '<select id="single"><option>Default</option></select>' +
            '<select id="one" size="1"><option>One</option></select>' +
            '<select id="multiple" multiple><option>Several</option></select>' +
            '<select id="list" size="4"><option>List</option></select>',
    );
    for (const id of ['single', 'one']) {
        assert.equal(style('#' + id).appearance, 'none');
        assert.match(style('#' + id).backgroundImage, /linear-gradient/);
        assert.ok(parseFloat(style('#' + id).minHeight) >= 36);
        assert.ok(parseFloat(style('#' + id).minHeight) <= 40);
        assert.notEqual(style('#' + id).borderStyle, 'none');
    }
    for (const id of ['multiple', 'list']) {
        assert.notEqual(style('#' + id).appearance, 'none');
        assert.doesNotMatch(style('#' + id).backgroundImage, /linear-gradient/);
    }
});

for (const shell of ['packages/cms/public/cms.css', 'packages/cms/public/site.css']) {
    test(shell + ' keeps choice controls compact and upload/color controls usable', (t) => {
        const { style } = controls(
            t,
            shell,
            '<input id="check" type="checkbox"><input id="radio" type="radio">' +
                '<input id="color" type="color"><input id="file" type="file">',
        );
        for (const id of ['check', 'radio']) {
            assert.ok(parseFloat(style('#' + id).width) <= 24);
            assert.ok(parseFloat(style('#' + id).height) <= 24);
            assert.ok(parseFloat(style('#' + id).minHeight) <= 24);
            assert.equal(style('#' + id).padding, '0px');
        }
        assert.notEqual(style('#color').width, '100%');
        assert.ok(parseFloat(style('#color').minHeight) >= (shell === 'packages/cms/public/cms.css' ? 36 : 44));
        assert.equal(style('#file').maxWidth, '100%');
        assert.equal(style('#file').height, 'auto');
        assert.ok(parseFloat(style('#file').padding) < 10);
    });
}

test('taxonomy editor fields keep their vertical spacing', (t) => {
    const { style } = controls(
        t,
        'packages/cms/public/cms.css',
        '<form><div class="editor-fields"><div><input></div><div><input></div></div></form>',
    );
    assert.ok(parseFloat(style('.editor-fields > div').marginBottom) > 0);
});

test('shared defaults preserve the compact admin search component', (t) => {
    const { style } = controls(
        t,
        'packages/cms/public/cms.css',
        '<label class="search-field"><input id="search" type="search"></label>',
    );
    assert.notEqual(style('#search').width, '100%');
    assert.equal(style('#search').backgroundColor, 'transparent');
    assert.equal(style('#search').borderWidth, '0px');
});

const palettes = {
    evergreen: { surface: '#f1f8e9', text: '#203c35' },
    mosaic: { surface: '#fff9ef', text: '#26211e', shell: 'mosaic-shell mosaic-site', token: '--mosaic-surface' },
};
for (const [name, palette] of Object.entries(palettes)) {
    test(name + ' maps shared controls and native options to its own palette', (t) => {
        const { document, style } = controls(
            t,
            'packages/cms/public/site.css',
            '<main id="shell" class="' +
                (palette.shell || '') +
                '">' +
                '<select id="theme-select"><option id="theme-option">Theme</option></select></main>',
            name,
        );
        // Happy DOM does not resolve color-mix(); supply a flat surface to exercise the real token cascade.
        const scope = palette.shell ? document.querySelector('#shell') : document.body;
        scope.style.setProperty(palette.token || '--theme-surface', palette.surface);
        assert.equal(style('#theme-select').color, palette.text);
        assert.equal(style('#theme-option').color, palette.text);
        assert.equal(style('#theme-select').backgroundColor, palette.field || palette.surface);
        assert.equal(style('#theme-option').backgroundColor, palette.surface);
        assert.match(style('#theme-select').backgroundImage, /linear-gradient/);
    });
}

test('Mosaic footer controls switch to its dark palette instead of inheriting the light surface', (t) => {
    const { style } = controls(
        t,
        'packages/cms/public/site.css',
        '<main class="mosaic-shell mosaic-site" style="--mosaic-surface:#fff9ef">' +
            '<div class="mosaic-footer"><select id="footer-select"><option id="footer-option">Footer</option></select></div></main>',
        'mosaic',
    );
    for (const id of ['footer-select', 'footer-option']) {
        assert.equal(style('#' + id).backgroundColor, '#292420');
        assert.equal(style('#' + id).color, '#fff6e8');
    }
    assert.match(style('#footer-select').backgroundImage, /currentColor/);
});
