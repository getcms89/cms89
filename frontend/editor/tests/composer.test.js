import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { NodeSelection } from '@tiptap/pm/state';
import { createEditor, serializeDocument } from '../core/create-editor.js';
import { insertComposer, updateComposer, unwrapComposer, addComposerParagraph } from '../core/composer.js';
import { runAction, actionsForSurface } from '../core/actions.js';
import { insertImage, updateImage, updateImageAt } from '../core/image-block.js';
import { insertMedia, updateMedia, updateMediaAt } from '../core/media-block.js';
import { insertGallery, updateGallery, updateGalleryAt } from '../core/gallery.js';
import { insertPattern } from '../core/patterns.js';

const window = new Window({ url: 'https://editor.test' });
Object.assign(globalThis, {
    window,
    document: window.document,
    HTMLElement: window.HTMLElement,
    Element: window.Element,
    Node: window.Node,
    ResizeObserver: window.ResizeObserver,
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
    getComputedStyle: window.getComputedStyle.bind(window),
});
// Node 21+ defines navigator as a getter-only global, which Object.assign cannot overwrite.
Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: window.navigator });
const editors = [];
const paragraph = (text) => (text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' });
const columns = (layout = 'two', texts = ['Left', 'Right']) => ({
    type: 'columns',
    attrs: { layout },
    content: texts.map((text) => ({ type: 'column', content: [paragraph(text)] })),
});
const section = (content = [paragraph()]) => ({
    type: 'section',
    attrs: { tone: 'default', width: 'content', spacing: 'normal' },
    content,
});
function editor(content = [paragraph()], options = {}) {
    if (content.at(-1)?.type !== 'paragraph') content = [...content, paragraph()];
    const element = document.createElement('div');
    document.body.append(element);
    const value = createEditor({ element, document: { version: 1, type: 'doc', content }, ...options });
    editors.push(value);
    return value;
}
function position(value, predicate) {
    let found = null;
    value.state.doc.descendants((node, pos) => {
        if (found === null && predicate(node)) found = pos;
    });
    assert.notEqual(found, null);
    return found;
}
function inside(value, predicate) {
    const pos = position(value, predicate);
    value.commands.setTextSelection(pos + 1);
    return pos;
}
afterEach(() => {
    for (const value of editors.splice(0)) value.destroy();
    document.body.replaceChildren();
});

test('composer blocks are available consistently in Insert and slash, outside text selection tools', () => {
    for (const id of ['section', 'columns', 'button', 'linkCard', 'embed']) {
        assert.ok(actionsForSurface('slash').some((action) => action.id === id));
        assert.ok(actionsForSurface('toolbar').some((action) => action.id === id));
        assert.ok(!actionsForSurface('selection').some((action) => action.id === id));
    }
    const value = editor();
    assert.equal(runAction(value, 'section'), true);
    assert.equal(value.state.doc.firstChild.type.name, 'section');
    assert.equal(value.state.selection.$from.parent.type.name, 'paragraph');
    assert.equal(runAction(value, 'columns'), true);
    assert.equal(value.state.doc.firstChild.lastChild.type.name, 'paragraph');
    const row = value.state.doc.firstChild.child(0);
    assert.equal(row.type.name, 'columns');
    assert.equal(row.childCount, 2);
    value.commands.undo();
    assert.equal(value.state.doc.firstChild.child(0).type.name, 'paragraph');
    value.commands.undo();
    assert.equal(value.state.doc.firstChild.type.name, 'paragraph');
});

test('column layout changes preserve all content and undo restores the exact three-column document', () => {
    const value = editor([section([columns('three', ['First', 'Second', 'Third'])])]);
    const pos = position(value, (node) => node.type.name === 'columns'),
        before = serializeDocument(value);
    assert.equal(value.commands.command(updateComposer(pos, { layout: 'left-wide' })), true);
    const row = value.state.doc.nodeAt(pos);
    assert.equal(row.childCount, 2);
    assert.equal(row.child(0).textContent, 'First');
    assert.equal(row.child(1).textContent, 'SecondThird');
    value.commands.undo();
    assert.deepEqual(serializeDocument(value), before);
    assert.equal(value.commands.command(updateComposer(pos, { layout: 'two' })), true);
    assert.equal(value.commands.command(updateComposer(pos, { layout: 'three' })), true);
    assert.equal(value.state.doc.nodeAt(pos).childCount, 3);
    assert.equal(value.state.doc.nodeAt(pos).lastChild.textContent, '');
});

test('invalid composition nesting and mismatched column layouts cannot enter edited documents', () => {
    const value = editor([section([columns()])]);
    const schema = value.schema;
    const column = value.state.doc.firstChild.firstChild.firstChild;
    assert.equal(column.canReplaceWith(0, 1, schema.nodes.section), false);
    assert.equal(column.canReplaceWith(0, 1, schema.nodes.columns), false);
    const pos = position(value, (node) => node.type.name === 'columns');
    const before = serializeDocument(value);
    value.view.dispatch(value.state.tr.setNodeMarkup(pos, null, { layout: 'three' }));
    assert.deepEqual(serializeDocument(value), before);
});

test('buttons and cards have local validated editable controls and no unsafe navigation', () => {
    const value = editor([section([columns('two', ['', ''])])]);
    inside(value, (node) => node.type.name === 'paragraph');
    assert.equal(value.commands.command(insertComposer('button')), true);
    const pos = position(value, (node) => node.type.name === 'button');
    assert.equal(
        value.commands.command(
            updateComposer(pos, { label: 'Join us', href: 'https://example.test/join', variant: 'secondary' }),
        ),
        true,
    );
    assert.equal(value.state.doc.nodeAt(pos).attrs.label, 'Join us');
    assert.equal(value.commands.command(updateComposer(pos, { href: 'javascript:alert(1)' })), false);
    assert.equal(value.commands.command(updateComposer(pos, { href: {} })), false);
    assert.equal(value.commands.command(updateComposer(pos, { label: ' ' })), false);
    const button = value.view.dom.querySelector('[data-composer-setting="label"]');
    assert.ok(button);
    button.value = 'Become a member';
    button.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.equal(value.state.doc.nodeAt(pos).attrs.label, 'Become a member');
    value.setEditable(false);
    assert.equal(button.disabled, true);
    value.setEditable(true);
    assert.equal(button.disabled, false);
    assert.equal(value.commands.command(insertComposer('linkCard')), true);
    const card = position(value, (node) => node.type.name === 'linkCard');
    assert.equal(
        value.commands.command(
            updateComposer(card, {
                title: 'Practical info',
                description: 'Contacts and useful links',
                href: '/practical',
            }),
        ),
        true,
    );
    assert.match(value.getHTML(), /composer-link-card-title/);
});

test('embed configuration accepts placeholders and supported URLs without loading provider iframes in the editor', () => {
    const value = editor();
    assert.equal(value.commands.command(insertComposer('embed')), true);
    const pos = position(value, (node) => node.type.name === 'embed');
    assert.equal(value.state.doc.nodeAt(pos).attrs.url, '');
    assert.equal(
        value.commands.command(
            updateComposer(pos, {
                url: 'https://calendar.google.com/calendar/embed?src=public%40example.test',
                title: 'Upcoming events',
            }),
        ),
        true,
    );
    assert.equal(
        value.commands.command(
            updateComposer(pos, { url: 'https://calendar.google.com.evil.test/calendar/embed?src=x' }),
        ),
        false,
    );
    assert.equal(
        value.commands.command(updateComposer(pos, { url: '<iframe src="https://calendar.google.com"></iframe>' })),
        false,
    );
    assert.equal(value.view.dom.querySelector('iframe'), null);
    assert.match(value.getHTML(), /Upcoming events/);
});

test('ungrouping sections and stacking columns preserves text, blocks and undo', () => {
    const value = editor([section([columns('two', ['One', 'Two']), paragraph('After')])]);
    const row = position(value, (node) => node.type.name === 'columns');
    assert.equal(value.commands.command(unwrapComposer(row)), true);
    assert.equal(value.state.doc.firstChild.textContent, 'OneTwoAfter');
    assert.equal(value.state.doc.firstChild.childCount, 3);
    assert.equal(value.commands.command(unwrapComposer(0)), true);
    assert.equal(value.state.doc.childCount, 4);
    value.commands.undo();
    assert.equal(value.state.doc.firstChild.type.name, 'section');
    value.commands.undo();
    assert.equal(value.state.doc.firstChild.firstChild.type.name, 'columns');
});

test('media and saved patterns insert in the selected column, and absolute positions update the correct item', () => {
    const value = editor([section([columns('two', ['', 'Untouched'])])]);
    inside(value, (node) => node.type.name === 'paragraph' && node.content.size === 0);
    assert.equal(
        value.commands.command(
            insertImage(
                { src: '/photo.png', alt: 'First' },
                { from: value.state.selection.from, to: value.state.selection.to },
            ),
        ),
        true,
    );
    let pos = position(value, (node) => node.type.name === 'image');
    assert.equal(value.state.doc.resolve(pos).parent.type.name, 'column');
    assert.equal(value.commands.command(updateImageAt(pos, { alt: 'Changed' })), true);
    assert.equal(value.state.doc.nodeAt(pos).attrs.alt, 'Changed');
    inside(value, (node) => node.type.name === 'paragraph' && node.content.size === 0);
    assert.equal(
        value.commands.command(
            insertMedia(
                'video',
                { src: 'https://youtu.be/abcDEF12345' },
                { from: value.state.selection.from, to: value.state.selection.to },
            ),
        ),
        true,
    );
    pos = position(value, (node) => node.type.name === 'video');
    assert.equal(value.state.doc.resolve(pos).parent.type.name, 'column');
    assert.equal(value.commands.command(updateMediaAt('video', pos, { title: 'Neighbourhood' })), true);
    inside(value, (node) => node.type.name === 'paragraph' && node.content.size === 0);
    assert.equal(
        value.commands.command(
            insertGallery(
                { images: [{ src: '/garden.png', alt: 'Garden' }] },
                { from: value.state.selection.from, to: value.state.selection.to },
            ),
        ),
        true,
    );
    pos = position(value, (node) => node.type.name === 'gallery');
    assert.equal(value.commands.command(updateGalleryAt(pos, { columns: 2 })), true);
    inside(value, (node) => node.type.name === 'paragraph' && node.content.size === 0);
    assert.equal(insertPattern(value, { version: 1, type: 'doc', content: [paragraph('Inserted pattern')] }), true);
    assert.equal(value.state.doc.firstChild.firstChild.lastChild.textContent, 'Untouched');
    assert.match(value.state.doc.firstChild.firstChild.firstChild.textContent, /Inserted pattern/);
});

test('serialized composition round-trips through clipboard HTML with its presentation choices', () => {
    const value = editor([
        section([
            columns('three', ['One', 'Two', 'Three']),
            { type: 'button', attrs: { label: 'Read more', href: '/blog', variant: 'secondary', align: 'right' } },
            {
                type: 'linkCard',
                attrs: { title: 'Useful contacts', description: 'Find the right person', href: '/contacts' },
            },
            { type: 'embed', attrs: { url: '', title: 'Calendar' } },
        ]),
    ]);
    const before = serializeDocument(value);
    const copy = editor();
    copy.commands.setContent(value.getHTML());
    assert.deepEqual(serializeDocument(copy), before);
});

test('add-content controls focus a paragraph within their section or column', () => {
    const value = editor([section([columns('two', ['Left', 'Right'])])]);
    const pos = position(value, (node) => node.type.name === 'column');
    assert.equal(value.commands.command(addComposerParagraph(pos)), true);
    assert.equal(value.state.selection.$from.node(value.state.selection.$from.depth - 1).type.name, 'column');
    assert.equal(value.state.selection.$from.parent.textContent, '');
});

test('selected nested media exposes a keyboard-accessible details button only when the host supports it', () => {
    const value = editor([section([columns('two', ['', 'Other'])])], { mediaDetailsKinds: ['image'] });
    inside(value, (node) => node.type.name === 'paragraph' && !node.content.size);
    value.commands.command(
        insertImage(
            { src: '/photo.png', alt: 'Garden' },
            { from: value.state.selection.from, to: value.state.selection.to },
        ),
    );
    const pos = position(value, (node) => node.type.name === 'image');
    value.view.dispatch(value.state.tr.setSelection(NodeSelection.create(value.state.doc, pos)));
    const buttons = [...value.view.dom.querySelectorAll('.composer-media-details')].filter((button) => !button.hidden);
    assert.equal(buttons.length, 1);
    assert.equal(buttons[0].textContent, 'Edit image details');
    let requested = null;
    value.on('mediaDetailsRequested', (event) => {
        requested = event;
    });
    buttons[0].click();
    assert.deepEqual(requested, { kind: 'image', position: pos });
    value.setEditable(false);
    assert.ok([...value.view.dom.querySelectorAll('.composer-media-details')].every((button) => button.hidden));
});

test('provider iframe code pastes into local embed settings while only its safe URL is stored', () => {
    const value = editor([{ type: 'embed', attrs: { url: '', title: 'Agenda' } }]);
    const input = value.view.dom.querySelector('[data-composer-setting="url"]');
    input.value =
        '<iframe src="https://calendar.google.com/calendar/embed?src=neighbours%40example.test&amp;mode=AGENDA" onload="alert(1)"></iframe>';
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.equal(
        value.getJSON().content[0].attrs.url,
        'https://calendar.google.com/calendar/embed?src=neighbours%40example.test&mode=AGENDA',
    );
    assert.equal(JSON.stringify(serializeDocument(value)).includes('onload'), false);
    assert.equal(value.view.dom.querySelectorAll('iframe').length, 0);
    input.value = '<iframe src="https://evil.test/widget"></iframe>';
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.match(value.view.dom.querySelector('.composer-setting-error').textContent, /supported/);
    assert.equal(value.getJSON().content[0].attrs.url.includes('calendar.google.com'), true);
});

test('display headings are editable H1 blocks in Insert and slash with stable round-trips', () => {
    for (const surface of ['toolbar', 'slash']) {
        const action = actionsForSurface(surface).find((item) => item.id === 'heading1');
        assert.ok(action);
        assert.equal(action.label, 'Display heading');
    }
    assert.equal(
        actionsForSurface('selection').some((action) => action.id === 'heading1'),
        false,
    );
    const value = editor([paragraph('Room for your next idea.')]);
    value.commands.setTextSelection(1);
    assert.equal(runAction(value, 'heading1'), true);
    assert.equal(value.state.doc.firstChild.type.name, 'heading');
    assert.equal(value.state.doc.firstChild.attrs.level, 1);
    assert.match(value.getHTML(), /<h1>Room for your next idea\.<\/h1>/);
    const saved = serializeDocument(value);
    value.commands.setContent(saved);
    assert.deepEqual(serializeDocument(value), saved);
    for (const level of [2, 3, 4]) {
        value.commands.setTextSelection(1);
        assert.equal(value.commands.setHeading({ level }), true);
        assert.equal(value.state.doc.firstChild.attrs.level, level);
    }
    for (const level of [0, 5]) {
        assert.equal(value.commands.setHeading({ level }), false);
        assert.equal(value.state.doc.firstChild.attrs.level, 4);
    }
});

test('top-level media updates target the requested block and undo in one step', () => {
    for (const [block, change] of [
        [{ type: 'image', attrs: { src: '/garden.png' } }, (index) => updateImage(index, { alt: 'New' })],
        [
            { type: 'video', attrs: { src: 'https://youtu.be/abcDEF12345' } },
            (index) => updateMedia('video', index, { title: 'New' }),
        ],
        [
            { type: 'gallery', attrs: { images: [{ src: '/garden.png', alt: 'Garden' }] } },
            (index) => updateGallery(index, { columns: 2 }),
        ],
    ]) {
        const value = editor([paragraph('Before'), block]);
        const before = value.state.doc;
        assert.equal(value.commands.command(change(-1)), false);
        assert.equal(value.commands.command(change(1)), true);
        assert.equal(value.state.doc.child(1).eq(before.child(1)), false);
        assert.equal(value.commands.undo(), true);
        assert.ok(value.state.doc.eq(before));
        value.setEditable(false);
        assert.equal(value.commands.command(change(1)), false);
    }
});
