import { insertTechnical } from './technical-nodes.js';
import { insertComposer } from './composer.js';

// Block definitions feed the shared editor action catalog.
export const calloutTones = ['info', 'tip', 'warning', 'success'];
export const blocks = [
    ...[
        ['section', 'Section', 'Group content with theme-controlled spacing and background', '▤'],
        ['columns', 'Columns', 'Arrange content side by side', '▥'],
        ['button', 'Button', 'Add a clear call to action', '↗'],
        ['linkCard', 'Link card', 'Present a useful link with a description', '▣'],
        ['embed', 'Embed', 'Add a calendar, membership widget, map or signup link', '◫'],
    ].map(([id, label, hint, glyph]) => ({
        id,
        label,
        hint,
        glyph,
        apply: (chain) => chain.command(insertComposer(id)),
    })),
    { id: 'paragraph', label: 'Text', hint: 'Just start writing', glyph: 'T', apply: (chain) => chain.setParagraph() },
    {
        id: 'heading1',
        label: 'Display heading',
        hint: 'The main title of a landing page',
        glyph: 'H₁',
        apply: (chain) => chain.setHeading({ level: 1 }),
    },
    {
        id: 'heading2',
        label: 'Heading',
        hint: 'Start a new section',
        glyph: 'H₂',
        apply: (chain) => chain.setHeading({ level: 2 }),
    },
    {
        id: 'heading3',
        label: 'Subheading',
        hint: 'A little more structure',
        glyph: 'H₃',
        apply: (chain) => chain.setHeading({ level: 3 }),
    },
    {
        id: 'bulletList',
        label: 'Bullet list',
        hint: 'A list without an order',
        glyph: '•',
        apply: (chain) => chain.toggleBulletList(),
    },
    {
        id: 'orderedList',
        label: 'Numbered list',
        hint: 'One thing after another',
        glyph: '1.',
        apply: (chain) => chain.toggleOrderedList(),
    },
    {
        id: 'taskList',
        label: 'Checklist',
        hint: 'Tasks you can tick off',
        glyph: '☑',
        apply: (chain) => chain.toggleTaskList(),
    },
    { id: 'image', label: 'Image', hint: 'Upload a picture with a caption', glyph: '▧', action: 'image' },
    {
        id: 'gallery',
        label: 'Gallery',
        hint: 'Arrange reusable images in a grid or slideshow',
        glyph: '▥',
        action: 'gallery',
    },
    { id: 'file', label: 'File', hint: 'Upload or reuse a PDF document', glyph: '⇩', action: 'file' },
    { id: 'video', label: 'Video', hint: 'Embed a YouTube or Vimeo video', glyph: '▶', action: 'video' },
    {
        id: 'patterns',
        label: 'Patterns',
        hint: 'Insert saved blocks from your library',
        glyph: '▣',
        action: 'patterns',
    },
    {
        id: 'table',
        label: 'Table',
        hint: 'Compare ideas in rows and columns',
        glyph: '▦',
        apply: (chain) => chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
    },
    ...[
        ['mermaid', 'Mermaid', 'Draw a diagram from source', '◇'],
        ['accordion', 'Accordion', 'Collapsible details and answers', '⌄'],
        ['tableOfContents', 'Table of contents', 'Link to sections automatically', '☷'],
    ].map(([id, label, hint, glyph]) => ({
        id,
        label,
        hint,
        glyph,
        keywords: id === 'tableOfContents' ? 'toc outline' : '',
        apply: (chain) => chain.command(insertTechnical(id)),
    })),
    {
        id: 'callout',
        label: 'Callout',
        hint: 'Highlight a note, tip, or warning',
        glyph: '!',
        apply: (chain) => chain.toggleWrap('callout', { tone: 'info' }),
    },
    {
        id: 'blockquote',
        label: 'Quote',
        hint: 'Make a thought stand out',
        glyph: '“',
        apply: (chain) => chain.toggleBlockquote(),
    },
    {
        id: 'codeBlock',
        label: 'Code',
        hint: 'Keep code as code',
        glyph: '</>',
        apply: (chain) => chain.toggleCodeBlock(),
    },
    {
        id: 'horizontalRule',
        label: 'Divider',
        hint: 'Give your ideas some space',
        glyph: '—',
        apply: (chain) => chain.setHorizontalRule(),
    },
];

export function safeLink(value) {
    // eslint-disable-next-line no-control-regex -- matches control characters on purpose
    if (!value || value.length > 2000 || /[\x00-\x20\x7f\\\\]/.test(value)) return false;
    return (
        value.startsWith('#') ||
        (value.startsWith('/') && !value.startsWith('//')) ||
        /^(https?:\/\/[^/]+|mailto:[^@]+@[^@]+)/i.test(value)
    );
}
