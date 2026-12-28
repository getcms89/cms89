import { technicalExtensions } from './technical-nodes.js';
import { Extension, Node, mergeAttributes } from '@tiptap/core';
import { Plugin } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import { TableKit, TableCell, TableHeader } from '@tiptap/extension-table';
import { ListItem, TaskList, TaskItem } from '@tiptap/extension-list';
import { InlineTable, TableInteraction } from './table-view.js';
import { TextColor, Highlight, Superscript, Subscript } from './text-formatting.js';
import { ImageBlock } from './image-block.js';
import { FileBlock, VideoBlock } from './media-block.js';
import { GalleryBlock } from './gallery.js';
import { DocumentSearch } from './search.js';
import { calloutTones } from './blocks.js';
import { TextAlignment } from './alignment.js';
import { DynamicBlock } from './dynamic-block.js';
import { composerExtensions } from './composer.js';

// Keep allowed nesting identical to the server's Document schema.
const textBlocks = '(paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock)+';
const itemContent = 'paragraph (paragraph | bulletList | orderedList | taskList)*';
export { calloutTones };

const TrailingNodeOnEdit = Extension.create({
    name: 'trailingNodeOnEdit',
    addProseMirrorPlugins() {
        return [
            new Plugin({
                filterTransaction(transaction) {
                    // Focusing or selecting a saved document must not add a paragraph.
                    if (!transaction.docChanged) transaction.setMeta('skipTrailingNode', true);
                    return true;
                },
            }),
        ];
    },
});

export const Callout = Node.create({
    name: 'callout',
    group: 'block',
    content: textBlocks,
    defining: true,
    isolating: true,
    addAttributes() {
        return {
            tone: {
                default: 'info',
                parseHTML: (element) => (calloutTones.includes(element.dataset.tone) ? element.dataset.tone : 'info'),
                renderHTML: (attributes) => ({ 'data-tone': attributes.tone }),
            },
        };
    },
    parseHTML() {
        return [{ tag: 'aside[data-tone]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['aside', mergeAttributes(HTMLAttributes, { class: 'content-callout' }), 0];
    },
});

// Export the same schema to the editor and command tests.
export function contentExtensions({
    isImageSource,
    isFileSource,
    resolveGallery,
    customBlocks = [],
    mediaDetailsKinds = [],
} = {}) {
    return [
        Node.create({ name: 'doc', topNode: true, content: '(block | rootBlock | composerRoot)+' }),
        StarterKit.configure({
            document: false,
            codeBlock: false,
            heading: { levels: [1, 2, 3, 4] },
            listItem: false,
            link: { openOnClick: false, autolink: false, defaultProtocol: 'https' },
        }),
        ...technicalExtensions,
        TrailingNodeOnEdit,
        ListItem.extend({ content: itemContent }),
        TaskList,
        TaskItem.extend({ content: itemContent }).configure({
            nested: true,
            HTMLAttributes: { 'data-type': 'taskItem' },
            a11y: { checkboxLabel: (node) => 'Complete task: ' + (node.textContent || 'Untitled task') },
        }),
        TableKit.configure({ table: false, tableCell: false, tableHeader: false }),
        InlineTable.configure({ resizable: true, renderWrapper: true, cellMinWidth: 100, handleWidth: 6 }),
        TableInteraction,
        TableCell.extend({ content: textBlocks }),
        TableHeader.extend({ content: textBlocks }),
        DynamicBlock.configure({ customBlocks }),
        ...composerExtensions.map((extension) =>
            ['section', 'column'].includes(extension.name) ? extension.configure({ mediaDetailsKinds }) : extension,
        ),
        FileBlock.configure(isFileSource ? { isFileSource } : {}),
        VideoBlock,
        GalleryBlock.configure({ ...(isImageSource ? { isImageSource } : {}), resolveGallery }),
        Callout,
        TextColor,
        Highlight,
        Superscript,
        Subscript,
        ImageBlock.configure(isImageSource ? { isImageSource } : {}),
        DocumentSearch,
        TextAlignment,
    ];
}
