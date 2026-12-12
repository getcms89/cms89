import { closeHistory, undoDepth, redoDepth } from '@tiptap/pm/history';
import { blocks, calloutTones } from './blocks.js';
import { textColors, highlightColors } from './text-formatting.js';
import { changeBlock } from './block-actions.js';
import { conversions, convertBlock } from './block-conversions.js';
import { alignText } from './alignment.js';
import { canGrowTable, mergeTableCells, growTable, mergeAdjacentCell } from './table-actions.js';
import { changeTextCase, symbols } from './writing-actions.js';
import {
    customBlockDefinitions,
    customBlockDefinition,
    insertDynamicBlock,
    canInsertDynamicBlock,
} from './dynamic-block.js';

const format = (id, label, glyph, command, keywords = '') => ({
    id,
    label,
    glyph,
    group: 'Formatting',
    hint: 'Format selected text or what you type next',
    keywords,
    apply: (chain) => chain[command](),
});
export const actions = [
    ...blocks.map((block) => ({ ...block, group: 'Blocks', external: block.action || null })),
    {
        id: 'heading4',
        label: 'Small heading',
        glyph: 'H₄',
        group: 'Blocks',
        hint: 'Heading level 4',
        apply: (chain) => chain.setHeading({ level: 4 }),
    },
    format('bold', 'Bold', 'B', 'toggleBold', 'strong'),
    format('italic', 'Italic', 'I', 'toggleItalic', 'emphasis'),
    format('underline', 'Underline', 'U', 'toggleUnderline'),
    format('strike', 'Strikethrough', 'S', 'toggleStrike', 'strike crossed out'),
    format('code', 'Inline code', '‹›', 'toggleCode', 'monospace'),
    {
        id: 'link',
        label: 'Link',
        glyph: '↗',
        group: 'Formatting',
        hint: 'Add or edit a link',
        external: 'link',
        apply: (chain, payload) => chain.extendMarkRange('link').setLink({ href: payload.href }),
    },
    {
        id: 'unlink',
        label: 'Remove link',
        glyph: '↗',
        group: 'Formatting',
        hint: 'Keep the text and remove its link',
        apply: (chain) => chain.extendMarkRange('link').unsetLink(),
    },
    ...[
        ['superscript', 'Superscript', 'x²'],
        ['subscript', 'Subscript', 'x₂'],
    ].map(([id, label, glyph]) => ({
        id,
        label,
        glyph,
        group: 'Formatting',
        hint: 'Format selected text or what you type next',
        apply: (chain) => chain.toggleMark(id),
    })),
    {
        id: 'clearFormatting',
        label: 'Clear formatting',
        glyph: 'Tx',
        group: 'Formatting',
        hint: 'Remove inline styles and links',
        keywords: 'reset plain',
        apply: (chain) => chain.unsetAllMarks(),
    },
    ...textColors.map(([tone, label, color]) => ({
        id: 'textColor:' + tone,
        label: label + ' text',
        glyph: 'A',
        color,
        group: 'Text color',
        hint: 'Set text color to ' + label.toLowerCase(),
        apply: (chain) => chain.setMark('textColor', { tone }),
    })),
    {
        id: 'defaultTextColor',
        label: 'Default text color',
        glyph: 'A',
        group: 'Text color',
        hint: 'Reset text color',
        apply: (chain) => chain.unsetMark('textColor'),
    },
    ...highlightColors.map(([tone, label, color]) => ({
        id: 'highlight:' + tone,
        label: label + ' highlight',
        glyph: '▰',
        color,
        group: 'Highlight',
        hint: 'Highlight text in ' + label.toLowerCase(),
        apply: (chain) => chain.setMark('highlight', { tone }),
    })),
    {
        id: 'removeHighlight',
        label: 'Remove highlight',
        glyph: '▱',
        group: 'Highlight',
        hint: 'Remove the highlight background',
        apply: (chain) => chain.unsetMark('highlight'),
    },
    ...['left', 'center', 'right', 'justify'].map((value) => ({
        id: 'align:' + value,
        label: value === 'justify' ? 'Justify text' : 'Align ' + value,
        glyph: { left: '≡', center: '≡', right: '≡', justify: '☰' }[value],
        group: 'Alignment',
        hint: 'Align selected paragraphs and headings',
        apply: (chain) => chain.command(alignText(value)),
    })),
    ...[
        ['upperCase', 'Uppercase', 'upper'],
        ['lowerCase', 'Lowercase', 'lower'],
        ['titleCase', 'Title case', 'title'],
    ].map(([id, label, mode]) => ({
        id,
        label,
        glyph: 'Aa',
        group: 'Writing',
        hint: 'Change selected text, or the current paragraph',
        keywords: 'case transform',
        apply: (chain) => chain.command(changeTextCase(mode)),
    })),
    ...symbols.map(([id, label, symbol, keywords]) => ({
        id: 'symbol:' + id,
        label,
        glyph: symbol,
        group: 'Symbols',
        hint: 'Insert ' + symbol,
        keywords: 'special character ' + keywords,
        apply: (chain) => chain.insertContent({ type: 'text', text: symbol }),
    })),
    {
        id: 'blockAfter',
        label: 'Add text below',
        glyph: '＋',
        group: 'Block actions',
        hint: 'Add a paragraph below the whole block',
        apply: (chain) => chain.command(changeBlock('after')),
    },
    {
        id: 'blockDuplicate',
        label: 'Duplicate block',
        glyph: '⧉',
        group: 'Block actions',
        hint: 'Duplicate the whole block',
        apply: (chain) => chain.command(changeBlock('duplicate')),
    },
    {
        id: 'blockRemove',
        label: 'Delete block',
        glyph: '×',
        group: 'Block actions',
        hint: 'Delete the whole block · Undo to restore',
        danger: true,
        apply: (chain) => chain.command(changeBlock('remove')),
    },
    ...conversions.map(([target, label]) => ({
        id: 'convert:' + target,
        label: 'Convert to ' + label.toLowerCase(),
        glyph: '↪',
        group: 'Turn into',
        hint: 'Convert the whole block while preserving its content',
        apply: (chain) => chain.command((props) => convertBlock(props.state.selection.$from.index(0), target)(props)),
    })),
    ...[
        ['row', 'Append row'],
        ['column', 'Append column'],
    ].map(([axis, label]) => ({
        id: 'tableAppend:' + axis,
        label,
        glyph: '＋',
        group: 'Table',
        hint: 'Add at the bottom or right edge of this table',
        requires: 'table',
        grow: axis,
        apply: (chain) => chain.command(appendTableAxis(axis)),
    })),
    ...calloutTones.map((tone) => ({
        id: 'callout:' + tone,
        label: tone[0].toUpperCase() + tone.slice(1) + ' callout',
        glyph: '!',
        group: 'Block actions',
        hint: 'Change this callout’s style',
        requires: 'callout',
        apply: (chain) => chain.updateAttributes('callout', { tone }),
    })),
    ...[
        ['tableRowBefore', 'Insert row above', 'addRowBefore', 'row'],
        ['tableRowAfter', 'Insert row below', 'addRowAfter', 'row'],
        ['tableColumnBefore', 'Insert column before', 'addColumnBefore', 'column'],
        ['tableColumnAfter', 'Insert column after', 'addColumnAfter', 'column'],
        ['tableDeleteRow', 'Delete row', 'deleteRow'],
        ['tableDeleteColumn', 'Delete column', 'deleteColumn'],
        ['tableToggleHeading', 'Toggle heading cells', 'toggleHeaderCell'],
        ['tableSplit', 'Split cell', 'splitCell'],
    ].map(([id, label, command, grow]) => ({
        id,
        label,
        glyph: '▦',
        group: 'Table',
        hint: 'Edit the table at the cursor',
        requires: 'table',
        grow,
        danger: label.startsWith('Delete'),
        apply: (chain) => chain[command](),
    })),
    ...[
        ['auto', 'Automatic', null],
        ['on', 'Pin when possible', true],
        ['off', 'Scroll with the table', false],
    ].map(([mode, label, pinFirstColumn]) => ({
        id: 'tablePin:' + mode,
        label,
        glyph: '▦',
        group: 'Table',
        hint: 'Pin the first column for readers on small screens',
        requires: 'table',
        pinFirstColumn,
        apply: (chain) =>
            chain.command(({ state, tr, dispatch }) => {
                const context = tableContext(state);
                if (!context) return false;
                if (dispatch && context.table.attrs.pinFirstColumn !== pinFirstColumn)
                    tr.setNodeAttribute(context.tablePos, 'pinFirstColumn', pinFirstColumn);
                return true;
            }),
    })),
    {
        id: 'tableMerge',
        label: 'Merge selected cells',
        glyph: '▦',
        group: 'Table',
        hint: 'Merge a rectangular cell selection',
        requires: 'table',
        apply: (chain) => chain.command(({ state, dispatch }) => mergeTableCells(state, dispatch)),
    },
    ...[
        ['right', 'Merge with cell to right'],
        ['below', 'Merge with cell below'],
    ].map(([direction, label]) => ({
        id: 'tableMerge:' + direction,
        label,
        glyph: '▦',
        group: 'Table',
        hint: 'Merge an adjacent cell and keep all text',
        requires: 'table',
        apply: (chain) => chain.command(mergeNeighbor(direction)),
    })),
    {
        id: 'imageDetails',
        label: 'Image details',
        glyph: '▧',
        group: 'Block actions',
        hint: 'Edit image, alternative text, caption, and size',
        requires: 'image',
        external: 'imageDetails',
    },
    ...['file', 'video', 'gallery'].map((kind) => ({
        id: kind + 'Details',
        label: kind === 'file' ? 'File details' : kind === 'gallery' ? 'Gallery details' : 'Video details',
        glyph: kind === 'file' ? '⇩' : kind === 'gallery' ? '▥' : '▶',
        group: 'Block actions',
        hint: 'Replace this ' + kind + ' or edit its details',
        requires: kind,
        external: kind + 'Details',
    })),
    {
        id: 'undo',
        label: 'Undo',
        glyph: '↶',
        group: 'History',
        hint: 'Undo your last edit',
        apply: (chain) => chain.undo(),
    },
    {
        id: 'redo',
        label: 'Redo',
        glyph: '↷',
        group: 'History',
        hint: 'Redo your last undone edit',
        apply: (chain) => chain.redo(),
    },
    {
        id: 'find',
        label: 'Find and replace',
        glyph: '⌕',
        group: 'Editor',
        hint: 'Search and replace document content',
        keywords: 'search',
        external: 'find',
    },
];
const byId = new Map(actions.map((action) => [action.id, action]));
export function customBlockActions(editor) {
    return customBlockDefinitions(editor).map((block) => ({
        id: 'dynamic:' + block.name,
        label: block.label,
        glyph: block.glyph || '▦',
        group: 'Blocks',
        hint: block.description || 'Insert live content',
        keywords: block.keywords || '',
        apply: (chain) => chain.command(insertDynamicBlock(block.name)),
    }));
}
export const getAction = (id, editor = null) =>
    byId.get(id) || customBlockActions(editor).find((action) => action.id === id);
export function matchingActions(query = '', editor = null) {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return [...actions, ...customBlockActions(editor)].filter((action) => {
        const readableId = action.id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[:_-]/g, ' ');
        const heading = /^heading([234])$/.exec(action.id);
        const aliases = heading ? ' h' + heading[1] + ' heading ' + heading[1] : '';
        const searchable = (
            action.label +
            ' ' +
            action.group +
            ' ' +
            action.hint +
            ' ' +
            action.id +
            ' ' +
            readableId +
            ' ' +
            aliases +
            ' ' +
            (action.keywords || '')
        ).toLowerCase();
        return terms.every((term) => searchable.includes(term));
    });
}
// Shared commands, deliberately different menus for different tasks.
const surfaceGroups = {
    slash: ['Blocks'],
    selection: ['Formatting', 'Text color', 'Highlight', 'Writing'],
    toolbar: [
        'Blocks',
        'Formatting',
        'Text color',
        'Highlight',
        'Alignment',
        'Writing',
        'Symbols',
        'History',
        'Editor',
    ],
    symbols: ['Symbols'],
};
export function actionsForSurface(surface, query = '', editor = null) {
    const groups = surfaceGroups[surface] || [];
    return matchingActions(query, editor).filter((action) => groups.includes(action.group));
}
export function createActionContext(state, triggerRange = null) {
    return { bookmark: state.selection.getBookmark(), range: triggerRange ? { ...triggerRange } : null };
}
export function mapActionContext(context, tr) {
    if (!context || !tr.docChanged) return context;
    return {
        ...context,
        bookmark: context.bookmark.map(tr.mapping),
        range: context.range
            ? { from: tr.mapping.map(context.range.from, -1), to: tr.mapping.map(context.range.to, 1) }
            : null,
    };
}
function prepare(chain, context) {
    if (!context) return chain;
    return chain.command(({ tr }) => {
        tr.setSelection(context.bookmark.resolve(tr.doc));
        if (context.range && context.range.to > context.range.from) tr.delete(context.range.from, context.range.to);
        return true;
    });
}
export function tableContext(state) {
    const anchor = state.selection.$anchorCell || state.selection.$from;
    let tablePos, table, cellPos;
    for (let depth = anchor.depth; depth > 0; depth--) {
        if (anchor.node(depth).type.name === 'table') {
            tablePos = anchor.before(depth);
            table = anchor.node(depth);
        }
        if (['tableCell', 'tableHeader'].includes(anchor.node(depth).type.name)) cellPos = anchor.before(depth);
    }
    if (state.selection.$anchorCell) cellPos = anchor.pos;
    return table && cellPos !== undefined ? { table, tablePos, cellPos } : null;
}
function appendTableAxis(axis) {
    return (props) => {
        const context = tableContext(props.state);
        return !!context && growTable(context.tablePos, axis)(props);
    };
}
function mergeNeighbor(direction) {
    return (props) => {
        const context = tableContext(props.state);
        return !!context && mergeAdjacentCell(context.tablePos, context.cellPos, direction)(props);
    };
}

function eligible(action, state, editor) {
    if (action.id === 'blockDuplicate') {
        const block = state.doc.maybeChild(state.selection.$from.index(0));
        if (block?.type.name === 'dynamicBlock' && !canInsertDynamicBlock(editor, block.attrs.name, state.doc))
            return false;
    }
    if (action.requires === 'table') {
        const context = tableContext(state);
        if (!context) return false;
        if (action.grow && !canGrowTable(context.table, action.grow)) return false;
    } else if (action.requires) {
        let found = state.selection.node?.type.name === action.requires;
        for (let depth = state.selection.$from.depth; depth > 0; depth--)
            if (state.selection.$from.node(depth).type.name === action.requires) found = true;
        if (state.doc.child(state.selection.$from.index(0))?.type.name === action.requires) found = true;
        if (!found) return false;
    }
    return true;
}
export function canRunAction(editor, id, context = null) {
    const action = getAction(id, editor);
    if (!editor || !action || !editor.isEditable) return false;
    let chain = prepare(editor.can().chain(), context).command(({ state }) => eligible(action, state, editor));
    if (action.external === 'link') return action.apply(chain, { href: 'https://example.test' }).run();
    if (action.external) return chain.run();
    return action.apply(chain, {}).run();
}
export function actionReason(editor, id, context = null) {
    if (canRunAction(editor, id, context)) return '';
    const action = getAction(id, editor);
    if (
        id.startsWith('dynamic:') &&
        customBlockDefinition(editor, id.slice(8)) &&
        !canInsertDynamicBlock(editor, id.slice(8))
    ) {
        return 'This document already contains the maximum number of ' + action.label.toLowerCase() + ' blocks';
    }
    if (action?.requires === 'table') return 'Select the relevant table cells first; grid limits also apply';
    if (action?.requires) return 'Place the cursor in an ' + action.requires + ' block';
    if (['upperCase', 'lowerCase', 'titleCase'].includes(id))
        return 'Select text or place the cursor in text that can change case';
    return 'Unavailable for this selection';
}
export function runAction(editor, id, context = null, payload = {}, options = { focus: true }) {
    const action = getAction(id, editor);
    if (!canRunAction(editor, id, context) || (action.external && !action.apply)) return false;
    if (action.external === 'link' && !payload.href) return false;
    if (['undo', 'redo'].includes(id) && context?.range && context.range.to > context.range.from) {
        // History must see the consumed prompt before it maps older edits.
        // Running history in the same chain uses pre-deletion history offsets.
        prepare(editor.chain(), context)
            .command(({ tr }) => {
                tr.setMeta('addToHistory', false);
                return true;
            })
            .run();
        const document = editor.state.doc;
        const depth = id === 'undo' ? undoDepth : redoDepth;
        let remaining = depth(editor.state),
            applied = false;
        while (remaining-- > 0) {
            const before = depth(editor.state);
            if (!editor.commands[id]()) break;
            applied = true;
            if (!document.eq(editor.state.doc) || depth(editor.state) >= before) break;
            // The prompt's own typing event can map to an empty edit. Skip it
            // so Undo reaches the previous writing change, without looping.
        }
        if (options.focus !== false) editor.commands.focus();
        return applied;
    }
    let chain = prepare(editor.chain(), context);
    if (options.focus !== false) chain = chain.focus();
    return action
        .apply(chain, payload)
        .command(({ tr }) => {
            if (!['undo', 'redo'].includes(id)) closeHistory(tr);
            return true;
        })
        .run();
}
// Dialog/page commands consume a slash trigger only when their action is committed.
export function commitActionContext(editor, context) {
    return prepare(editor.chain(), context).run();
}
