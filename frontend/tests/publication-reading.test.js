import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { compileComponent, createTestDom } from './helpers/svelte.js';
const settle = () => new Promise((resolve) => setTimeout(resolve, 25));
let dom, window, publishing, reading, editor, mountPublication, mountReading, mountEditor;
const mounted = [];
function mount(create, props) {
    const target = window.document.createElement('div');
    window.document.body.append(target);
    mounted.push({ target, dispose: create(target, props) });
    return target;
}
function button(target, label) {
    return [...target.querySelectorAll('button')].find((node) => node.textContent.trim() === label);
}
function enterDate(target, value) {
    const date = target.querySelector('input[type=datetime-local]');
    date.value = value;
    date.dispatchEvent(new window.Event('input', { bubbles: true }));
}

const editorId = 'a'.repeat(32);
function editorConfig(type, page = {}) {
    const section = type === 'post' ? 'posts' : 'pages';
    return {
        contentType: type,
        page: {
            id: editorId,
            title: 'Latest draft',
            slug: 'latest-draft',
            version: 3,
            status: 'draft',
            publishedSlug: null,
            hasUnpublishedChanges: false,
            document: {
                type: 'doc',
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Draft in the editor' }] }],
                version: 1,
            },
            ...page,
        },
        csrf: 'test-csrf',
        recoveryKey: 'test:publication:' + editorId,
        listUrl: '/admin/' + section,
        publicBase: '/',
        saveUrl: '/admin/editor/api/' + section + '/' + editorId,
        editUrl: '/admin/editor/' + section + '/' + editorId,
        publicationUrl: '/admin/publishing/' + type + '/' + editorId,
        publishingTimezone: 'Europe/Paris',
    };
}
const response = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const queued = (revision, title = 'Queued draft') => ({
    at: '2030-06-01T08:00:00Z',
    status: 'scheduled',
    version: 2,
    title,
    revision,
});

before(async () => {
    publishing = await compileComponent('frontend/cms/PublicationPanel.svelte');
    reading = await compileComponent('frontend/cms/PostReadingSettings.svelte');
    editor = await compileComponent('frontend/cms/PageEditor.svelte');
    dom = createTestDom('https://cms.test/admin/editor/posts/example');
    window = dom.window;
    mountPublication = (await publishing.load()).mountComponent;
    mountReading = (await reading.load()).mountComponent;
    mountEditor = (await editor.load()).mountComponent;
});
afterEach(async () => {
    for (const item of mounted.splice(0)) {
        await item.dispose();
        item.target.remove();
    }
    window.localStorage.clear();
    window.history.replaceState({}, '', '/admin/editor/posts/example');
    await settle();
});
after(async () => {
    try {
        await dom?.cleanup();
    } finally {
        await publishing?.cleanup();
        await reading?.cleanup();
        await editor?.cleanup();
    }
});
test('scheduling flushes pending saves and sends the latest saved version', async () => {
    const calls = [],
        busy = [];
    let prepared = false;
    const target = mount(mountPublication, {
        timezone: 'Europe/Paris',
        version: 2,
        load: async () => ({ schedule: null, preview: null }),
        prepare: async () => {
            calls.push('save');
            prepared = true;
            return 3;
        },
        submit: async (data) => {
            assert.ok(prepared);
            calls.push(data);
            return { schedule: { at: '2030-06-01T08:00:00Z', status: 'scheduled', version: 3 }, preview: null };
        },
        onbusy: (value) => busy.push(value),
    });
    await settle();
    enterDate(target, '2030-06-01T10:00');
    await settle();
    button(target, 'Schedule').click();
    await settle();
    assert.deepEqual(calls, [
        'save',
        {
            action: 'schedule',
            timezone: 'Europe/Paris',
            version: 3,
            at: '2030-06-01T10:00',
            days: 7,
            scheduleRevision: null,
        },
    ]);
    assert.deepEqual(busy, [true, false]);
    assert.match(target.textContent, /Scheduled\. Your latest saved draft goes live at that time/);
    assert.equal(target.querySelector('input[type=datetime-local]').value, '2030-06-01T10:00');
});
test('a failed save prevents scheduling and leaves a useful error', async () => {
    let sent = false;
    const target = mount(mountPublication, {
        load: async () => ({ schedule: null, preview: null }),
        prepare: async () => {
            throw new Error('Resolve the edit conflict first.');
        },
        submit: async () => {
            sent = true;
        },
    });
    await settle();
    button(target, 'Create preview link').click();
    await settle();
    assert.equal(sent, false);
    assert.match(target.querySelector('[role=alert]').textContent, /edit conflict/);
    assert.equal(button(target, 'Create preview link').disabled, false);
});
test('a conflicted draft can cancel its schedule and revoke its preview without saving', async () => {
    const calls = [];
    const state = {
        preview: { id: 'one', url: 'https://cms.test/preview/one', expiresAt: '2030-06-01T08:00:00Z', version: 2 },
        schedule: queued('rev-one'),
    };
    const target = mount(mountPublication, {
        version: 3,
        draftBlocked: true,
        load: async () => ({ ...state }),
        prepare: async () => {
            throw new Error('This draft cannot be saved.');
        },
        submit: async (payload) => {
            calls.push(payload);
            if (payload.action === 'cancel') state.schedule = null;
            if (payload.action === 'revoke') state.preview = null;
            return { ...state };
        },
    });
    await settle();
    assert.equal(button(target, 'Change time').disabled, true);
    assert.equal(button(target, 'Update preview link').disabled, true);
    assert.equal(target.querySelector('input[type=url]').readOnly, true);
    button(target, 'Cancel schedule').click();
    await settle();
    button(target, 'Revoke link').click();
    await settle();
    assert.deepEqual(calls, [
        { action: 'cancel', version: 3, scheduleRevision: 'rev-one' },
        { action: 'revoke', version: 3, previewId: 'one' },
    ]);
    assert.equal(target.querySelector('input[type=url]'), null);
    assert.equal(target.querySelector('.publication-summary'), null);
});
test('paused schedules keep their original title and date while the latest draft can be rescheduled', async () => {
    const calls = [];
    const schedule = { ...queued('rev-paused'), at: '2020-05-01T08:00:00Z', status: 'paused' };
    const target = mount(mountPublication, {
        timezone: 'Europe/Paris',
        version: 3,
        changed: true,
        load: async () => ({ schedule, preview: null }),
        prepare: async () => {
            calls.push('save');
            return 4;
        },
        submit: async (payload) => {
            calls.push(payload);
            return { schedule: { ...queued('rev-next', 'Current draft'), version: 4 }, preview: null };
        },
    });
    await settle();
    const summary = target.querySelector('.publication-summary');
    assert.match(summary.textContent, /Paused.*Queued draft/s);
    assert.doesNotMatch(summary.textContent, /Saved version/);
    assert.equal(summary.querySelector('time').dateTime, schedule.at);
    assert.match(target.textContent, /A restore paused this schedule/);
    assert.equal(button(target, 'Schedule again').disabled, true);
    enterDate(target, '2030-06-01T10:00');
    await settle();
    button(target, 'Schedule again').click();
    await settle();
    assert.deepEqual(calls, [
        'save',
        {
            action: 'schedule',
            timezone: 'Europe/Paris',
            version: 4,
            at: '2030-06-01T10:00',
            days: 7,
            scheduleRevision: 'rev-paused',
        },
    ]);
    assert.match(target.querySelector('.publication-summary').textContent, /Current draft/);
});

test('a changed schedule is shown and does not retry an update or cancel automatically', async () => {
    const calls = [];
    const target = mount(mountPublication, {
        version: 2,
        changed: true,
        load: async () => ({ schedule: queued('rev-one'), preview: null }),
        prepare: async () => 3,
        submit: async (payload) => {
            calls.push(payload);
            if (payload.scheduleRevision === 'rev-one') {
                throw Object.assign(new Error('The schedule changed.'), {
                    scheduleConflict: true,
                    schedule: queued('rev-two', 'Replaced in another tab'),
                });
            }
            return { schedule: null, preview: null };
        },
    });
    await settle();
    assert.match(target.textContent, /Save your draft to include your latest changes/);
    button(target, 'Change time').click();
    await settle();
    assert.equal(calls.length, 1);
    assert.match(target.querySelector('[role=alert]').textContent, /schedule changed/);
    assert.match(target.querySelector('.publication-summary').textContent, /Replaced in another tab/);
    button(target, 'Cancel schedule').click();
    await settle();
    assert.deepEqual(
        calls.map((call) => [call.action, call.scheduleRevision]),
        [
            ['schedule', 'rev-one'],
            ['cancel', 'rev-two'],
        ],
    );
});

test('publishing a page with hidden settings requires confirmation for the current schedule', async () => {
    const config = editorConfig('page');
    window.localStorage.setItem('cms89.editor.settings', 'hidden');
    const requests = [];
    dom.install('fetch', async (url, options) => {
        assert.equal(url, config.saveUrl + '/publish');
        const data = JSON.parse(options.body);
        requests.push(data);
        if (data.scheduleRevision !== 'rev-two') {
            return response(
                {
                    code: 'schedule_conflict',
                    message: 'The schedule changed. Review the current schedule.',
                    schedule:
                        data.scheduleRevision === null ? queued('rev-one') : queued('rev-two', 'Newly queued draft'),
                },
                409,
            );
        }
        return response({ ...config.page, status: 'published', publishedSlug: config.page.slug, version: 4 });
    });
    const target = mount(mountEditor, { config });
    await settle();
    assert.equal(requests.length, 0);
    button(target, 'Publish').click();
    await settle();
    const dialog = target.querySelector('.publish-now-dialog');
    assert.equal(dialog.open, true);
    assert.match(dialog.textContent, /Queued draft.*Scheduled for/s);
    assert.match(dialog.textContent, /cancels the schedule/);
    button(dialog, 'Keep schedule').click();
    await settle();
    assert.equal(dialog.open, false);
    assert.equal(requests.length, 1);
    button(target, 'Publish now').click();
    await settle();
    button(dialog, 'Publish now and cancel schedule').click();
    await settle();
    assert.equal(dialog.open, true);
    assert.match(dialog.textContent, /Newly queued draft/);
    button(dialog, 'Publish now and cancel schedule').click();
    await settle();
    assert.equal(dialog.open, false);
    assert.deepEqual(requests, [
        { version: 3, scheduleRevision: null },
        { version: 3, scheduleRevision: 'rev-one' },
        { version: 3, scheduleRevision: 'rev-two' },
    ]);
    assert.match(target.querySelector('.editor-save-status').textContent, /Published/);
});

test('a server-provided schedule is visible with settings closed before any publish request', async () => {
    const config = editorConfig('post');
    config.initialSchedule = queued('initial', 'Existing scheduled version');
    window.localStorage.setItem('cms89.editor.settings', 'hidden');
    const requests = [];
    dom.install('fetch', async (...args) => {
        requests.push(args);
        return response({ schedule: config.initialSchedule, preview: null });
    });
    const target = mount(mountEditor, { config });
    await settle();
    assert.equal(target.querySelector('#publication'), null);
    const expectedTime = new Intl.DateTimeFormat(undefined, {
        timeZone: config.publishingTimezone,
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(config.initialSchedule.at));
    assert.equal(target.querySelector('.editor-menu-link').textContent.trim(), 'Scheduled · ' + expectedTime);
    assert.ok(button(target.querySelector('.publish-options'), 'Change schedule'));
    button(target, 'Publish now').click();
    await settle();
    assert.match(target.querySelector('.publish-now-dialog').textContent, /Existing scheduled version/);
    assert.equal(requests.length, 0);
    button(target, 'Keep schedule').click();
});

test('the arrow next to Publish opens scheduling and preview sharing on their fields', async () => {
    const config = editorConfig('page');
    window.localStorage.setItem('cms89.editor.settings', 'hidden');
    dom.install('fetch', async () => response({ schedule: null, preview: null }));
    const target = mount(mountEditor, { config });
    await settle();
    assert.equal(button(target, 'Publication'), undefined);
    const menu = target.querySelector('.publish-options');
    assert.equal(menu.querySelector('summary').getAttribute('aria-label'), 'More publishing options');
    menu.open = true;
    button(menu, 'Schedule for later').click();
    await settle();
    const panel = target.querySelector('#publication');
    assert.equal(menu.open, false);
    assert.equal(panel.querySelector('details').open, true);
    assert.equal(window.document.activeElement, panel.querySelector('input[type=datetime-local]'));
    assert.equal(window.localStorage.getItem('cms89.editor.settings'), 'hidden');
    menu.open = true;
    button(menu, 'Share a preview link').click();
    await settle();
    assert.equal(window.document.activeElement, panel.querySelector('.publication-sharing select'));
});

test('a post publication link reveals the queued update even when the settings were hidden', async () => {
    const config = editorConfig('post', { status: 'published', publishedSlug: 'latest-draft' });
    window.localStorage.setItem('cms89.editor.settings', 'hidden');
    window.history.replaceState({}, '', config.editUrl + '#publication');
    dom.install('fetch', async (url, options) => {
        assert.equal(url, config.publicationUrl);
        assert.equal(options.method, 'GET');
        return response({ schedule: queued('rev-one', 'Queued post'), preview: null });
    });
    const target = mount(mountEditor, { config });
    await settle();
    const panel = target.querySelector('#publication');
    assert.equal(panel.querySelector('details').open, true);
    assert.equal(window.localStorage.getItem('cms89.editor.settings'), 'hidden');
    assert.match(panel.textContent, /Queued post/);
    button(target, 'Publish now').click();
    await settle();
    assert.match(target.querySelector('.publish-now-dialog').textContent, /Publish this post now/);
});

test('scheduling a new page saves it before scheduling it', async () => {
    const config = editorConfig('page', { version: 0 });
    const requests = [];
    dom.install('fetch', async (url, options) => {
        const data = options.body === undefined ? null : JSON.parse(options.body);
        requests.push([url, options.method, data]);
        if (options.method === 'GET') return response({ schedule: null, preview: null });
        if (options.method === 'PUT') return response({ ...config.page, ...data, version: 1 });
        return response({ schedule: { ...queued('rev-new', 'New page'), version: 1 }, preview: null });
    });
    const target = mount(mountEditor, { config });
    await settle();
    const title = target.querySelector('.document-title');
    title.value = 'New page';
    title.dispatchEvent(new window.Event('input', { bubbles: true }));
    enterDate(target, '2030-06-01T10:00');
    await settle();
    button(target, 'Schedule').click();
    await settle();
    assert.deepEqual(
        requests.map(([url, method]) => [url, method]),
        [
            [config.publicationUrl, 'GET'],
            [config.saveUrl, 'PUT'],
            [config.publicationUrl, 'POST'],
        ],
    );
    assert.deepEqual(requests.at(-1)[2], {
        action: 'schedule',
        timezone: 'Europe/Paris',
        version: 1,
        at: '2030-06-01T10:00',
        days: 7,
        scheduleRevision: null,
    });
    assert.match(target.querySelector('.publication-summary').textContent, /New page/);
});

test('reading settings support inline series creation and an independent table of contents', async () => {
    const changes = [],
        requests = [],
        busy = [];
    const target = mount(mountReading, {
        value: { seriesId: null, showToc: false },
        options: [],
        manageUrl: '/admin/posts/series',
        request: async (method, data) => {
            requests.push({ method, data });
            return { id: 'a'.repeat(32), title: data.title };
        },
        onchange: (value) => changes.push(value),
        onbusy: (value) => busy.push(value),
    });
    target.querySelector('input[type=checkbox]').click();
    await settle();
    assert.deepEqual(changes[0], { seriesId: null, showToc: true });
    button(target, 'Create series').click();
    await settle();
    const field = target.querySelector('dialog input');
    field.value = 'Building a CMS';
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
    await settle();
    button(target, 'Create and select').click();
    await settle();
    assert.deepEqual(requests, [{ method: 'POST', data: { title: 'Building a CMS' } }]);
    assert.equal(changes.at(-1).seriesId, 'a'.repeat(32));
    assert.deepEqual(busy, [true, false]);
    assert.equal(target.querySelector('dialog').open, false);
    assert.equal(target.querySelector('a').getAttribute('href'), '/admin/posts/series');
});

test('unpublish confirms the latest schedule and never switches to publishing after a conflict', async () => {
    const config = editorConfig('post', { status: 'published', publishedSlug: 'latest-draft' });
    const requests = [];
    let schedule = queued('initial');
    dom.install('fetch', async (url, options) => {
        if (options.method === 'GET') return response({ schedule, preview: null });
        requests.push({ url, ...JSON.parse(options.body) });
        if (requests.length === 1) {
            schedule = queued('new', 'Newer scheduled draft');
            return response({ code: 'schedule_conflict', schedule, message: 'Schedule changed.' }, 409);
        }
        schedule = null;
        return response({ ...config.page, status: 'draft', publishedSlug: null, version: 4 });
    });
    const target = mount(mountEditor, { config });
    await settle();
    button(target, 'Unpublish post').click();
    await settle();
    const dialog = target.querySelector('.publish-now-dialog');
    assert.equal(dialog.open, true);
    assert.match(dialog.textContent, /Unpublish this post/);
    assert.equal(requests.length, 0);
    button(dialog, 'Unpublish and cancel schedule').click();
    await settle();
    assert.equal(dialog.open, true);
    assert.match(dialog.textContent, /Newer scheduled draft/);
    button(dialog, 'Unpublish and cancel schedule').click();
    await settle();
    assert.deepEqual(
        requests,
        ['initial', 'new'].map((scheduleRevision) => ({
            url: config.saveUrl + '/unpublish',
            version: 3,
            scheduleRevision,
        })),
    );
    assert.equal(dialog.open, false);
    assert.match(target.querySelector('.editor-save-status').textContent, /Unpublished/);
});
