import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Editor } from '@tiptap/core';
import { history, undoDepth, closeHistory } from '@tiptap/pm/history';
import { CellSelection, TableMap } from '@tiptap/pm/tables';
import { contentExtensions } from '../core/extensions.js';
import { growTable, mergeAdjacentCell } from '../core/table-actions.js';
import {
    actions,
    getAction,
    matchingActions,
    actionsForSurface,
    createActionContext,
    mapActionContext,
    canRunAction,
    runAction,
    actionReason,
} from '../core/actions.js';

const p = (text) => ({ type: 'paragraph', ...(text ? { content: [{ type: 'text', text }] } : {}) });
const table = (rows = 2, cols = 2, prefix = '') => ({
    type: 'table',
    content: Array.from({ length: rows }, (_, row) => ({
        type: 'tableRow',
        content: Array.from({ length: cols }, (_, col) => ({
            type: 'tableCell',
            content: [p(prefix + row + ':' + col)],
        })),
    })),
});
function session(t, nodes) {
    const editor = new Editor({
        element: null,
        extensions: contentExtensions(),
        content: { type: 'doc', content: nodes },
    });
    editor.registerPlugin(history());
    t.after(() => editor.destroy());
    return editor;
}
function run(editor, id, context = null, payload = {}) {
    return runAction(editor, id, context, payload, { focus: false });
}

test('one registry exposes formatting, blocks, tables, writing, and page tools through shared search', () => {
    assert.equal(new Set(actions.map((action) => action.id)).size, actions.length);
    for (const id of [
        'paragraph',
        'heading1',
        'heading2',
        'heading3',
        'heading4',
        'bold',
        'italic',
        'underline',
        'strike',
        'code',
        'superscript',
        'subscript',
        'link',
        'unlink',
        'clearFormatting',
        'textColor:blue',
        'highlight:yellow',
        'image',
        'table',
        'taskList',
        'callout',
        'blockDuplicate',
        'tableRowAfter',
        'tableMerge:right',
        'find',
        'undo',
        'redo',
        'align:center',
        'titleCase',
        'symbol:em-dash',
    ]) {
        const action = getAction(id);
        assert.ok(action, id + ' is registered');
        assert.ok(action.label && action.group && action.hint, id + ' has consistent presentation metadata');
        assert.ok(matchingActions('').includes(action), id + ' is in the shared picker');
    }
    for (const [query, id] of [
        ['h2', 'heading2'],
        ['heading 3', 'heading3'],
        ['paragraph', 'paragraph'],
        ['em-dash', 'symbol:em-dash'],
    ])
        assert.ok(
            matchingActions(query).some((action) => action.id === id),
            query,
        );
    assert.ok(matchingActions('strong').some((action) => action.id === 'bold'));
    assert.ok(matchingActions('special dash').some((action) => action.id === 'symbol:em-dash'));
    assert.ok(matchingActions('yellow highlight').some((action) => action.id === 'highlight:yellow'));
    assert.ok(matchingActions('search').some((action) => action.id === 'find'));
    assert.deepEqual(matchingActions('no-such-command-123'), []);
});

test('the same bold action works on a captured selection and at a typing caret', (t) => {
    const editor = session(t, [p('First sentence'), p('Other paragraph')]);
    editor.commands.setTextSelection({ from: 1, to: 6 });
    const selected = createActionContext(editor.state);
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    assert.equal(canRunAction(editor, 'bold', selected), true);
    assert.equal(run(editor, 'bold', selected), true);
    assert.equal(editor.state.doc.firstChild.firstChild.text, 'First');
    assert.equal(editor.state.doc.firstChild.firstChild.marks[0].type.name, 'bold');
    assert.equal(editor.state.doc.lastChild.firstChild.marks.length, 0);

    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    assert.equal(run(editor, 'italic', createActionContext(editor.state)), true);
    editor.view.dispatch(editor.state.tr.insertText(' more'));
    assert.equal(editor.state.doc.lastChild.lastChild.text, ' more');
    assert.equal(editor.state.doc.lastChild.lastChild.marks[0].type.name, 'italic');
});

test('captured action selections map through intervening edits', (t) => {
    const editor = session(t, [p('First sentence'), p('Other paragraph')]);
    editor.commands.setTextSelection({ from: 1, to: 6 });
    let context = createActionContext(editor.state);
    const transaction = editor.state.tr.insertText('Prefix ', 1);
    context = mapActionContext(context, transaction);
    editor.view.dispatch(transaction);
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    assert.equal(run(editor, 'underline', context), true);
    const content = editor.state.doc.firstChild.content.content;
    assert.equal(content[0].text, 'Prefix ');
    assert.equal(content[0].marks.length, 0);
    assert.equal(content[1].text, 'First');
    assert.equal(content[1].marks[0].type.name, 'underline');
});

test('slash formatting consumes its trigger and formats subsequent typing', (t) => {
    const editor = session(t, [p('/bold')]);
    editor.commands.setTextSelection(6);
    const context = createActionContext(editor.state, { from: 1, to: 6 });
    assert.equal(canRunAction(editor, 'bold', context), true);
    assert.equal(editor.state.doc.textContent, '/bold');
    assert.equal(run(editor, 'bold', context), true);
    assert.equal(editor.state.doc.textContent, '');
    assert.equal(editor.state.storedMarks[0].type.name, 'bold');
    editor.view.dispatch(editor.state.tr.insertText('A bold idea'));
    assert.equal(editor.state.doc.firstChild.firstChild.marks[0].type.name, 'bold');
});

test('unavailable table actions preserve slash input and do not add an undo event', (t) => {
    const editor = session(t, [p('/row')]);
    editor.commands.setTextSelection(5);
    const context = createActionContext(editor.state, { from: 1, to: 5 });
    const original = editor.getJSON();
    assert.equal(canRunAction(editor, 'tableRowAfter', context), false);
    assert.ok(actionReason(editor, 'tableRowAfter', context));
    assert.equal(run(editor, 'tableRowAfter', context), false);
    assert.deepEqual(editor.getJSON(), original);
    assert.equal(undoDepth(editor.state), 0);
});

test('table commands target the captured table rather than the moved caret', (t) => {
    const editor = session(t, [table(), p('Outside')]);
    editor.commands.setTextSelection(4);
    const context = createActionContext(editor.state);
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    assert.equal(canRunAction(editor, 'tableRowAfter', context), true);
    assert.equal(run(editor, 'tableRowAfter', context), true);
    assert.equal(editor.state.doc.firstChild.childCount, 3);
    assert.equal(editor.state.doc.lastChild.textContent, 'Outside');
    assert.equal(run(editor, 'undo'), true);
    assert.equal(editor.state.doc.firstChild.childCount, 2);
});

test('adjacent-cell merging from the shared action keeps grid dimensions and text', (t) => {
    const editor = session(t, [table()]);
    editor.commands.setTextSelection(4);
    assert.equal(run(editor, 'tableMerge:right', createActionContext(editor.state)), true);
    assert.equal(editor.state.doc.firstChild.firstChild.childCount, 1);
    assert.equal(editor.state.doc.firstChild.firstChild.firstChild.attrs.colspan, 2);
    assert.equal(editor.state.doc.firstChild.firstChild.firstChild.textContent, '0:00:1');
    assert.equal(TableMap.get(editor.state.doc.firstChild).problems, null);
    assert.equal(run(editor, 'tableSplit', createActionContext(editor.state)), true);
    assert.equal(editor.state.doc.firstChild.firstChild.childCount, 2);
});

test('merge selected cells uses the captured rectangular cell selection', (t) => {
    const editor = session(t, [table()]);
    const map = TableMap.get(editor.state.doc.firstChild);
    const selection = CellSelection.create(editor.state.doc, 1 + map.map[0], 1 + map.map[3]);
    editor.view.dispatch(editor.state.tr.setSelection(selection));
    const context = createActionContext(editor.state);
    assert.equal(run(editor, 'tableMerge', context), true);
    const cell = editor.state.doc.firstChild.firstChild.firstChild;
    assert.equal(cell.attrs.colspan, 2);
    assert.equal(cell.attrs.rowspan, 2);
    assert.equal(cell.textContent, '0:00:11:01:1');
    assert.equal(TableMap.get(editor.state.doc.firstChild).problems, null);
});

test('locked editors cannot mutate through any shared action or dialog action', (t) => {
    const editor = session(t, [p('Writing')]);
    editor.commands.setTextSelection({ from: 1, to: 8 });
    const context = createActionContext(editor.state);
    const original = editor.getJSON();
    editor.setEditable(false, false);
    for (const id of ['bold', 'heading2', 'blockRemove', 'symbol:em-dash', 'link', 'image']) {
        assert.equal(canRunAction(editor, id, context), false, id);
        assert.equal(run(editor, id, context, { href: 'https://example.test' }), false, id);
    }
    assert.deepEqual(editor.getJSON(), original);
});

test('link dialogs do not consume slash text until the link is committed', (t) => {
    const editor = session(t, [p('/link')]);
    editor.commands.setTextSelection(6);
    const context = createActionContext(editor.state, { from: 1, to: 6 });
    assert.equal(canRunAction(editor, 'link', context), true);
    assert.equal(run(editor, 'link', context), false);
    assert.equal(editor.state.doc.textContent, '/link');
    assert.equal(run(editor, 'link', context, { href: 'https://example.test' }), true);
    assert.equal(editor.state.doc.textContent, '');
    editor.view.dispatch(editor.state.tr.insertText('Example'));
    assert.equal(editor.state.doc.firstChild.firstChild.marks[0].attrs.href, 'https://example.test');
});

test('case transformations preserve marks across word fragments and undo atomically', (t) => {
    const editor = session(t, [
        {
            type: 'paragraph',
            content: [
                { type: 'text', text: 'hel', marks: [{ type: 'bold' }] },
                { type: 'text', text: 'lo WORLD', marks: [{ type: 'italic' }] },
            ],
        },
        p('Unchanged'),
    ]);
    editor.commands.setTextSelection({ from: 1, to: 12 });
    const original = editor.getJSON();
    assert.equal(run(editor, 'titleCase', createActionContext(editor.state)), true);
    assert.equal(editor.state.doc.firstChild.textContent, 'Hello World');
    assert.equal(editor.state.doc.firstChild.firstChild.marks[0].type.name, 'bold');
    assert.equal(editor.state.doc.firstChild.lastChild.marks[0].type.name, 'italic');
    assert.equal(editor.state.doc.lastChild.textContent, 'Unchanged');
    assert.equal(run(editor, 'undo'), true);
    assert.deepEqual(editor.getJSON(), original);

    editor.commands.setTextSelection(1);
    assert.equal(run(editor, 'upperCase'), true);
    assert.equal(editor.state.doc.firstChild.textContent, 'HELLO WORLD');
});

test('case conversion handles Unicode length changes and symbol insertion replaces selection', (t) => {
    const editor = session(t, [p('straße')]);
    editor.commands.setTextSelection({ from: 1, to: 7 });
    assert.equal(run(editor, 'upperCase'), true);
    assert.equal(editor.state.doc.textContent, 'STRASSE');
    assert.equal(editor.state.selection.from, 1);
    assert.equal(editor.state.selection.to, 8);
    assert.equal(run(editor, 'symbol:em-dash', createActionContext(editor.state)), true);
    assert.equal(editor.state.doc.textContent, '—');
    assert.equal(run(editor, 'undo'), true);
    assert.equal(editor.state.doc.textContent, 'STRASSE');
});

test('slash undo consumes the command and undoes the previous writing edit', (t) => {
    const editor = session(t, [p('Draft'), p('')]);
    editor.view.dispatch(closeHistory(editor.state.tr.insertText(' edit', 6)));
    const from = editor.state.doc.firstChild.nodeSize + 1;
    editor.commands.setTextSelection(from);
    editor.view.dispatch(closeHistory(editor.state.tr.insertText('/undo', from)));
    editor.commands.setTextSelection(from + 5);
    const context = createActionContext(editor.state, { from, to: from + 5 });
    assert.equal(run(editor, 'undo', context), true);
    assert.equal(editor.state.doc.firstChild.textContent, 'Draft');
    assert.equal(editor.state.doc.lastChild.textContent, '');
    assert.equal(run(editor, 'redo'), true);
    assert.equal(editor.state.doc.firstChild.textContent, 'Draft edit');
    assert.equal(editor.state.doc.lastChild.textContent, '');
});

test('rendering the full shared action picker is read-only in text, table, and image selections', (t) => {
    const editor = session(t, [
        p('Writing'),
        table(),
        {
            type: 'image',
            attrs: {
                src: '/media/images/' + 'a'.repeat(64) + '.png',
                alt: 'Picture',
                caption: '',
                size: 'full',
            },
        },
    ]);
    for (const position of [1, editor.state.doc.firstChild.nodeSize + 4, editor.state.doc.content.size - 1]) {
        if (position === editor.state.doc.content.size - 1) editor.commands.setNodeSelection(position);
        else editor.commands.setTextSelection(position);
        const context = createActionContext(editor.state);
        const original = editor.getJSON();
        for (const action of actions) {
            assert.doesNotThrow(() => canRunAction(editor, action.id, context), action.id);
            assert.deepEqual(editor.getJSON(), original, action.id + ' capability is read-only');
        }
    }
    assert.equal(undoDepth(editor.state), 0);
});

test('case changes keep hard breaks and correctly transform the following marked text', (t) => {
    const editor = session(t, [
        {
            type: 'paragraph',
            content: [
                { type: 'text', text: 'hello' },
                { type: 'hardBreak' },
                { type: 'text', text: 'WORLD', marks: [{ type: 'italic' }] },
            ],
        },
    ]);
    editor.commands.setTextSelection({ from: 1, to: 12 });
    assert.equal(run(editor, 'titleCase'), true);
    assert.equal(editor.state.doc.firstChild.firstChild.text, 'Hello');
    assert.equal(editor.state.doc.firstChild.child(1).type.name, 'hardBreak');
    assert.equal(editor.state.doc.firstChild.lastChild.text, 'World');
    assert.equal(editor.state.doc.firstChild.lastChild.marks[0].type.name, 'italic');
});

test('table append commands grow the captured table at its edge and put the cursor in the new cell', (t) => {
    const editor = session(t, [table(2, 2, 'First '), p('Between'), table(3, 3, 'Second '), p('Outside')]);
    const secondPos = editor.state.doc.child(0).nodeSize + editor.state.doc.child(1).nodeSize;
    editor.commands.setTextSelection(secondPos + 4);
    const context = createActionContext(editor.state);
    editor.commands.setTextSelection(4);
    const original = editor.getJSON();

    assert.equal(canRunAction(editor, 'tableAppend:row', context), true);
    assert.equal(run(editor, 'tableAppend:row', context), true);
    assert.equal(editor.state.doc.child(0).childCount, 2);
    assert.equal(editor.state.doc.child(2).childCount, 4);
    assert.equal(editor.state.doc.child(2).child(2).firstChild.textContent, 'Second 2:0');
    assert.equal(editor.state.doc.child(2).lastChild.textContent, '');
    assert.equal(editor.state.selection.$from.index(0), 2);
    assert.equal(editor.state.selection.$from.index(1), 3);
    assert.equal(editor.state.selection.$from.index(2), 0);
    assert.equal(TableMap.get(editor.state.doc.child(2)).problems, null);
    assert.equal(run(editor, 'undo'), true);
    assert.deepEqual(editor.getJSON(), original);

    assert.equal(canRunAction(editor, 'tableAppend:column', context), true);
    assert.equal(run(editor, 'tableAppend:column', context), true);
    assert.equal(editor.state.doc.child(0).firstChild.childCount, 2);
    assert.equal(editor.state.doc.child(2).firstChild.childCount, 4);
    assert.equal(editor.state.doc.child(2).firstChild.child(2).textContent, 'Second 0:2');
    assert.equal(editor.state.doc.child(2).firstChild.lastChild.textContent, '');
    assert.equal(editor.state.selection.$from.index(0), 2);
    assert.equal(editor.state.selection.$from.index(1), 0);
    assert.equal(editor.state.selection.$from.index(2), 3);
    assert.equal(TableMap.get(editor.state.doc.child(2)).problems, null);
    assert.equal(run(editor, 'undo'), true);
    assert.deepEqual(editor.getJSON(), original);
});

test('table append commands enforce row, column, and total grid limits without changing content', (t) => {
    for (const [rows, cols, axis] of [
        [100, 2, 'row'],
        [2, 20, 'column'],
        [50, 20, 'row'],
        [100, 10, 'column'],
    ]) {
        const editor = session(t, [table(rows, cols)]);
        editor.commands.setTextSelection(4);
        const context = createActionContext(editor.state);
        const original = editor.getJSON();
        assert.equal(canRunAction(editor, 'tableAppend:' + axis, context), false, [rows, cols, axis].join(':'));
        assert.equal(run(editor, 'tableAppend:' + axis, context), false);
        assert.deepEqual(editor.getJSON(), original);
        assert.equal(undoDepth(editor.state), 0);
    }
    const allowed = session(t, [table(49, 20)]);
    allowed.commands.setTextSelection(4);
    assert.equal(run(allowed, 'tableAppend:row', createActionContext(allowed.state)), true);
    assert.equal(TableMap.get(allowed.state.doc.firstChild).height, 50);
    assert.equal(TableMap.get(allowed.state.doc.firstChild).width, 20);
});

test('shared heading conversion preserves alignment and inline marks on the captured block', (t) => {
    const editor = session(t, [
        {
            type: 'paragraph',
            attrs: { textAlign: 'center' },
            content: [{ type: 'text', text: 'Keep this aligned', marks: [{ type: 'bold' }] }],
        },
        p('Other text'),
    ]);
    editor.commands.setNodeSelection(0);
    const context = createActionContext(editor.state);
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    const original = editor.getJSON();
    assert.equal(canRunAction(editor, 'convert:heading2', context), true);
    assert.equal(run(editor, 'convert:heading2', context), true);
    assert.equal(editor.state.doc.firstChild.type.name, 'heading');
    assert.equal(editor.state.doc.firstChild.attrs.level, 2);
    assert.equal(editor.state.doc.firstChild.attrs.textAlign, 'center');
    assert.equal(editor.state.doc.firstChild.firstChild.marks[0].type.name, 'bold');
    assert.equal(editor.state.doc.lastChild.textContent, 'Other text');
    assert.equal(run(editor, 'convert:paragraph', createActionContext(editor.state)), true);
    assert.equal(editor.state.doc.firstChild.type.name, 'paragraph');
    assert.equal(editor.state.doc.firstChild.attrs.textAlign, 'center');
    assert.equal(run(editor, 'undo'), true);
    assert.equal(editor.state.doc.firstChild.type.name, 'heading');
    assert.equal(run(editor, 'undo'), true);
    assert.deepEqual(editor.getJSON(), original);
});

test('callout style actions update a captured whole-block NodeSelection and support undo', (t) => {
    const editor = session(t, [
        p('Outside'),
        {
            type: 'callout',
            attrs: { tone: 'info' },
            content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'Remember this', marks: [{ type: 'italic' }] }] },
            ],
        },
        p('After'),
    ]);
    const calloutPos = editor.state.doc.firstChild.nodeSize;
    editor.commands.setNodeSelection(calloutPos);
    const context = createActionContext(editor.state);
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    const original = editor.getJSON();
    assert.equal(canRunAction(editor, 'callout:warning', context), true);
    assert.equal(run(editor, 'callout:warning', context), true);
    assert.equal(editor.state.doc.child(1).attrs.tone, 'warning');
    assert.equal(editor.state.doc.child(1).textContent, 'Remember this');
    assert.equal(editor.state.doc.child(1).firstChild.firstChild.marks[0].type.name, 'italic');
    assert.equal(editor.state.doc.firstChild.textContent, 'Outside');
    assert.equal(editor.state.doc.lastChild.textContent, 'After');
    assert.equal(run(editor, 'undo'), true);
    assert.deepEqual(editor.getJSON(), original);
});

test('slash suggestions contain exactly the insertable block types and never formatting or context operations', () => {
    const expected = [
        'paragraph',
        'heading1',
        'heading2',
        'heading3',
        'heading4',
        'bulletList',
        'orderedList',
        'taskList',
        'image',
        'gallery',
        'file',
        'video',
        'patterns',
        'table',
        'callout',
        'blockquote',
        'codeBlock',
        'accordion',
        'mermaid',
        'tableOfContents',
        'horizontalRule',
        'section',
        'columns',
        'button',
        'linkCard',
        'embed',
    ];
    const slash = actionsForSurface('slash');
    assert.deepEqual(slash.map((action) => action.id).sort(), expected.sort());
    assert.ok(slash.every((action) => action.group === 'Blocks'));
    for (const query of [
        'bold',
        'clear formatting',
        'blue text',
        'undo',
        'align center',
        'uppercase',
        'merge',
        'append row',
        'duplicate',
        'convert heading',
        'find',
    ]) {
        assert.deepEqual(actionsForSurface('slash', query), [], query + ' must not leak into slash suggestions');
    }
    for (const [query, ids] of [
        ['code', ['codeBlock']],
        ['h2', ['heading2']],
        ['heading', ['heading1', 'heading2', 'heading3', 'heading4']],
        ['table', ['table', 'tableOfContents']],
        ['toc', ['tableOfContents']],
        ['accordion', ['accordion']],
        ['mermaid', ['mermaid']],
        ['callout', ['callout']],
        ['checklist', ['taskList']],
    ]) {
        assert.deepEqual(
            actionsForSurface('slash', query).map((action) => action.id),
            ids,
            query,
        );
    }
});

test('selection menus offer inline formatting and case changes without insertion or block actions', () => {
    const allowed = new Set(['Formatting', 'Text color', 'Highlight', 'Writing']);
    const selection = actionsForSurface('selection');
    assert.ok(selection.length > 0);
    assert.ok(selection.every((action) => allowed.has(action.group)));
    for (const id of [
        'bold',
        'italic',
        'underline',
        'strike',
        'code',
        'link',
        'unlink',
        'superscript',
        'subscript',
        'clearFormatting',
        'textColor:blue',
        'defaultTextColor',
        'highlight:yellow',
        'removeHighlight',
        'upperCase',
        'lowerCase',
        'titleCase',
    ])
        assert.ok(selection.includes(getAction(id)), id);
    for (const id of [
        'paragraph',
        'heading2',
        'image',
        'table',
        'blockDuplicate',
        'tableRowAfter',
        'convert:heading2',
        'align:center',
        'undo',
        'redo',
        'find',
        'settings',
        'preview',
        'symbol:em-dash',
    ])
        assert.ok(!selection.includes(getAction(id)), id + ' must stay out of selection formatting');
    for (const query of ['image', 'table', 'align center', 'append row', 'history', 'special character']) {
        assert.deepEqual(actionsForSurface('selection', query), [], query);
    }
    assert.deepEqual(
        actionsForSurface('selection', 'code').map((action) => action.id),
        ['code'],
    );
});

test('toolbar menus expose rich writing tools but keep per-block and per-table operations local', () => {
    const allowed = new Set([
        'Blocks',
        'Formatting',
        'Text color',
        'Highlight',
        'Alignment',
        'Writing',
        'Symbols',
        'History',
        'Editor',
    ]);
    const toolbar = actionsForSurface('toolbar');
    assert.deepEqual(new Set(toolbar.map((action) => action.group)), allowed);
    for (const id of [
        'table',
        'image',
        'heading2',
        'bold',
        'code',
        'highlight:yellow',
        'align:center',
        'titleCase',
        'symbol:em-dash',
        'undo',
        'redo',
        'find',
    ])
        assert.ok(toolbar.includes(getAction(id)), id);
    for (const id of [
        'blockAfter',
        'blockDuplicate',
        'blockRemove',
        'callout:warning',
        'convert:heading2',
        'tableAppend:row',
        'tableRowAfter',
        'tableDeleteColumn',
        'tableSplit',
        'tableMerge',
    ])
        assert.ok(!toolbar.includes(getAction(id)), id + ' remains contextual');
    for (const query of ['append row', 'merge selected', 'duplicate block', 'convert heading']) {
        assert.deepEqual(actionsForSurface('toolbar', query), [], query);
    }
    assert.ok(actionsForSurface('toolbar', 'warning').every((action) => action.id !== 'callout:warning'));
});

test('surface filtering retains the same action definitions and search behavior across menus', () => {
    for (const surface of ['slash', 'selection', 'toolbar', 'symbols']) {
        for (const action of actionsForSurface(surface))
            assert.equal(action, getAction(action.id), surface + ':' + action.id);
        assert.deepEqual(actionsForSurface(surface, 'no-such-command-123'), []);
    }
    const selectionBlue = actionsForSurface('selection', 'blue');
    const toolbarBlue = actionsForSurface('toolbar', 'blue');
    assert.deepEqual(
        selectionBlue.map((action) => action.id),
        ['textColor:blue', 'highlight:blue'],
    );
    assert.deepEqual(toolbarBlue, selectionBlue);
    assert.ok(actionsForSurface('symbols').every((action) => action.group === 'Symbols'));
    assert.deepEqual(actionsForSurface('unknown-surface'), []);
});

test('CMS publishing, page settings and focus controls are not editor commands', () => {
    for (const id of ['preview', 'settings', 'focus', 'publish']) assert.equal(getAction(id), undefined);
});

test('shared table commands retain earlier edits in a chain and undo the complete transaction', (t) => {
    const editor = session(t, [p('Before'), table(), p('After')]);
    const original = editor.getJSON();
    const prefix = 'Prefix ';
    const tablePos = editor.state.doc.firstChild.nodeSize + prefix.length;
    assert.equal(
        editor.chain().insertContentAt(1, { type: 'text', text: prefix }).command(growTable(tablePos, 'row')).run(),
        true,
    );
    assert.equal(editor.state.doc.firstChild.textContent, 'Prefix Before');
    assert.equal(editor.state.doc.child(1).childCount, 3);
    assert.equal(editor.state.selection.$from.index(0), 1);
    assert.equal(editor.state.selection.$from.index(1), 2);
    assert.equal(undoDepth(editor.state), 1);
    assert.equal(editor.commands.undo(), true);
    assert.deepEqual(editor.getJSON(), original);

    const cellPos = tablePos + 1 + TableMap.get(editor.state.doc.child(1)).map[0];
    assert.equal(
        editor
            .chain()
            .insertContentAt(1, { type: 'text', text: prefix })
            .command(mergeAdjacentCell(tablePos, cellPos, 'right'))
            .run(),
        true,
    );
    assert.equal(editor.state.doc.firstChild.textContent, 'Prefix Before');
    assert.equal(editor.state.doc.child(1).firstChild.firstChild.attrs.colspan, 2);
    assert.equal(editor.state.doc.child(1).firstChild.firstChild.textContent, '0:00:1');
    assert.equal(TableMap.get(editor.state.doc.child(1)).problems, null);
    assert.equal(undoDepth(editor.state), 1);
    assert.equal(editor.commands.undo(), true);
    assert.deepEqual(editor.getJSON(), original);
});

test('shared table command capability checks and invalid inputs never change content or history', (t) => {
    const editor = session(t, [table()]);
    const original = editor.getJSON();
    const cellPos = 1 + TableMap.get(editor.state.doc.firstChild).map[0];
    assert.equal(editor.can().command(growTable(0, 'row')), true);
    assert.equal(editor.can().command(mergeAdjacentCell(0, cellPos, 'right')), true);
    for (const command of [
        growTable(-1, 'row'),
        growTable(0, 'invalid'),
        growTable(0.5, 'column'),
        mergeAdjacentCell(-1, cellPos, 'right'),
        mergeAdjacentCell(0, 0, 'right'),
        mergeAdjacentCell(0, String(cellPos), 'right'),
        mergeAdjacentCell(0, cellPos, 'invalid'),
    ])
        assert.equal(editor.commands.command(command), false);
    assert.deepEqual(editor.getJSON(), original);
    assert.equal(undoDepth(editor.state), 0);
    editor.setEditable(false, false);
    assert.equal(editor.commands.command(growTable(0, 'row')), false);
    assert.equal(editor.commands.command(mergeAdjacentCell(0, cellPos, 'right')), false);
    assert.deepEqual(editor.getJSON(), original);
    assert.equal(undoDepth(editor.state), 0);
});
