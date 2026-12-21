import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSchema } from '@tiptap/core';
import { EditorState } from '@tiptap/pm/state';
import { history, undo } from '@tiptap/pm/history';
import { contentExtensions } from '../core/extensions.js';
import { DocumentSearch, searchKey, findMatches, configureSearch, replaceMatches } from '../core/search.js';
import { insertImage, updateImage } from '../core/image-block.js';

const schema = getSchema(contentExtensions());
const p = (text) => schema.nodes.paragraph.create(null, text ? schema.text(text) : null);
const image = {
    src: '/media/images/' + 'a'.repeat(64) + '.png',
    alt: 'Landscape',
    caption: 'A new perspective',
    size: 'medium',
};
function session(nodes) {
    const plugins = DocumentSearch.config.addProseMirrorPlugins.call({}) || [];
    let state = EditorState.create({
        schema,
        doc: schema.nodes.doc.create(null, nodes),
        plugins: [history(), ...plugins],
    });
    return {
        get state() {
            return state;
        },
        run: (command) =>
            command({
                state,
                tr: state.tr,
                dispatch: (tr) => {
                    state = state.apply(tr);
                },
            }),
        undo: () =>
            undo(state, (tr) => {
                state = state.apply(tr);
            }),
    };
}

test('find treats punctuation literally, crosses inline marks, and respects case and Unicode word boundaries', () => {
    const split = schema.nodes.paragraph.create(null, [
        schema.text('bo', [schema.marks.bold.create()]),
        schema.text('ld'),
    ]);
    const editor = session([split, p('a+b a.b (idea) $5'), p('Cat cat cats écat caté 🦉cat')]);
    assert.equal(findMatches(editor.state.doc, 'bold').matches.length, 1);
    for (const term of ['a+b', 'a.b', '(idea)', '$5'])
        assert.equal(findMatches(editor.state.doc, term).matches.length, 1);
    assert.equal(findMatches(editor.state.doc, 'cat', true, true).matches.length, 2);
    assert.equal(findMatches(editor.state.doc, 'cat', false, true).matches.length, 3);
    assert.equal(findMatches(editor.state.doc, 'ld a').matches.length, 0);
});

test('replace all preserves structure and first-character formatting and is a single undo step', () => {
    const marked = schema.nodes.paragraph.create(null, [
        schema.text('idea', [schema.marks.highlight.create({ tone: 'yellow' })]),
        schema.text(' idea'),
    ]);
    const editor = session([marked, schema.nodes.blockquote.create(null, p('An idea'))]);
    const original = editor.state.doc.toJSON();
    editor.run(configureSearch({ query: 'idea', index: 0 }));
    assert.equal(searchKey.getState(editor.state).matches.length, 3);
    const matches = searchKey.getState(editor.state).matches;
    editor.run(configureSearch({ index: -1 }, true));
    assert.equal(searchKey.getState(editor.state).matches, matches);
    assert.equal(searchKey.getState(editor.state).index, 2);
    assert.equal(editor.run(replaceMatches('story', true)), true);
    assert.equal(editor.state.doc.firstChild.textContent, 'story story');
    assert.equal(editor.state.doc.lastChild.firstChild.textContent, 'An story');
    assert.equal(editor.state.doc.firstChild.firstChild.marks[0].attrs.tone, 'yellow');
    assert.equal(searchKey.getState(editor.state).matches.length, 0);
    editor.undo();
    assert.deepEqual(editor.state.doc.toJSON(), original);
    assert.equal(searchKey.getState(editor.state).matches.length, 3);
});

test('search follows edits and too-broad replacement leaves content untouched', () => {
    const editor = session([p('a'.repeat(5001))]);
    editor.run(configureSearch({ query: 'a' }));
    assert.equal(searchKey.getState(editor.state).limited, true);
    assert.equal(editor.run(replaceMatches('b', true)), false);
    editor.run(configureSearch({ query: 'aaaa', index: 0 }));
    assert.equal(searchKey.getState(editor.state).limited, false);
    editor.run(replaceMatches('', false));
    assert.equal(editor.state.doc.textContent.length, 4997);
    editor.run(configureSearch({ query: '' }));
    assert.equal(searchKey.getState(editor.state).matches.length, 0);
});

test('images replace slash paragraphs, retain metadata, and support undo and detail updates', () => {
    const editor = session([p('/image')]);
    const original = editor.state.doc.toJSON();
    assert.equal(editor.run(insertImage(image, { from: 1, to: 7 })), true);
    editor.state.doc.check();
    assert.equal(editor.state.doc.firstChild.type.name, 'image');
    assert.deepEqual({ ...editor.state.doc.firstChild.attrs }, { ...schema.nodes.image.create(image).attrs });
    assert.equal(editor.state.doc.lastChild.type.name, 'paragraph');
    assert.equal(editor.run(updateImage(0, { ...image, alt: 'Updated description', size: 'small' })), true);
    assert.equal(editor.state.doc.firstChild.attrs.size, 'small');
    editor.undo();
    assert.equal(editor.state.doc.firstChild.attrs.alt, 'Landscape');
    editor.undo();
    assert.deepEqual(editor.state.doc.toJSON(), original);
});

test('image insertion inside a list adds a root block and preserves the entire list', () => {
    const list = schema.nodes.bulletList.create(null, schema.nodes.listItem.create(null, p('A list item')));
    const editor = session([list]);
    editor.run(insertImage(image, { from: 4, to: 4 }));
    editor.state.doc.check();
    assert.deepEqual(editor.state.doc.firstChild.toJSON(), list.toJSON());
    assert.equal(editor.state.doc.child(1).type.name, 'image');
    const json = editor.state.doc.toJSON();
    assert.deepEqual(schema.nodeFromJSON(json).toJSON(), json);
});

test('palette colors and super/subscript marks round-trip without arbitrary CSS attributes', () => {
    const doc = schema.nodes.doc.create(
        null,
        schema.nodes.paragraph.create(null, [
            schema.text('Color', [
                schema.marks.textColor.create({ tone: 'blue' }),
                schema.marks.highlight.create({ tone: 'yellow' }),
            ]),
            schema.text('2', [schema.marks.superscript.create()]),
            schema.text('x', [schema.marks.subscript.create()]),
        ]),
    );
    doc.check();
    assert.deepEqual(schema.nodeFromJSON(doc.toJSON()).toJSON(), doc.toJSON());
});

test('image insertion at the document end appends safely after the last selected image', () => {
    const editor = session([schema.nodes.image.create(image)]);
    const end = editor.state.doc.content.size;
    assert.equal(editor.run(insertImage({ ...image, caption: 'Second placement' }, { from: end, to: end })), true);
    assert.deepEqual(
        editor.state.doc.content.content.map((node) => node.type.name),
        ['image', 'image', 'paragraph'],
    );
    assert.equal(editor.state.doc.child(0).attrs.caption, image.caption);
    assert.equal(editor.state.doc.child(1).attrs.caption, 'Second placement');
    assert.equal(editor.state.selection.$from.parent.type.name, 'paragraph');
    assert.equal(editor.undo(), true);
    assert.equal(editor.state.doc.childCount, 1);
    assert.equal(editor.state.doc.firstChild.attrs.caption, image.caption);
});

test('image commands reject invalid coordinates, sources, readonly changes and no-op updates', () => {
    const editor = session([schema.nodes.image.create(image), p('After')]);
    const original = editor.state.doc.toJSON();
    for (const range of [
        null,
        { from: -1, to: 0 },
        { from: 1, to: 0 },
        { from: 0, to: 999 },
        { from: 0.5, to: 1 },
        { from: '0', to: 1 },
    ]) {
        assert.equal(editor.run(insertImage(image, range)), false);
    }
    assert.equal(editor.run(insertImage({ ...image, src: 'javascript:alert(1)' }, { from: 0, to: 0 })), false);
    for (const index of [-1, 0.5, '0', 99]) assert.equal(editor.run(updateImage(index, { caption: 'Other' })), false);
    for (const attrs of [null, 42, [], { src: 'data:image/png,test' }, { caption: image.caption }])
        assert.equal(editor.run(updateImage(0, attrs)), false);
    const locked = {
        state: editor.state,
        tr: editor.state.tr,
        editor: { isEditable: false },
        dispatch: () => assert.fail('A readonly command dispatched'),
    };
    assert.equal(insertImage(image, { from: 0, to: 0 })(locked), false);
    assert.equal(updateImage(0, { caption: 'Other' })(locked), false);
    assert.deepEqual(editor.state.doc.toJSON(), original);
});

test('whole-word replacement leaves decomposed accented words intact', () => {
    const editor = session([p('cafe\u0301 cafe cafetière cafe'), p('cafe\u0301cafe')]);
    const original = editor.state.doc.toJSON();
    editor.run(configureSearch({ query: 'cafe', wholeWord: true, index: 0 }));
    assert.equal(searchKey.getState(editor.state).matches.length, 2);
    assert.equal(editor.run(replaceMatches('bistro', true)), true);
    assert.equal(editor.state.doc.firstChild.textContent, 'cafe\u0301 bistro cafetière bistro');
    assert.equal(editor.state.doc.lastChild.textContent, 'cafe\u0301cafe');
    assert.equal(editor.undo(), true);
    assert.deepEqual(editor.state.doc.toJSON(), original);
});
