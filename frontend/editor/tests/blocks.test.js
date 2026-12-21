import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSchema } from '@tiptap/core';
import { EditorState, TextSelection } from '@tiptap/pm/state';
import { history, undo } from '@tiptap/pm/history';
import { addRowAfter, addColumnAfter, deleteRow, toggleHeaderRow } from '@tiptap/pm/tables';
import { contentExtensions } from '../core/extensions.js';
import { changeBlock } from '../core/block-actions.js';

const schema = getSchema(contentExtensions());
const p = (text) => schema.nodes.paragraph.create(null, text ? schema.text(text) : null);
const callout = schema.nodes.callout.create({ tone: 'tip' }, p('Remember this'));
const cell = (text) => schema.nodes.tableCell.create(null, p(text));
const table = schema.nodes.table.create(null, [
    schema.nodes.tableRow.create(null, [cell('First'), cell('Second')]),
    schema.nodes.tableRow.create(null, [cell('Third'), cell('Fourth')]),
]);
function session(nodes, position = 1) {
    let state = EditorState.create({
        schema,
        doc: schema.nodes.doc.create(null, nodes),
        plugins: [history()],
    });
    state = state.apply(state.tr.setSelection(TextSelection.near(state.doc.resolve(position))));
    return {
        get state() {
            return state;
        },
        run(command) {
            return command(state, (tr) => {
                state = state.apply(tr);
            });
        },
        block(action) {
            return changeBlock(action)({
                state,
                tr: state.tr,
                dispatch: (tr) => {
                    state = state.apply(tr);
                },
            });
        },
    };
}

test('block duplication, reordering, removal and undo preserve nested content', () => {
    const editor = session([p('Before'), callout, table], p('Before').nodeSize + 2);
    const original = editor.state.doc.toJSON();
    assert.equal(editor.block('duplicate'), true);
    assert.deepEqual(editor.state.doc.child(1).toJSON(), editor.state.doc.child(2).toJSON());
    assert.equal(editor.state.selection.$from.index(0), 2);
    editor.run(undo);
    assert.deepEqual(editor.state.doc.toJSON(), original);

    editor.block('down');
    assert.equal(editor.state.doc.child(2).type.name, 'callout');
    editor.block('remove');
    assert.deepEqual(
        editor.state.doc.content.content.map((node) => node.type.name),
        ['paragraph', 'table'],
    );
});

test('Text after inserts outside an entire table and the last block can be removed', () => {
    const editor = session([table], 4);
    editor.block('after');
    assert.equal(editor.state.doc.childCount, 2);
    assert.equal(editor.state.doc.child(1).type.name, 'paragraph');
    assert.equal(editor.state.selection.$from.index(0), 1);
    const single = session([callout], 2);
    single.block('remove');
    assert.deepEqual(
        single.state.doc.toJSON(),
        schema.nodes.doc.create(null, schema.nodes.paragraph.create()).toJSON(),
    );
    assert.equal(single.block('up'), false);
    assert.equal(single.block('down'), false);
});

test('undoing a block action keeps the immediately preceding edit', () => {
    const editor = session([callout], 2);
    editor.run((state, dispatch) => {
        dispatch(state.tr.insertText('New ', 2));
        return true;
    });
    const edited = editor.state.doc.toJSON();
    editor.block('duplicate');
    editor.run(undo);
    assert.deepEqual(editor.state.doc.toJSON(), edited);
});

test('table commands edit the grid and header structure', () => {
    const editor = session([table], 4);
    assert.equal(editor.run(addRowAfter), true);
    assert.equal(editor.state.doc.firstChild.childCount, 3);
    assert.equal(editor.run(addColumnAfter), true);
    assert.equal(editor.state.doc.firstChild.firstChild.childCount, 3);
    assert.equal(editor.run(toggleHeaderRow), true);
    assert.equal(editor.state.doc.firstChild.firstChild.firstChild.type.name, 'tableHeader');
    assert.equal(editor.run(deleteRow), true);
    assert.equal(editor.state.doc.firstChild.childCount, 2);
    assert.equal(editor.state.doc.textContent.includes('Third'), true);
});

test('callouts and nested checked tasks round-trip through the editor schema', () => {
    const task = schema.nodes.taskList.create(
        null,
        schema.nodes.taskItem.create({ checked: true }, [
            p('Done'),
            schema.nodes.taskList.create(null, schema.nodes.taskItem.create({ checked: false }, p('Next'))),
        ]),
    );
    const doc = schema.nodes.doc.create(null, [callout, task, table]);
    doc.check();
    assert.deepEqual(schema.nodeFromJSON(doc.toJSON()).toJSON(), doc.toJSON());
});

test('adding a table row preserves saved column widths', () => {
    const json = table.toJSON();
    for (const row of json.content) row.content[0].attrs.colwidth = [214];
    const editor = session([schema.nodeFromJSON(json)], 4);
    editor.run(addRowAfter);
    const saved = editor.state.doc.toJSON();
    for (const row of saved.content[0].content) assert.deepEqual(row.content[0].attrs.colwidth, [214]);
    assert.deepEqual(schema.nodeFromJSON(saved).toJSON(), saved);
});
