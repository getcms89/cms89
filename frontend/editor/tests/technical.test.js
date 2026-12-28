import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestDom } from '../../tests/helpers/svelte.js';
import { createEditor } from '../core/create-editor.js';
import { canRunAction } from '../core/actions.js';
import { insertPattern } from '../core/patterns.js';
import { diagram, markedLine } from '../core/source-tools.js';
import { getSchema } from '@tiptap/core';
import { EditorState } from '@tiptap/pm/state';
import { contentExtensions } from '../core/extensions.js';
import { insertTechnical } from '../core/technical-nodes.js';
import { tokens } from '../core/tokens.js';

const schema = getSchema(contentExtensions());
for (const id of ['accordion', 'mermaid', 'tableOfContents']) {
    test('Insert and reload ' + id, () => {
        const state = EditorState.create({
            schema,
            doc: schema.nodes.doc.create(null, schema.nodes.paragraph.create()),
        });
        const tr = state.tr;
        assert.ok(insertTechnical(id)({ state, tr }));
        tr.doc.check();
        const restored = schema.nodeFromJSON(tr.doc.toJSON());
        assert.equal(restored.firstChild.type.name, id);
        if (id === 'accordion') assert.equal(restored.firstChild.firstChild.type.name, 'accordionSummary');
        if (id === 'mermaid') assert.match(restored.textContent, /flowchart/);
    });
}
test('Highlighting preserves source, code settings and ranges', () => {
    const source = '<?php echo "<b>";';
    const attrs = { language: 'php', filename: 'index.php', lineNumbers: true, highlight: '1,3-5' };
    const code = schema.nodes.codeBlock.create(attrs, schema.text(source));
    assert.deepEqual({ ...schema.nodeFromJSON(code.toJSON()).attrs }, attrs);
    const parts = [];
    tokens(source, 'php', (text, style) => parts.push({ text, style }));
    assert.equal(parts.map((part) => part.text).join(''), source);
    assert.ok(parts.some((part) => part.style));
    assert.equal(markedLine(attrs.highlight, 4), true);
    assert.equal(markedLine(attrs.highlight, 2), false);
});

function mount(t, content) {
    const dom = createTestDom('https://cms.test/');
    dom.install('ClipboardEvent', dom.window.ClipboardEvent);
    const element = document.createElement('div');
    document.body.append(element);
    const editor = createEditor({ element, document: { type: 'doc', version: 1, content } });
    t.after(async () => {
        editor.destroy();
        await dom.cleanup();
    });
    return editor;
}

test('Copy and paste preserve numeric filenames and single-line highlighting', (t) => {
    const editor = mount(t, [
        {
            type: 'codeBlock',
            attrs: { highlight: '3', filename: '123', lineNumbers: true },
            content: [{ type: 'text', text: 'a\nb\nc' }],
        },
        { type: 'paragraph' },
    ]);
    editor.commands.setNodeSelection(0);
    const html = editor.view.serializeForClipboard(editor.state.selection.content()).dom.innerHTML;
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    editor.view.pasteHTML(html);
    const blocks = editor.getJSON().content.filter((node) => node.type === 'codeBlock');
    assert.equal(blocks.length, 2);
    assert.deepEqual(blocks[1].attrs, blocks[0].attrs);
    assert.equal(blocks[1].attrs.highlight, '3');
    assert.equal(blocks[1].attrs.filename, '123');
    editor.commands.setContent('<pre highlight="wrong"><code>abc</code></pre>');
    assert.equal(editor.state.doc.firstChild.attrs.highlight, null);
});

test('Mermaid stays inside an accordion when inserting and pasting from VS Code', (t) => {
    const editor = mount(t, [
        {
            type: 'accordion',
            content: [{ type: 'accordionSummary', content: [{ type: 'text', text: 'Title' }] }, { type: 'paragraph' }],
        },
    ]);
    editor.commands.setTextSelection(9);
    assert.ok(editor.commands.command(insertTechnical('mermaid')));
    const node = editor.state.doc.firstChild.lastChild;
    assert.equal(node.type.name, 'mermaid');
    const start = editor.state.selection.$from.start();
    editor.commands.setTextSelection({ from: start, to: start + node.content.size });
    const clipboardData = {
        getData: (type) =>
            ({ 'text/plain': 'graph TD\r\nA-->B', 'vscode-editor-data': '{"mode":"mermaid"}' })[type] || '',
    };
    const handled = editor.view.pasteText(clipboardData.getData('text/plain'), { clipboardData });
    assert.ok(handled);
    const pasted = editor.state.doc.firstChild.lastChild;
    assert.equal(pasted.type.name, 'mermaid');
    assert.equal(pasted.textContent, 'graph TD\nA-->B');
});

test('Silent editability changes update source controls without a document edit', (t) => {
    const editor = mount(t, [{ type: 'codeBlock' }, { type: 'mermaid' }]);
    const before = editor.getJSON();
    for (const editable of [false, true]) {
        editor.setEditable(editable, false);
        for (const label of ['Code language', 'Diagram template', 'Filename']) {
            assert.equal(document.querySelector('[aria-label="' + label + '"]').disabled, !editable);
        }
        assert.equal(document.querySelector('[aria-label="Diagram view"]').disabled, false);
    }
    assert.deepEqual(editor.getJSON(), before);
});

test('Nested contents blocks cannot be duplicated by command, pattern, or paste', (t) => {
    const toc = { type: 'tableOfContents' };
    const editor = mount(t, [{ type: 'section', content: [toc, { type: 'paragraph' }] }, { type: 'paragraph' }]);
    editor.commands.setTextSelection(3);
    assert.equal(canRunAction(editor, 'blockDuplicate'), false);
    assert.equal(canRunAction(editor, 'tableOfContents'), false);
    const before = editor.getJSON();
    assert.equal(insertPattern(editor, { type: 'doc', version: 1, content: [toc] }), false);
    editor.view.pasteHTML('<nav class="content-outline"></nav>');
    assert.deepEqual(editor.getJSON(), before);
});

test('Empty and offscreen diagrams do not launch renderers', async (t) => {
    const dom = createTestDom('https://cms.test/');
    t.after(() => dom.cleanup());
    let notify;
    dom.install(
        'IntersectionObserver',
        class {
            constructor(callback) {
                notify = callback;
            }
            observe() {}
            disconnect() {}
        },
    );
    const target = document.createElement('div');
    document.body.append(target);
    diagram(target, ' ');
    assert.equal(notify, undefined);
    const dispose = diagram(target, 'graph LR;A-->B');
    notify([{ isIntersecting: false }]);
    await Promise.resolve();
    assert.equal(document.querySelector('iframe'), null);
    notify([{ isIntersecting: true }]);
    dispose();
    await Promise.resolve();
    assert.equal(document.querySelector('iframe'), null);
});
