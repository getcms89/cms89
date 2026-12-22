import { closeHistory } from '@tiptap/pm/history';
import { Node } from '@tiptap/core';
import { insertBlocksAtSelection, topLevelPosition } from './block-insertion.js';
import { normalizeVideoSource, safeFileSource, mediaFileSize } from './media-sources.js';

function fileAttrs(attrs, policy) {
    return (
        attrs &&
        policy(attrs.src) &&
        typeof attrs.name === 'string' &&
        attrs.name.length <= 255 &&
        typeof attrs.title === 'string' &&
        attrs.title.length <= 255 &&
        Number.isSafeInteger(attrs.size) &&
        attrs.size >= 0 &&
        attrs.size <= 100000000
    );
}
function videoAttrs(attrs) {
    return (
        attrs &&
        normalizeVideoSource(attrs.src) &&
        typeof attrs.title === 'string' &&
        attrs.title.length <= 255 &&
        typeof attrs.caption === 'string' &&
        attrs.caption.length <= 1000 &&
        (!attrs.mediaId || /^[a-f0-9]{64}\.vid$/.test(attrs.mediaId))
    );
}
function placeholderView(node, type) {
    const dom = document.createElement('figure');
    dom.className = 'content-' + type + ' editor-media-placeholder';
    dom.contentEditable = 'false';
    const badge = document.createElement('span');
    badge.className = 'media-card-icon';
    const details = document.createElement('span');
    details.className = 'media-card-copy';
    const title = document.createElement('strong');
    const meta = document.createElement('small');
    const caption = document.createElement('figcaption');
    function render(current) {
        const attrs = current.attrs,
            video = type === 'video' ? normalizeVideoSource(attrs.src) : null;
        badge.textContent = type === 'file' ? 'PDF' : '▶';
        title.textContent = attrs.title || (type === 'file' ? attrs.name || 'PDF document' : 'Video');
        meta.textContent =
            type === 'file'
                ? mediaFileSize(attrs.size) + ' · ' + (attrs.name || 'PDF document')
                : (video?.provider === 'youtube' ? 'YouTube' : 'Vimeo') + ' · ' + (video?.sourceUrl || 'Video');
        caption.textContent = attrs.caption || '';
        caption.hidden = !attrs.caption;
    }
    details.append(title, meta);
    dom.append(badge, details, caption);
    render(node);
    return {
        dom,
        update(next) {
            if (next.type !== node.type) return false;
            node = next;
            render(next);
            return true;
        },
    };
}

export const FileBlock = Node.create({
    name: 'file',
    group: 'rootBlock',
    atom: true,
    selectable: true,
    addOptions() {
        return { isFileSource: safeFileSource };
    },
    addAttributes() {
        return { src: { default: '' }, name: { default: '' }, title: { default: '' }, size: { default: 0 } };
    },
    parseHTML() {
        return [
            {
                tag: 'figure.content-file',
                getAttrs: (element) => {
                    const attrs = {
                        src: element.querySelector('a')?.getAttribute('href') || '',
                        name: element.dataset.name || '',
                        title: element.dataset.title || '',
                        size: Number(element.dataset.size || 0),
                    };
                    return fileAttrs(attrs, this.options.isFileSource) ? attrs : false;
                },
            },
        ];
    },
    renderHTML({ node }) {
        const attrs = node.attrs,
            valid = fileAttrs(attrs, this.options.isFileSource);
        return [
            'figure',
            {
                class: 'content-file',
                'data-type': 'fileBlock',
                'data-name': attrs.name,
                'data-title': attrs.title,
                'data-size': attrs.size,
            },
            [
                'a',
                { href: valid ? attrs.src : null, download: attrs.name || '', class: 'media-file-card' },
                ['span', { class: 'media-card-icon', 'aria-hidden': 'true' }, 'PDF'],
                [
                    'span',
                    { class: 'media-card-copy' },
                    ['strong', attrs.title || attrs.name || 'PDF document'],
                    ['small', mediaFileSize(attrs.size)],
                ],
                ['span', { class: 'media-card-download', 'aria-hidden': 'true' }, '↓'],
            ],
        ];
    },
    addNodeView() {
        return ({ node }) => placeholderView(node, 'file');
    },
});
export const VideoBlock = Node.create({
    name: 'video',
    group: 'rootBlock',
    atom: true,
    selectable: true,
    addAttributes() {
        return { src: { default: '' }, mediaId: { default: '' }, title: { default: '' }, caption: { default: '' } };
    },
    parseHTML() {
        return [
            {
                tag: 'figure.content-video',
                getAttrs: (element) => {
                    const attrs = {
                        src: element.dataset.source || '',
                        mediaId: element.dataset.mediaId || '',
                        title: element.dataset.title || '',
                        caption: element.querySelector('figcaption')?.textContent || '',
                    };
                    const parsed = normalizeVideoSource(attrs.src);
                    return videoAttrs(attrs) ? { ...attrs, src: parsed.sourceUrl } : false;
                },
            },
        ];
    },
    renderHTML({ node }) {
        const attrs = node.attrs,
            source = videoAttrs(attrs) ? normalizeVideoSource(attrs.src) : null;
        return [
            'figure',
            {
                class: 'content-video',
                'data-type': 'videoBlock',
                'data-source': source?.sourceUrl || '',
                'data-media-id': attrs.mediaId || '',
                'data-title': attrs.title,
            },
            ...(source
                ? [
                      [
                          'div',
                          { class: 'video-frame' },
                          [
                              'iframe',
                              {
                                  src: source.embedUrl,
                                  title:
                                      attrs.title || (source.provider === 'youtube' ? 'YouTube video' : 'Vimeo video'),
                                  loading: 'lazy',
                                  referrerpolicy: 'strict-origin-when-cross-origin',
                                  allow: 'fullscreen; picture-in-picture; encrypted-media',
                                  allowfullscreen: 'true',
                              },
                          ],
                      ],
                  ]
                : []),
            ...(attrs.caption ? [['figcaption', attrs.caption]] : []),
        ];
    },
    addNodeView() {
        return ({ node }) => placeholderView(node, 'video');
    },
});

function allowed(editor, type, attrs) {
    if (!['file', 'video'].includes(type) || !attrs || typeof attrs !== 'object' || Array.isArray(attrs)) return false;
    if (type === 'video') return videoAttrs({ ...{ title: '', caption: '' }, ...attrs });
    const policy =
        editor?.extensionManager.extensions.find((extension) => extension.name === 'file')?.options.isFileSource ||
        safeFileSource;
    return fileAttrs({ ...{ name: '', title: '', size: 0 }, ...attrs }, policy);
}
export function insertMedia(type, attrs, range) {
    return ({ editor, state, tr, dispatch }) => {
        if (
            editor?.isEditable === false ||
            !state.schema.nodes[type] ||
            !state.schema.nodes.paragraph ||
            !range ||
            !Number.isInteger(range.from) ||
            !Number.isInteger(range.to) ||
            range.from < 0 ||
            range.to < range.from ||
            range.to > state.doc.content.size ||
            !allowed(editor, type, attrs)
        )
            return false;
        if (dispatch) {
            tr.delete(range.from, range.to);
            const source = type === 'video' ? { ...attrs, src: normalizeVideoSource(attrs.src).sourceUrl } : attrs;
            const media = state.schema.nodes[type].create(source),
                after = state.schema.nodes.paragraph.create();
            if (!insertBlocksAtSelection(tr, [media, after])) return false;
            tr.scrollIntoView();
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
export function updateMedia(type, index, attrs) {
    return (context) => {
        const position = topLevelPosition(context.state.doc, index);
        return position !== null && updateMediaAt(type, position, attrs)(context);
    };
}

export function updateMediaAt(type, position, attrs) {
    return ({ editor, state, tr, dispatch }) => {
        const node =
            Number.isInteger(position) && position >= 0 && position < state.doc.content.size
                ? state.doc.nodeAt(position)
                : null;
        if (
            editor?.isEditable === false ||
            node?.type.name !== type ||
            !allowed(editor, type, { ...node.attrs, ...attrs })
        )
            return false;
        const next = { ...node.attrs, ...attrs };
        if (type === 'video') next.src = normalizeVideoSource(next.src).sourceUrl;
        if (Object.keys(next).every((key) => next[key] === node.attrs[key])) return false;
        if (dispatch) dispatch(closeHistory(tr.setNodeMarkup(position, null, next)));
        return true;
    };
}
