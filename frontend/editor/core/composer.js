import { Node } from '@tiptap/core';
import { EditorState, Plugin, TextSelection } from '@tiptap/pm/state';
import { Fragment } from '@tiptap/pm/model';
import { closeHistory } from '@tiptap/pm/history';
import { safeLink } from './blocks.js';
import { normalizeEmbedSource } from './embed-policy.js';
import { insertBlocksAtSelection, nodePosition } from './block-insertion.js';
import { ComposerView } from './composer-view.js';

export const composerLayouts = ['two', 'three', 'left-wide', 'right-wide'];
const content =
    'paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock | mermaid | accordion | tableOfContents | horizontalRule | callout | table | image | gallery | file | video | dynamicBlock | button | linkCard | embed';
const choice = (value, values, fallback) => (values.includes(value) ? value : fallback);
// eslint-disable-next-line no-control-regex -- matches control characters on purpose
const controlCharacters = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/;
const short = (value, max) =>
    typeof value === 'string' && Array.from(value).length <= max && !controlCharacters.test(value);
export const composerNames = {
    section: 'Section',
    columns: 'Columns',
    button: 'Button',
    linkCard: 'Link card',
    embed: 'Embed',
};
export function composerAttributes(type, attrs) {
    if (type === 'section')
        return (
            ['default', 'subtle', 'accent'].includes(attrs.tone) &&
            ['content', 'wide'].includes(attrs.width) &&
            ['compact', 'normal', 'spacious'].includes(attrs.spacing)
        );
    if (type === 'columns') return composerLayouts.includes(attrs.layout);
    if (type === 'button')
        return (
            short(attrs.label, 120) &&
            attrs.label.trim() !== '' &&
            short(attrs.href, 2000) &&
            safeLink(attrs.href) &&
            ['primary', 'secondary'].includes(attrs.variant) &&
            ['left', 'center', 'right'].includes(attrs.align)
        );
    if (type === 'linkCard')
        return (
            short(attrs.title, 160) &&
            attrs.title.trim() !== '' &&
            short(attrs.description, 500) &&
            short(attrs.href, 2000) &&
            safeLink(attrs.href)
        );
    return (
        type === 'embed' &&
        short(attrs.title, 160) &&
        attrs.title.trim() !== '' &&
        short(attrs.url, 2000) &&
        (attrs.url === '' || !!normalizeEmbedSource(attrs.url))
    );
}
export function insertComposer(type) {
    return ({ editor, state, tr, dispatch }) => {
        if (!editor?.isEditable || !state.schema.nodes[type] || !composerNames[type]) return false;
        const paragraph = () => state.schema.nodes.paragraph.create();
        let node;
        if (type === 'section') node = state.schema.nodes.section.create(null, [paragraph()]);
        else if (type === 'columns')
            node = state.schema.nodes.columns.create(null, [
                state.schema.nodes.column.create(null, [paragraph()]),
                state.schema.nodes.column.create(null, [paragraph()]),
            ]);
        else node = state.schema.nodes[type].create();
        const containers =
            type === 'section' ? ['doc'] : type === 'columns' ? ['doc', 'section'] : ['doc', 'section', 'column'];
        if (!dispatch) {
            const probe = EditorState.create({ schema: state.schema, doc: tr.doc, selection: tr.selection }).tr;
            return !!insertBlocksAtSelection(probe, [node, paragraph()], {
                containers,
                selectInside: type === 'section' || type === 'columns',
            });
        }
        if (
            !insertBlocksAtSelection(tr, [node, paragraph()], {
                containers,
                selectInside: type === 'section' || type === 'columns',
            })
        )
            return false;
        dispatch(closeHistory(tr.scrollIntoView()));
        return true;
    };
}
export function updateComposer(position, attrs) {
    return ({ editor, state, tr, dispatch }) => {
        if (!editor?.isEditable || !Number.isInteger(position) || position < 0 || position >= tr.doc.content.size)
            return false;
        const node = tr.doc.nodeAt(position);
        if (!node || !composerNames[node.type.name]) return false;
        const next = { ...node.attrs, ...attrs };
        if (!composerAttributes(node.type.name, next)) return false;
        if (node.type.name === 'embed' && next.url) next.url = normalizeEmbedSource(next.url).sourceUrl;
        if (JSON.stringify(next) === JSON.stringify(node.attrs)) return false;
        if (dispatch) {
            if (node.type.name === 'columns') {
                const target = next.layout === 'three' ? 3 : 2;
                const children = [];
                node.forEach((child) => children.push(child));
                while (children.length < target)
                    children.push(state.schema.nodes.column.create(null, [state.schema.nodes.paragraph.create()]));
                while (children.length > target) {
                    const extra = children.pop(),
                        last = children.pop();
                    children.push(state.schema.nodes.column.create(null, last.content.append(extra.content)));
                }
                tr.replaceWith(position, position + node.nodeSize, node.type.create(next, children));
            } else tr.setNodeMarkup(position, null, next);
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
export function unwrapComposer(position) {
    return ({ editor, tr, dispatch }) => {
        const node = Number.isInteger(position) ? tr.doc.nodeAt(position) : null;
        if (!editor?.isEditable || !node || !['section', 'columns'].includes(node.type.name)) return false;
        const children = [];
        node.forEach((child) => {
            if (node.type.name === 'columns') child.forEach((block) => children.push(block));
            else children.push(child);
        });
        const parent = tr.doc.resolve(position).parent,
            index = tr.doc.resolve(position).index();
        if (!parent.canReplace(index, index + 1, Fragment.fromArray(children))) return false;
        if (dispatch) {
            tr.replaceWith(position, position + node.nodeSize, children);
            tr.setSelection(TextSelection.near(tr.doc.resolve(position + 1)));
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
export function addComposerParagraph(position) {
    return ({ editor, tr, state, dispatch }) => {
        const node = Number.isInteger(position) ? tr.doc.nodeAt(position) : null;
        if (!editor?.isEditable || !node || !['section', 'column'].includes(node.type.name)) return false;
        const last = node.lastChild;
        let target = position + node.nodeSize - 1;
        if (last?.type.name === 'paragraph' && !last.content.size) target -= last.nodeSize;
        else if (dispatch) tr.insert(target, state.schema.nodes.paragraph.create());
        if (dispatch) {
            tr.setSelection(TextSelection.near(tr.doc.resolve(target + 1))).scrollIntoView();
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
function parsed(element, defaults) {
    return Object.fromEntries(
        Object.entries(defaults).map(([key, fallback]) => [key, element.dataset[key] || fallback]),
    );
}
const view = (props) => new ComposerView(props);
export const Section = Node.create({
    addOptions() {
        return { mediaDetailsKinds: [] };
    },
    name: 'section',
    group: 'composerRoot',
    content: '(' + content + ' | columns)+',
    defining: true,
    isolating: true,
    addAttributes() {
        return { tone: { default: 'default' }, width: { default: 'content' }, spacing: { default: 'normal' } };
    },
    parseHTML() {
        return [
            {
                tag: 'section.composer-section',
                contentElement: '.composer-section-inner',
                getAttrs: (element) => ({
                    tone: choice(element.dataset.tone, ['default', 'subtle', 'accent'], 'default'),
                    width: choice(element.dataset.width, ['content', 'wide'], 'content'),
                    spacing: choice(element.dataset.spacing, ['compact', 'normal', 'spacious'], 'normal'),
                }),
            },
        ];
    },
    renderHTML({ node }) {
        return [
            'section',
            {
                class: 'composer-section',
                'data-tone': node.attrs.tone,
                'data-width': node.attrs.width,
                'data-spacing': node.attrs.spacing,
            },
            ['div', { class: 'composer-section-inner' }, 0],
        ];
    },
    addNodeView() {
        return (props) => new ComposerView({ ...props, mediaDetailsKinds: this.options.mediaDetailsKinds });
    },
});
export const Columns = Node.create({
    name: 'columns',
    group: 'composerRoot',
    content: 'column{2,3}',
    defining: true,
    isolating: true,
    addAttributes() {
        return { layout: { default: 'two' } };
    },
    parseHTML() {
        return [
            {
                tag: 'div.composer-columns',
                getAttrs: (element) => ({
                    layout: choice(
                        element.dataset.layout,
                        composerLayouts,
                        element.children.length === 3 ? 'three' : 'two',
                    ),
                }),
            },
        ];
    },
    renderHTML({ node }) {
        return ['div', { class: 'composer-columns', 'data-layout': node.attrs.layout }, 0];
    },
    addNodeView() {
        return view;
    },
    addProseMirrorPlugins() {
        return [
            new Plugin({
                filterTransaction: (tr) => {
                    if (!tr.docChanged) return true;
                    let valid = true;
                    tr.doc.descendants((node) => {
                        if (
                            node.type.name === 'columns' &&
                            (!composerLayouts.includes(node.attrs.layout) ||
                                node.childCount !== (node.attrs.layout === 'three' ? 3 : 2))
                        )
                            valid = false;
                    });
                    return valid;
                },
            }),
        ];
    },
});
export const Column = Node.create({
    addOptions() {
        return { mediaDetailsKinds: [] };
    },
    name: 'column',
    content: '(' + content + ')+',
    defining: true,
    isolating: true,
    parseHTML() {
        return [{ tag: 'div.composer-column' }];
    },
    renderHTML() {
        return ['div', { class: 'composer-column' }, 0];
    },
    addNodeView() {
        return (props) => new ComposerView({ ...props, mediaDetailsKinds: this.options.mediaDetailsKinds });
    },
});
export const Button = Node.create({
    name: 'button',
    group: 'rootBlock',
    atom: true,
    selectable: true,
    addAttributes() {
        return {
            label: { default: 'Button' },
            href: { default: '/' },
            variant: { default: 'primary' },
            align: { default: 'left' },
        };
    },
    parseHTML() {
        return [
            {
                tag: 'div.composer-button',
                getAttrs: (element) => {
                    const link = element.querySelector('a');
                    const attrs = {
                        label: link?.textContent || 'Button',
                        href: link?.getAttribute('href') || '/',
                        variant: link?.dataset.variant || 'primary',
                        align: element.dataset.align || 'left',
                    };
                    return composerAttributes('button', attrs) ? attrs : false;
                },
            },
        ];
    },
    renderHTML({ node }) {
        return [
            'div',
            { class: 'composer-button', 'data-align': node.attrs.align },
            [
                'a',
                {
                    class: 'composer-button-link',
                    'data-variant': node.attrs.variant,
                    href: composerAttributes('button', node.attrs) ? node.attrs.href : null,
                },
                node.attrs.label,
            ],
        ];
    },
    addNodeView() {
        return view;
    },
});
export const LinkCard = Node.create({
    name: 'linkCard',
    group: 'rootBlock',
    atom: true,
    selectable: true,
    addAttributes() {
        return { title: { default: 'Useful link' }, description: { default: '' }, href: { default: '/' } };
    },
    parseHTML() {
        return [
            {
                tag: 'a.composer-link-card',
                priority: 100,
                getAttrs: (element) => {
                    const attrs = {
                        title:
                            element.querySelector('.composer-link-card-title')?.textContent ||
                            element.textContent ||
                            'Useful link',
                        description: element.querySelector('.composer-link-card-description')?.textContent || '',
                        href: element.getAttribute('href') || '/',
                    };
                    return composerAttributes('linkCard', attrs) ? attrs : false;
                },
            },
        ];
    },
    renderHTML({ node }) {
        return [
            'a',
            { class: 'composer-link-card', href: composerAttributes('linkCard', node.attrs) ? node.attrs.href : null },
            ['strong', { class: 'composer-link-card-title' }, node.attrs.title],
            ['span', { class: 'composer-link-card-description' }, node.attrs.description],
        ];
    },
    addNodeView() {
        return view;
    },
});
export const Embed = Node.create({
    name: 'embed',
    group: 'rootBlock',
    atom: true,
    selectable: true,
    addAttributes() {
        return { url: { default: '' }, title: { default: 'Embedded content' } };
    },
    parseHTML() {
        return [
            {
                tag: 'figure.composer-embed',
                getAttrs: (element) => {
                    const attrs = parsed(element, { url: '', title: 'Embedded content' });
                    return composerAttributes('embed', attrs) ? attrs : false;
                },
            },
        ];
    },
    renderHTML({ node }) {
        const source = normalizeEmbedSource(node.attrs.url);
        return [
            'figure',
            { class: 'composer-embed', 'data-url': source?.sourceUrl || '', 'data-title': node.attrs.title },
            ['a', { href: source?.sourceUrl || null }, node.attrs.title || 'Embedded content'],
        ];
    },
    addNodeView() {
        return view;
    },
});
export const composerExtensions = [Section, Columns, Column, Button, LinkCard, Embed];
export { nodePosition };
