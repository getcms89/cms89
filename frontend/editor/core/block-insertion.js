import { Fragment } from '@tiptap/pm/model';
import { TextSelection } from '@tiptap/pm/state';

export function topLevelPosition(doc, index) {
    if (!Number.isInteger(index) || index < 0 || index >= doc.childCount) return null;
    return doc.resolve(0).posAtIndex(index, 0);
}

// A block belongs to its nearest page-content container, not a list/table cell.
export function insertionRange(tr, containers = ['doc', 'section', 'column']) {
    const anchor = tr.selection.$from;
    for (let depth = anchor.depth; depth >= 0; depth--) {
        const parent = anchor.node(depth);
        if (!containers.includes(parent.type.name)) continue;
        const index = anchor.index(depth);
        const child = parent.maybeChild(index);
        const start = depth === 0 ? 0 : anchor.start(depth);
        let pos = start;
        for (let i = 0; i < index; i++) pos += parent.child(i).nodeSize;
        const replaceEmpty = child?.type.name === 'paragraph' && child.content.size === 0;
        return {
            parent,
            depth,
            index,
            from: replaceEmpty ? pos : pos + (child?.nodeSize || 0),
            to: replaceEmpty ? pos + child.nodeSize : pos + (child?.nodeSize || 0),
        };
    }
    return null;
}

// Mutates the supplied transaction only. Callers own dispatch/history/validation.
export function insertBlocksAtSelection(
    tr,
    nodes,
    { containers = ['doc', 'section', 'column'], selectInside = false } = {},
) {
    const range = insertionRange(tr, containers);
    if (!range || !nodes.length) return null;
    const fragment = Fragment.fromArray(nodes);
    const index = range.parent.content.findIndex(
        range.from - (range.depth === 0 ? 0 : tr.selection.$from.start(range.depth)),
    ).index;
    const endIndex = range.parent.content.findIndex(
        range.to - (range.depth === 0 ? 0 : tr.selection.$from.start(range.depth)),
    ).index;
    if (!range.parent.canReplace(index, endIndex, fragment)) return null;
    tr.replaceWith(range.from, range.to, fragment);
    const target = selectInside ? range.from + 1 : range.from + fragment.size - 1;
    tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(tr.doc.content.size, target))));
    return { from: range.from, to: range.from + fragment.size };
}

export function nodePosition(state, type) {
    const selection = state.selection;
    if (selection.node?.type.name === type) return selection.from;
    for (let depth = selection.$from.depth; depth > 0; depth--)
        if (selection.$from.node(depth).type.name === type) return selection.$from.before(depth);
    return null;
}
