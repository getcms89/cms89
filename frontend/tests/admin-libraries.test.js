import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const source = readFileSync(new URL('../../packages/cms/public/cms.js', import.meta.url), 'utf8');
function userDirectory(t, search = '') {
    const window = new Window({ url: 'https://cms.test/admin/users' });
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML = `<section data-library data-library-singular="user" data-library-plural="users">
        <div class="js-only" hidden><input type="search" data-library-search value="${search}">
            <button type="button" data-library-filter="all">All users</button>
            <button type="button" data-library-filter="active">Active</button>
            <button type="button" data-library-filter="inactive">Inactive</button>
        </div>
        <div class="table-wrap"><table><tbody>
            <tr data-library-row data-library-status="active" data-library-search-text="alice alice@example.test Alice Administrator"><td>Alice</td></tr>
            <tr data-library-row data-library-status="inactive" data-library-search-text="bob bob@example.test Bob Editor"><td>Bob</td></tr>
        </tbody></table></div>
        <div data-no-results hidden><button data-clear-filters>Clear filters</button></div>
        <span data-result-count role="status"></span>
    </section>`;
    new Function('window', 'document', source)(window, document);
    const rows = Array.from(document.querySelectorAll('[data-library-row]'));
    return { window, document, rows, search: document.querySelector('[data-library-search]') };
}

test('users combine role search and account status with an accessible result count', (t) => {
    const ui = userDirectory(t);
    assert.equal(ui.document.querySelector('.js-only').hidden, false);
    assert.equal(ui.document.querySelector('[role="status"]').textContent, '2 users');
    ui.search.value = 'EDITOR';
    ui.search.dispatchEvent(new ui.window.Event('input'));
    assert.deepEqual(
        ui.rows.map((row) => row.hidden),
        [true, false],
    );
    assert.equal(ui.document.querySelector('[role="status"]').textContent, '1 of 2 users');
    const active = ui.document.querySelector('[data-library-filter="active"]');
    active.click();
    assert.deepEqual(
        ui.rows.map((row) => row.hidden),
        [true, true],
    );
    assert.equal(ui.document.querySelector('[data-no-results]').hidden, false);
    assert.equal(ui.document.querySelector('.table-wrap').hidden, true);
    assert.equal(active.getAttribute('aria-pressed'), 'true');
    ui.document.querySelector('[data-clear-filters]').click();
    assert.equal(ui.search.value, '');
    assert.equal(ui.document.activeElement, ui.search);
    assert.deepEqual(
        ui.rows.map((row) => row.hidden),
        [false, false],
    );
    assert.equal(ui.document.querySelector('[data-no-results]').hidden, true);
    assert.equal(ui.document.querySelector('.table-wrap').hidden, false);
    assert.equal(ui.document.querySelector('[data-library-filter="all"]').getAttribute('aria-pressed'), 'true');
});

test('a restored search filters the user directory when it opens', (t) => {
    const ui = userDirectory(t, 'alice@example.test');
    assert.deepEqual(
        ui.rows.map((row) => row.hidden),
        [false, true],
    );
});

test('live server searches keep focus and ignore an older response', async (t) => {
    const window = new Window({ url: 'https://cms.test/admin/posts?status=draft&page=2' });
    t.after(() => window.close());
    const { document } = window;
    function markup(label, includeResult = true) {
        return (
            '<section data-server-library data-library-create-url="/admin/editor/posts/new?back%5Bq%5D=' +
            encodeURIComponent(label) +
            '">' +
            '<a data-library-edit-blog href="/admin/editor/pages/blog?back%5Bq%5D=' +
            encodeURIComponent(label) +
            '">Edit blog page</a>' +
            '<nav data-library-status-links><a data-library-filter="draft" href="/admin/posts?status=draft">Drafts <span>' +
            label +
            '</span></a></nav>' +
            '<form id="library-query" method="get" action="https://cms.test/admin/posts" data-library-query><input type="hidden" name="status" value="draft"><input name="q" type="search" data-library-search></form>' +
            '<select name="category" form="library-query"><option value="">All categories</option><option value="energy">Energy</option></select>' +
            '<a data-library-reset hidden>Clear filters</a>' +
            '<div data-library-results>' +
            (includeResult ? '<a data-library-focus="example" href="/admin/editor/posts/example">Example</a>' : '') +
            '</div>' +
            '<span role="status" data-result-count>' +
            label +
            '</span><div data-library-pagination hidden></div></section>'
        );
    }
    document.body.innerHTML =
        '<main><a data-library-create href="/admin/editor/posts/new">Write a post</a>' + markup('original') + '</main>';
    let scheduled;
    const requests = [];
    const fetch = (url, options) => new Promise((resolve) => requests.push({ url, options, resolve }));
    const history = {
        state: null,
        replaceState(_state, _title, url) {
            this.url = String(url);
        },
    };
    new Function(
        'window',
        'document',
        'fetch',
        'FormData',
        'DOMParser',
        'history',
        'setTimeout',
        'clearTimeout',
        source,
    )(
        window,
        document,
        fetch,
        window.FormData,
        window.DOMParser,
        history,
        (callback) => {
            scheduled = callback;
        },
        () => {},
    );
    const search = document.querySelector('[data-library-search]');
    const status = document.querySelector('[data-result-count]');
    const filter = document.querySelector('[data-library-filter]');
    search.focus();
    const type = (value) => {
        search.value = value;
        search.dispatchEvent(new window.Event('input'));
        return scheduled();
    };
    const first = type('old');
    const second = type('new');
    assert.equal(requests[0].options.signal.aborted, true);
    assert.equal(requests[1].options.headers['X-Requested-With'], 'XMLHttpRequest');
    assert.equal(requests[1].url.searchParams.get('status'), 'draft');
    assert.equal(requests[1].url.searchParams.has('page'), false);
    filter.focus();
    requests[1].resolve({ ok: true, text: async () => markup('new matches') });
    await second;
    requests[0].resolve({ ok: true, text: async () => markup('old matches') });
    await first;
    assert.equal(document.activeElement, filter);
    assert.equal(
        new URL(document.querySelector('[data-library-create]').href).searchParams.get('back[q]'),
        'new matches',
    );
    assert.equal(
        new URL(document.querySelector('[data-library-edit-blog]').href).searchParams.get('back[q]'),
        'new matches',
    );
    assert.equal(filter.textContent.trim(), 'Drafts new matches');
    assert.equal(document.querySelector('[role="status"]'), status);
    assert.equal(status.textContent, 'new matches');
    assert.equal(new URL(history.url).searchParams.get('q'), 'new');

    const keepResult = type('example');
    const result = document.querySelector('[data-library-focus="example"]');
    result.focus();
    requests[2].resolve({ ok: true, text: async () => markup('1 post') });
    await keepResult;
    assert.notEqual(document.activeElement, result);
    assert.equal(document.activeElement.dataset.libraryFocus, 'example');

    const removeResult = type('no-match');
    requests[3].resolve({ ok: true, text: async () => markup('0 posts', false) });
    await removeResult;
    assert.equal(document.activeElement, search);
    assert.equal(status.textContent, '0 posts');

    const category = document.querySelector('[name="category"]');
    category.value = 'energy';
    category.dispatchEvent(new window.Event('change'));
    const selected = scheduled();
    assert.equal(requests[4].url.searchParams.get('category'), 'energy');
    filter.addEventListener('click', (event) => event.preventDefault());
    filter.click();
    assert.equal(new URL(filter.href).searchParams.get('category'), 'energy');
    requests[4].resolve({ ok: true, text: async () => markup('1 post') });
    await selected;
    assert.equal(document.querySelector('[data-library-reset]').hidden, false);
    const results = document.querySelector('[data-library-results]');
    results.innerHTML =
        '<details class="library-actions-menu" open><summary>More</summary><button>Unpublish</button></details>';
    const menu = results.querySelector('details');
    menu.querySelector('button').dispatchEvent(new window.KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));
    assert.equal(menu.open, false);
    assert.equal(document.activeElement, menu.querySelector('summary'));
    menu.open = true;
    search.click();
    assert.equal(menu.open, false);
});
