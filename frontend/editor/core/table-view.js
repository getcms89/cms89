import { menuPosition } from './menu-position.js';
import { Extension } from '@tiptap/core';
import { getAction, canRunAction, runAction, createActionContext } from './actions.js';
import { Table, TableView } from '@tiptap/extension-table';
import { Plugin } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { CellSelection, TableMap, columnResizingPluginKey } from '@tiptap/pm/tables';
import { canGrowTable, tableAxisSelection, tableCellSelection } from './table-actions.js';

class InlineTableView extends TableView {
    constructor(node, cellMinWidth, view, attrs, getPos, editor) {
        super(node, cellMinWidth, view, attrs);
        this.view = view;
        this.editor = editor;
        this.getPos = getPos;
        this.viewport = this.dom;
        this.viewport.className = 'table-viewport';
        this.dom = document.createElement('div');
        this.dom.className = 'table-block';
        this.dom.append(this.viewport);
        this.row = 0;
        this.column = 0;
        this.rowHandle = this.button('Row actions', '⋮', 'table-row-handle', () => this.openAxis('row'));
        this.colHandle = this.button('Column actions', '⋯', 'table-column-handle', () => this.openAxis('column'));
        this.cellHandle = this.button('Cell actions', '⋯', 'table-cell-handle', () => this.openCell());
        this.cellPos = null;
        this.addRow = this.button('Add row to table', '＋', 'table-add-row', () => this.grow('row'));
        this.addColumn = this.button('Add column to table', '＋', 'table-add-column', () => this.grow('column'));
        this.addRow.title = 'Add a row at the bottom';
        this.addColumn.title = 'Add a column at the right';
        this.menu = document.createElement('div');
        this.menu.className = 'table-context-menu table-ui';
        this.menu.setAttribute('popover', 'auto');
        this.menu.setAttribute('role', 'menu');
        this.menu.contentEditable = 'false';
        for (const handle of [this.rowHandle, this.colHandle, this.cellHandle])
            handle.setAttribute('aria-haspopup', 'menu');
        this.menu.ontoggle = (event) => {
            this.rowHandle.setAttribute('aria-expanded', String(event.newState === 'open' && this.axis === 'row'));
            this.colHandle.setAttribute('aria-expanded', String(event.newState === 'open' && this.axis === 'column'));
            this.cellHandle.setAttribute('aria-expanded', String(event.newState === 'open' && this.axis === 'cell'));
        };
        this.dom.append(this.menu);
        this.onMove = (event) => {
            const cell = event.target.closest?.('td,th');
            if (!cell || !this.table.contains(cell) || this.menu.matches(':popover-open')) return;
            const pos = this.getPos();
            if (typeof pos !== 'number') return;
            try {
                const cellPos = this.view.posAtDOM(cell, 0) - 1;
                this.cellPos = cellPos;
                const rect = TableMap.get(this.node).findCell(cellPos - pos - 1);
                this.row = rect.top;
                this.column = rect.left;
                this.positionHandles();
            } catch {
                /* A removed DOM cell is refreshed on the next transaction. */
            }
        };
        this.onScroll = (event) => {
            if (event.target === this.menu) return;
            if (this.menu.matches(':popover-open')) this.menu.hidePopover();
            this.positionHandles();
        };
        this.viewport.addEventListener('pointermove', this.onMove);
        this.onContext = (event) => {
            const cell = event.target.closest?.('td,th');
            if (!cell || !this.table.contains(cell) || !this.view.editable) return;
            event.preventDefault();
            this.cellPos = this.view.posAtDOM(cell, 0) - 1;
            this.openCell({ left: event.clientX, bottom: event.clientY });
        };
        this.viewport.addEventListener('contextmenu', this.onContext);
        this.viewport.addEventListener('scroll', this.onScroll);
        window.addEventListener('scroll', this.onScroll, true);
        window.addEventListener('resize', this.onScroll);
        this.observer = new ResizeObserver(() => this.positionHandles());
        this.observer.observe(this.viewport);
        this.frame = requestAnimationFrame(() => this.positionHandles());
    }
    button(label, text, className, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className + ' table-ui';
        button.setAttribute('aria-label', label);
        button.title = label;
        button.textContent = text;
        button.contentEditable = 'false';
        button.addEventListener('mousedown', (event) => event.preventDefault());
        button.addEventListener('click', (event) => {
            event.preventDefault();
            if (this.view.editable) onClick();
        });
        this.dom.append(button);
        return button;
    }
    positionHandles() {
        if (!this.dom.isConnected) return;
        const map = TableMap.get(this.node);
        this.row = Math.min(this.row, map.height - 1);
        this.column = Math.min(this.column, map.width - 1);
        const box = this.dom.getBoundingClientRect();
        const row = this.table.rows[this.row]?.getBoundingClientRect();
        if (row) this.rowHandle.style.top = row.top - box.top + Math.max(0, (row.height - 24) / 2) + 'px';
        // First-row cells can span columns: accumulate colspans to find the visible column.
        let col = 0;
        for (const cell of this.table.rows[0]?.cells || []) {
            const span = cell.colSpan || 1;
            if (this.column >= col && this.column < col + span) {
                const rect = cell.getBoundingClientRect();
                const center = rect.left + (rect.width * (this.column - col + 0.5)) / span - box.left;
                this.colHandle.style.left = center - 12 + 'px';
                this.colHandle.style.visibility = center < 0 || center > this.viewport.clientWidth ? 'hidden' : '';
                break;
            }
            col += span;
        }
        // Hovered cell gets a small local menu; keyboard users can reach it too.
        const pos = this.getPos();
        const selected = this.view.state.selection.$from;
        let cellPos = this.cellPos;
        if (cellPos === null && selected.depth >= 3 && selected.node(1) === this.node) cellPos = selected.before(3);
        if (cellPos === null || !map.map.includes(cellPos - pos - 1)) cellPos = pos + 1 + map.map[0];
        this.cellPos = cellPos;
        const cellDOM = this.view.nodeDOM(cellPos);
        if (cellDOM instanceof HTMLElement) {
            const rect = cellDOM.getBoundingClientRect();
            const x = rect.right - box.left - 27;
            this.cellHandle.style.left = x + 'px';
            this.cellHandle.style.top = rect.top - box.top + 3 + 'px';
            this.cellHandle.style.visibility = x < 0 || x + 24 > this.viewport.clientWidth ? 'hidden' : '';
        }
        this.rowHandle.disabled = this.colHandle.disabled = this.cellHandle.disabled = !this.view.editable;
        this.addRow.disabled = !this.view.editable || !canGrowTable(this.node, 'row');
        this.addColumn.disabled = !this.view.editable || !canGrowTable(this.node, 'column');
    }
    grow(axis) {
        const pos = this.getPos();
        if (typeof pos !== 'number') return;
        const selection = tableAxisSelection(this.view.state, pos, axis, 0);
        const context = createActionContext({ ...this.view.state, selection });
        runAction(this.editor, 'tableAppend:' + axis, context);
    }
    openAxis(axis) {
        this.axis = axis;
        const pos = this.getPos();
        if (typeof pos !== 'number') return;
        const selection = tableAxisSelection(this.view.state, pos, axis, axis === 'row' ? this.row : this.column);
        if (!selection) return;
        this.view.dispatch(this.view.state.tr.setSelection(selection));
        const handle = axis === 'row' ? this.rowHandle : this.colHandle;
        const items =
            axis === 'row'
                ? ['tableRowBefore', 'tableRowAfter', 'tableToggleHeading', 'tableDeleteRow']
                : ['tableColumnBefore', 'tableColumnAfter', 'tableToggleHeading', 'tableDeleteColumn'];
        if (axis === 'column') items.push('tablePin:auto', 'tablePin:on', 'tablePin:off');
        this.openMenu(handle, axis === 'row' ? 'Row actions' : 'Column actions', items, axis);
    }
    openCell(anchor) {
        this.axis = 'cell';
        const pos = this.getPos();
        if (typeof pos !== 'number') return;
        const selection = tableCellSelection(this.view.state, this.cellPos);
        if (!selection) return;
        this.view.dispatch(this.view.state.tr.setSelection(selection));
        this.openMenu(
            this.cellHandle,
            'Cell actions',
            ['tableMerge', 'tableMerge:right', 'tableMerge:below', 'tableSplit'],
            null,
            anchor,
        );
    }
    openMenu(handle, label, items, axis, anchor) {
        this.menu.replaceChildren();
        this.menu.setAttribute('aria-label', label);
        const context = createActionContext(this.view.state);
        for (const id of items) {
            const action = getAction(id);
            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = action.label;
            if ('pinFirstColumn' in action) {
                if (action.pinFirstColumn === null) {
                    const heading = document.createElement('span');
                    heading.className = 'context-menu-label menu-section';
                    heading.textContent = 'First column for readers';
                    this.menu.append(heading);
                }
                item.setAttribute('role', 'menuitemradio');
                item.setAttribute('aria-label', 'First column for readers: ' + action.label);
                item.setAttribute('aria-checked', String(this.node.attrs.pinFirstColumn === action.pinFirstColumn));
            } else item.setAttribute('role', 'menuitem');
            item.className = action.danger ? 'danger-action' : '';
            item.disabled = !canRunAction(this.editor, id, context);
            item.addEventListener('click', () => {
                this.menu.hidePopover();
                if (!this.view.editable) return;
                runAction(this.editor, id, context);
                this.view.focus();
            });
            this.menu.append(item);
        }
        this.menu.onkeydown = (event) => {
            const items = [...this.menu.querySelectorAll('button:not(:disabled)')];
            const index = items.indexOf(document.activeElement);
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
            }
            if (event.key === 'Escape') {
                this.menu.hidePopover();
                handle.focus();
            }
        };
        const rect = anchor || handle.getBoundingClientRect();
        this.menu.showPopover();
        const { x, y } = menuPosition(rect, this.menu.getBoundingClientRect(), {
            width: window.innerWidth,
            height: window.innerHeight,
        });
        this.menu.style.left = x + 'px';
        this.menu.style.top = y + 'px';
        this.menu.querySelector('button:not(:disabled)')?.focus();
    }
    update(node) {
        if (!super.update(node)) return false;
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.positionHandles());
        return true;
    }
    stopEvent(event) {
        return !!event.target.closest?.('.table-ui');
    }
    destroy() {
        cancelAnimationFrame(this.frame);
        this.observer.disconnect();
        this.viewport.removeEventListener('pointermove', this.onMove);
        this.viewport.removeEventListener('contextmenu', this.onContext);
        this.viewport.removeEventListener('scroll', this.onScroll);
        window.removeEventListener('scroll', this.onScroll, true);
        window.removeEventListener('resize', this.onScroll);
        if (this.menu.matches(':popover-open')) this.menu.hidePopover();
    }
}

export const InlineTable = Table.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            pinFirstColumn: {
                default: null,
                parseHTML: (element) => {
                    const pin = element.dataset.pinFirstColumn;
                    return pin === 'true' || pin === 'false' ? pin === 'true' : null;
                },
                renderHTML: ({ pinFirstColumn }) =>
                    typeof pinFirstColumn === 'boolean' ? { 'data-pin-first-column': String(pinFirstColumn) } : {},
            },
        };
    },
    addNodeView() {
        return ({ node, view, HTMLAttributes, getPos, editor }) =>
            new InlineTableView(node, this.options.cellMinWidth, view, HTMLAttributes, getPos, editor);
    },
});

// Resize lines are temporary; selecting a row uses a quiet blue outline.
export const TableInteraction = Extension.create({
    name: 'tableInteraction',
    addProseMirrorPlugins() {
        return [
            new Plugin({
                props: {
                    attributes: (state) => ({
                        class: columnResizingPluginKey.getState(state)?.dragging ? 'is-resizing-table' : '',
                    }),
                    decorations: (state) => {
                        const selection = state.selection;
                        if (!(selection instanceof CellSelection) || !selection.isRowSelection()) return null;
                        const rows = new Map();
                        selection.forEachCell((_node, pos) => {
                            const resolved = state.doc.resolve(pos);
                            const rowPos = resolved.before(resolved.depth);
                            rows.set(rowPos, resolved.parent);
                        });
                        return DecorationSet.create(
                            state.doc,
                            [...rows].map(([pos, row]) =>
                                Decoration.node(pos, pos + row.nodeSize, { class: 'table-selected-row' }),
                            ),
                        );
                    },
                },
            }),
        ];
    },
});
