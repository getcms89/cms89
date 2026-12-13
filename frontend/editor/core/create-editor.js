import { Editor } from '@tiptap/core';
import Placeholder from '@tiptap/extension-placeholder';
import { contentExtensions } from './extensions.js';

export const emptyDocument = () => ({ version: 1, type: 'doc', content: [{ type: 'paragraph' }] });

// A normal Tiptap instance, with this editor's supported schema and defaults.
// Persistence, uploads, authentication and page routes belong to the embedding app.
export function createEditor({
    document = emptyDocument(),
    isImageSource,
    isFileSource,
    resolveGallery,
    customBlocks = [],
    mediaDetailsKinds = [],
    placeholder = 'Write something, / for blocks, : for emoji…',
    ...options
} = {}) {
    return new Editor({
        ...options,
        content: document,
        extensions: [
            ...contentExtensions({ isImageSource, isFileSource, resolveGallery, customBlocks, mediaDetailsKinds }),
            Placeholder.configure({ placeholder }),
        ],
    });
}

export function serializeDocument(editor) {
    return { ...editor.getJSON(), version: 1 };
}

// Keep the editor's reading estimate in step with Document::toPlainText and PostViews::readingMinutes.
const imageText = (image) => image.caption || image.alt || '[Image]';
const readingText = {
    image: ({ node }) => imageText(node.attrs),
    gallery: ({ node }) => node.attrs.images.map(imageText).join('\n'),
    file: ({ node }) => node.attrs.title || node.attrs.name || '[PDF document]',
    video: ({ node }) => node.attrs.caption || node.attrs.title || '[Video]',
    button: ({ node }) => node.attrs.label,
    linkCard: ({ node }) => [node.attrs.title, node.attrs.description].join('\n'),
    embed: ({ node }) => (node.attrs.url ? node.attrs.title : ''),
    dynamicBlock: () => '',
    hardBreak: () => '\n',
};

export function documentStats(editor) {
    const outline = [];
    editor.state.doc.descendants((node, pos) => {
        if (node.type.name === 'heading')
            outline.push({ title: node.textContent || 'Untitled heading', level: node.attrs.level, pos });
    });
    const text = editor.getText({ textSerializers: readingText });
    const words = text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)?.length ?? 0;
    return { words, outline };
}
