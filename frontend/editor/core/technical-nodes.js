import { Node } from '@tiptap/core';
import CodeBlock from '@tiptap/extension-code-block';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { insertBlocksAtSelection } from './block-insertion.js';
import { button, copyButton, diagram, markedLine } from './source-tools.js';

const samples = {
    Flowchart: 'flowchart LR\n    Draft --> Review --> Published',
    Sequence: 'sequenceDiagram\n    Client->>Server: Request\n    Server-->>Client: Response',
    Class: 'classDiagram\n    Article --> Author',
    'Entity relationship': 'erDiagram\n    AUTHOR ||--o{ ARTICLE : writes',
};
// ProseMirror nodes are immutable. Reuse the scan for toolbar queries and old drafts.
const outlines = new WeakMap();
function outlineInfo(node) {
    if (!outlines.has(node)) {
        let count = node.type.name === 'tableOfContents' ? 1 : 0;
        let first = null;
        node.descendants((child, pos) => {
            if (child.type.name === 'tableOfContents') {
                first ??= pos;
                count++;
            }
            return !child.isTextblock;
        });
        outlines.set(node, { first, count });
    }
    return outlines.get(node);
}
export function outlineCount(node) {
    return outlineInfo(node).count;
}
export function insertTechnical(id) {
    return ({ tr, state }) => {
        const { nodes } = state.schema;
        if (id === 'tableOfContents' && outlineCount(tr.doc)) return false;
        let content;
        if (id === 'accordion')
            content = [nodes.accordionSummary.create(null, state.schema.text('Details')), nodes.paragraph.create()];
        if (id === 'mermaid') content = state.schema.text(samples.Flowchart);
        return !!insertBlocksAtSelection(tr, [nodes[id].create(null, content)], {
            selectInside: true,
            containers: id === 'mermaid' ? ['doc', 'section', 'column', 'accordion'] : undefined,
        });
    };
}
function select(bar, label, items) {
    const el = document.createElement('select');
    el.setAttribute('aria-label', label);
    for (const name of items) {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name || 'Plain text';
        el.append(option);
    }
    bar.append(el);
    return el;
}
function sourceView({ node, view, getPos, editor }) {
    const mermaid = node.type.name === 'mermaid';
    const dom = document.createElement('div');
    dom.className = 'technical-block';
    const bar = document.createElement('div');
    bar.className = 'source-bar';
    bar.contentEditable = 'false';
    const pre = document.createElement('pre');
    const contentDOM = document.createElement('code');
    pre.append(contentDOM);
    const preview = document.createElement('div');
    preview.className = 'diagram-preview';
    preview.contentEditable = 'false';
    dom.append(bar, pre);
    let sync, timer, dispose;
    if (mermaid) {
        dom.append(preview);
        const mode = select(bar, 'Diagram view', ['Split', 'Source', 'Preview']);
        const templates = select(bar, 'Diagram template', ['Template…', ...Object.keys(samples)]);
        templates.onchange = () => {
            if (!editor.isEditable) return;
            const sample = samples[templates.value];
            templates.selectedIndex = 0;
            if (
                sample &&
                (!node.textContent ||
                    Object.values(samples).includes(node.textContent) ||
                    window.confirm('Replace this diagram with the template?'))
            ) {
                const start = getPos() + 1;
                view.dispatch(view.state.tr.insertText(sample, start, start + node.content.size));
            }
        };
        function render() {
            clearTimeout(timer);
            dispose?.();
            pre.hidden = mode.value === 'Preview';
            preview.hidden = mode.value === 'Source';
            dom.classList.toggle('split-diagram', mode.value === 'Split');
            if (!preview.hidden)
                timer = setTimeout(() => {
                    dispose = diagram(preview, node.textContent);
                }, 350);
        }
        mode.onchange = render;
        sync = render;
    } else {
        const languages =
            'bash c cpp csharp css diff go graphql html ini java javascript json kotlin lua markdown perl php python r ruby rust scss shell sql swift typescript xml yaml'.split(
                ' ',
            );
        const lang = select(bar, 'Code language', ['', ...languages]);
        function change(key, value) {
            const pos = getPos();
            if (pos !== undefined && editor.isEditable)
                view.dispatch(view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, [key]: value }));
        }
        lang.onchange = () => change('language', lang.value || null);
        const fields = {};
        for (const [key, label, max] of [
            ['filename', 'Filename', 160],
            ['highlight', 'Highlight 1,3-5', 419],
        ]) {
            const el = document.createElement('input');
            el.placeholder = label;
            el.setAttribute('aria-label', label);
            el.maxLength = max;
            if (key === 'highlight') el.pattern = highlightPattern.source;
            el.onchange = () => {
                if (el.reportValidity()) change(key, el.value || null);
                else el.value = node.attrs[key] || '';
            };
            bar.append(el);
            fields[key] = el;
        }
        const lines = button(bar, 'Lines', () => change('lineNumbers', !node.attrs.lineNumbers));
        sync = () => {
            const value = node.attrs.language || '';
            if (value && ![...lang.options].some((o) => o.value === value)) {
                const option = document.createElement('option');
                option.value = option.textContent = value;
                lang.append(option);
            }
            lang.value = value;
            for (const [key, field] of Object.entries(fields)) field.value = node.attrs[key] || '';
            lines.setAttribute('aria-pressed', String(!!node.attrs.lineNumbers));
            dom.dataset.lines = node.attrs.lineNumbers ? 'yes' : 'no';
        };
    }
    const copy = copyButton(bar, () => node.textContent);
    for (const control of bar.querySelectorAll('input, select, button')) {
        if (control.getAttribute('aria-label') === 'Diagram view' || control === copy) continue;
        control.dataset.sourceEdit = '';
        control.disabled = !editor.isEditable;
    }
    sync();
    return {
        dom,
        contentDOM,
        stopEvent: (event) => bar.contains(event.target) || preview.contains(event.target),
        ignoreMutation: (m) => m.type !== 'selection' && !contentDOM.contains(m.target),
        update(next) {
            if (next.type !== node.type) return false;
            node = next;
            sync();
            return true;
        },
        destroy() {
            clearTimeout(timer);
            dispose?.();
        },
    };
}

const key = new PluginKey('sourceColors');
function colors() {
    // Typing in prose should not re-tokenize every unchanged code sample.
    const styles = new WeakMap();
    let tokenize;
    let loading = false;
    function decorate(doc) {
        const decorations = [];
        doc.descendants((node, pos) => {
            if (node.type.name !== 'codeBlock') return;
            const from = pos + 1;
            const { language, highlight, lineNumbers } = node.attrs;
            if (language && tokenize) {
                if (!styles.has(node)) {
                    const spans = [];
                    let offset = 0;
                    tokenize(node.textContent, language, (text, style) => {
                        if (style && text) spans.push({ start: offset, end: offset + text.length, style });
                        offset += text.length;
                    });
                    styles.set(node, spans);
                }
                for (const { start, end, style } of styles.get(node))
                    decorations.push(Decoration.inline(from + start, from + end, { class: style }));
            }
            if (!highlight && !lineNumbers) return;
            let offset = pos + 1;
            node.textContent.split('\n').forEach((line, i) => {
                if (line && markedLine(highlight, i + 1))
                    decorations.push(Decoration.inline(offset, offset + line.length, { class: 'marked-line' }));
                if (lineNumbers)
                    decorations.push(
                        Decoration.widget(
                            offset,
                            () => {
                                const el = document.createElement('span');
                                el.className = 'source-number';
                                el.dataset.number = String(i + 1);
                                return el;
                            },
                            { side: -1 },
                        ),
                    );
                offset += line.length + 1;
            });
        });
        return DecorationSet.create(doc, decorations);
    }
    return new Plugin({
        key,
        state: {
            init: (_, state) => decorate(state.doc),
            apply: (tr, prev) => (tr.docChanged || tr.getMeta(key) ? decorate(tr.doc) : prev),
        },
        props: { decorations: (state) => key.getState(state) },
        view(view) {
            function update() {
                if (loading) return;
                let needed = false;
                view.state.doc.descendants((node) => {
                    if (node.type.name === 'codeBlock' && node.attrs.language) needed = true;
                });
                if (!needed) return;
                loading = true;
                import('./tokens.js').then((module) => {
                    tokenize = module.tokens;
                    if (!view.isDestroyed) view.dispatch(view.state.tr.setMeta(key, true));
                });
            }
            update();
            return { update };
        },
    });
}
// setEditable(..., false) updates the ProseMirror view without a document event.
function sourceControls() {
    return new Plugin({
        view(view) {
            let editable = view.editable;
            return {
                update(current) {
                    if (editable === current.editable) return;
                    editable = current.editable;
                    for (const field of current.dom.querySelectorAll('[data-source-edit]')) field.disabled = !editable;
                },
            };
        },
    });
}
const highlightPattern = /^[0-9]{1,6}(-[0-9]{1,6})?(,[0-9]{1,6}(-[0-9]{1,6})?){0,29}$/;
const Code = CodeBlock.extend({
    addAttributes() {
        return {
            ...this.parent(),
            filename: {
                default: null,
                parseHTML: (el) => {
                    const value = el.getAttribute('filename');
                    return value && value.length <= 160 && !/\p{Cc}/u.test(value) ? value : null;
                },
            },
            highlight: {
                default: null,
                parseHTML: (el) => {
                    const value = el.getAttribute('highlight');
                    return value && highlightPattern.test(value) ? value : null;
                },
            },
            lineNumbers: { default: false, parseHTML: (el) => el.getAttribute('linenumbers') === 'true' },
        };
    },
    addNodeView() {
        return sourceView;
    },
    addProseMirrorPlugins() {
        return [...this.parent(), colors(), sourceControls()];
    },
});
const Mermaid = Node.create({
    name: 'mermaid',
    // Handle source text before CodeBlock's VS Code clipboard plugin.
    priority: 110,
    addProseMirrorPlugins() {
        return [
            new Plugin({
                props: {
                    handlePaste(view, event) {
                        const { selection } = view.state;
                        if (
                            !selection.$from.sameParent(selection.$to) ||
                            selection.$from.parent.type.name !== 'mermaid'
                        )
                            return false;
                        const text = event.clipboardData?.getData('text/plain');
                        if (!text) return false;
                        view.dispatch(
                            view.state.tr
                                .insertText(text.replace(/\r\n?/g, '\n'))
                                .setMeta('paste', true)
                                .setMeta('uiEvent', 'paste')
                                .scrollIntoView(),
                        );
                        return true;
                    },
                },
            }),
        ];
    },
    group: 'rootBlock',
    content: 'text*',
    marks: '',
    code: true,
    defining: true,
    parseHTML: () => [{ tag: 'pre[data-mermaid]', priority: 100, preserveWhitespace: 'full' }],
    renderHTML: () => ['pre', { 'data-mermaid': '' }, ['code', 0]],
    addNodeView() {
        return sourceView;
    },
    addKeyboardShortcuts() {
        return { Enter: () => this.editor.isActive('mermaid') && this.editor.commands.newlineInCode() };
    },
});
const Accordion = Node.create({
    name: 'accordion',
    group: 'rootBlock',
    content:
        'accordionSummary (paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock | mermaid | callout | table | image)+',
    isolating: true,
    defining: true,
    addNodeView() {
        return () => {
            const dom = document.createElement('details');
            dom.className = 'content-accordion';
            dom.open = true;
            // A native disclosure toggle changes only the view, not the saved document.
            return {
                dom,
                contentDOM: dom,
                ignoreMutation: (mutation) =>
                    mutation.target === dom && mutation.type === 'attributes' && mutation.attributeName === 'open',
            };
        };
    },
    parseHTML: () => [{ tag: 'details.content-accordion' }],
    renderHTML: () => ['details', { class: 'content-accordion', open: '' }, 0],
});
const Summary = Node.create({
    name: 'accordionSummary',
    content: 'text*',
    marks: '',
    defining: true,
    parseHTML: () => [{ tag: 'summary' }],
    renderHTML: () => ['summary', 0],
    addKeyboardShortcuts() {
        return {
            Enter: () => {
                if (!this.editor.isActive('accordionSummary')) return false;
                return this.editor.commands.setTextSelection(this.editor.state.selection.$from.after() + 1);
            },
        };
    },
});
const Toc = Node.create({
    name: 'tableOfContents',
    addProseMirrorPlugins() {
        return [
            new Plugin({
                filterTransaction(tr, state) {
                    if (!tr.docChanged) return true;
                    const next = outlineCount(tr.doc);
                    return next <= 1 || next < outlineCount(state.doc);
                },
            }),
        ];
    },
    group: 'rootBlock',
    atom: true,
    parseHTML: () => [{ tag: 'nav.content-outline' }],
    renderHTML: () => ['nav', { class: 'content-outline' }],
    addNodeView() {
        return ({ editor, getPos }) => {
            const dom = document.createElement('nav');
            dom.className = 'content-outline';
            const update = () => {
                // An older draft can contain duplicates. Let the author remove them.
                if (outlineInfo(editor.state.doc).first !== getPos()) {
                    dom.textContent = 'Remove this extra table of contents before saving.';
                    return;
                }
                const title = document.createElement('strong');
                title.textContent = 'Table of contents';
                dom.replaceChildren(title);
                editor.state.doc.descendants((node, pos) => {
                    if (node.type.name === 'heading' && [2, 3].includes(node.attrs.level) && node.textContent.trim()) {
                        const link = button(dom, node.textContent, () =>
                            editor
                                .chain()
                                .focus()
                                .setTextSelection(pos + 1)
                                .scrollIntoView()
                                .run(),
                        );
                        link.dataset.level = node.attrs.level;
                    }
                });
                if (dom.childElementCount === 1) dom.append('Add a heading or subheading to generate links.');
            };
            update();
            editor.on('update', update);
            return {
                dom,
                stopEvent: (e) => !!e.target.closest('button'),
                ignoreMutation: () => true,
                destroy: () => editor.off('update', update),
            };
        };
    },
});
export const technicalExtensions = [Code, Mermaid, Accordion, Summary, Toc];
