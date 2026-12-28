import { outlineCount } from './technical-nodes.js';
import { TextSelection } from '@tiptap/pm/state';
import { closeHistory } from '@tiptap/pm/history';

// Drop boundaries refer to the original document, including its end boundary.
export function moveBlock(from, boundary) {
    return ({ state, tr, dispatch }) => {
        const count = state.doc.childCount;
        if (
            !Number.isInteger(from) ||
            !Number.isInteger(boundary) ||
            from < 0 ||
            from >= count ||
            boundary < 0 ||
            boundary > count
        )
            return false;
        const destination = boundary > from ? boundary - 1 : boundary;
        if (destination === from) return false;
        if (dispatch) {
            const nodes = [];
            state.doc.forEach((node) => nodes.push(node));
            nodes.splice(destination, 0, nodes.splice(from, 1)[0]);
            let offset = 0;
            for (let i = 0; i < destination; i++) offset += nodes[i].nodeSize;
            tr.replaceWith(0, state.doc.content.size, nodes);
            tr.setSelection(TextSelection.near(tr.doc.resolve(offset + 1))).scrollIntoView();
            dispatch(closeHistory(tr));
        }
        return true;
    };
}

// Operate on the containing top-level block: a whole list, callout, or table.
// One transaction keeps the operation atomic and undoable.
export function changeBlock(action, blockIndex = null) {
    return ({ state, tr, dispatch }) => {
        const index = blockIndex ?? state.selection.$from.index(0);
        const nodes = [];
        state.doc.forEach((node) => nodes.push(node));
        if (!nodes[index]) return false;
        let destination = index;
        if (action === 'up' || action === 'down') {
            destination += action === 'up' ? -1 : 1;
            if (destination < 0 || destination >= nodes.length) return false;
            [nodes[index], nodes[destination]] = [nodes[destination], nodes[index]];
        } else if (action === 'duplicate') {
            if (outlineCount(nodes[index])) return false;
            destination++;
            nodes.splice(destination, 0, nodes[index]);
        } else if (action === 'remove') {
            nodes.splice(index, 1);
            if (!nodes.length) nodes.push(state.schema.nodes.paragraph.create());
            destination = Math.min(index, nodes.length - 1);
        } else if (action === 'after') {
            destination++;
            nodes.splice(destination, 0, state.schema.nodes.paragraph.create());
        } else return false;
        if (dispatch) {
            let offset = 0;
            for (let i = 0; i < destination; i++) offset += nodes[i].nodeSize;
            tr.replaceWith(0, state.doc.content.size, nodes);
            tr.setSelection(TextSelection.near(tr.doc.resolve(offset + 1))).scrollIntoView();
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
