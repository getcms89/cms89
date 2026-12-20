import { Node } from '@tiptap/core';
import { EditorState } from '@tiptap/pm/state';
import { closeHistory } from '@tiptap/pm/history';
import { Transform } from '@tiptap/pm/transform';
import { safeImageSource } from './image-sources.js';
import { insertBlocksAtSelection } from './block-insertion.js';

import { galleryLimit } from './gallery-limit.js';
export { galleryLimit };
export function normalizeGallery(attrs, policy = safeImageSource) {
    if (
        !attrs ||
        !Array.isArray(attrs.images) ||
        !attrs.images.length ||
        attrs.images.length > galleryLimit ||
        !['grid', 'slideshow'].includes(attrs.layout ?? 'grid') ||
        ![2, 3, 4].includes(attrs.columns ?? 3) ||
        typeof (attrs.lightbox ?? true) !== 'boolean' ||
        (attrs.galleryId != null && (typeof attrs.galleryId !== 'string' || !/^[a-f0-9]{32}$/.test(attrs.galleryId)))
    )
        return null;
    const images = [];
    for (const image of attrs.images) {
        if (
            !image ||
            !policy(image.src) ||
            typeof (image.alt ?? '') !== 'string' ||
            Array.from(image.alt ?? '').length > 500 ||
            typeof (image.caption ?? '') !== 'string' ||
            Array.from(image.caption ?? '').length > 1000
        )
            return null;
        images.push({ src: image.src, alt: image.alt ?? '', caption: image.caption ?? '' });
    }
    return {
        images,
        layout: attrs.layout ?? 'grid',
        columns: attrs.columns ?? 3,
        lightbox: attrs.lightbox ?? true,
        ...(attrs.galleryId != null ? { galleryId: attrs.galleryId } : {}),
    };
}
function galleryView(node, policy, resolveGallery) {
    const dom = document.createElement('figure');
    dom.className = 'content-gallery editor-gallery';
    dom.contentEditable = 'false';
    let lastAttributes = null,
        serial = 0,
        destroyed = false,
        request = null;
    function paint(attrs, name = '', fallback = false) {
        dom.replaceChildren();
        if (!attrs) {
            dom.textContent = 'Gallery unavailable';
            return;
        }
        dom.dataset.columns = attrs.columns;
        dom.dataset.galleryLayout = attrs.layout;
        if (attrs.galleryId) dom.dataset.galleryId = attrs.galleryId;
        else delete dom.dataset.galleryId;
        const label = document.createElement('p');
        label.className = 'editor-gallery-label';
        label.textContent =
            (name ? name + ' · ' : '') +
            (attrs.galleryId ? 'Shared gallery · ' : '') +
            attrs.images.length +
            ' images · ' +
            (attrs.layout === 'slideshow' ? 'Slideshow' : 'Grid') +
            (attrs.lightbox ? ' · Lightbox' : '') +
            (fallback ? ' · Saved preview' : '');
        const grid = document.createElement('div');
        grid.className = 'gallery-items';
        for (const image of attrs.images.slice(0, 6)) {
            const item = document.createElement('figure');
            item.className = 'gallery-item';
            const img = document.createElement('img');
            img.src = image.src;
            img.alt = image.alt;
            img.loading = 'lazy';
            img.decoding = 'async';
            item.append(img);
            grid.append(item);
        }
        if (attrs.images.length > 6) {
            const more = document.createElement('span');
            more.className = 'editor-gallery-more';
            more.textContent = '+' + (attrs.images.length - 6) + ' more images';
            grid.append(more);
        }
        dom.append(label, grid);
    }
    function render(current) {
        const attrs = normalizeGallery(current.attrs, policy);
        const key = JSON.stringify(attrs);
        if (key === lastAttributes) return;
        lastAttributes = key;
        const token = ++serial;
        request?.abort();
        paint(attrs);
        if (!attrs?.galleryId || typeof resolveGallery !== 'function') return;
        request = new AbortController();
        const signal = request.signal;
        Promise.resolve()
            .then(() =>
                destroyed || token !== serial || signal.aborted ? null : resolveGallery(attrs.galleryId, { signal }),
            )
            .then((value) => {
                if (destroyed || token !== serial || signal.aborted) return;
                const live = normalizeGallery({ ...value, galleryId: attrs.galleryId }, policy);
                if (live) paint(live, typeof value.name === 'string' ? value.name : '');
                else paint(attrs, '', true);
            })
            .catch(() => {
                if (!destroyed && token === serial && !signal.aborted) paint(attrs, '', true);
            });
    }
    render(node);
    return {
        dom,
        update(next) {
            if (next.type !== node.type) return false;
            node = next;
            render(next);
            return true;
        },
        refresh(id) {
            if (destroyed || node.attrs.galleryId !== id) return false;
            lastAttributes = null;
            render(node);
            return true;
        },
        destroy() {
            destroyed = true;
            ++serial;
            request?.abort();
        },
    };
}
export const GalleryBlock = Node.create({
    name: 'gallery',
    group: 'rootBlock',
    atom: true,
    selectable: true,
    addOptions() {
        return { isImageSource: safeImageSource, resolveGallery: null };
    },
    addStorage() {
        return { previews: new Set() };
    },
    addAttributes() {
        return {
            images: { default: [] },
            layout: { default: 'grid' },
            columns: { default: 3 },
            lightbox: { default: true },
            galleryId: { default: undefined },
        };
    },
    parseHTML() {
        return [
            {
                tag: 'figure.content-gallery',
                getAttrs: (element) => {
                    const images = Array.from(element.querySelectorAll('.gallery-item')).map((item) => ({
                        src:
                            item.dataset.gallerySource ||
                            item.querySelector('a')?.getAttribute('href') ||
                            item.querySelector('img')?.getAttribute('src') ||
                            '',
                        alt: item.querySelector('img')?.getAttribute('alt') || '',
                        caption: item.querySelector('figcaption')?.textContent || '',
                    }));
                    return (
                        normalizeGallery(
                            {
                                images,
                                layout: element.dataset.galleryLayout || 'grid',
                                columns: Number(element.dataset.columns || 3),
                                lightbox: element.dataset.galleryLightbox !== 'false',
                                galleryId: element.dataset.galleryId || null,
                            },
                            this.options.isImageSource,
                        ) || false
                    );
                },
            },
        ];
    },
    renderHTML({ node }) {
        const attrs = normalizeGallery(node.attrs, this.options.isImageSource);
        return [
            'figure',
            {
                class: 'content-gallery',
                'data-type': 'gallery',
                'data-columns': attrs?.columns || 3,
                'data-gallery-layout': attrs?.layout || 'grid',
                'data-gallery-lightbox': String(attrs?.lightbox ?? true),
                ...(attrs?.galleryId ? { 'data-gallery-id': attrs.galleryId } : {}),
            },
            [
                'div',
                { class: 'gallery-items' },
                ...(attrs?.images || []).map((image, index) => [
                    'figure',
                    { class: 'gallery-item', 'data-gallery-source': image.src },
                    ...(attrs.lightbox
                        ? [
                              [
                                  'a',
                                  {
                                      href: image.src,
                                      'aria-label': image.alt ? 'Open ' + image.alt : 'Open image ' + (index + 1),
                                  },
                                  ['img', { src: image.src, alt: image.alt, loading: 'lazy', decoding: 'async' }],
                              ],
                          ]
                        : [['img', { src: image.src, alt: image.alt, loading: 'lazy', decoding: 'async' }]]),
                    ...(image.caption ? [['figcaption', image.caption]] : []),
                ]),
            ],
        ];
    },
    addNodeView() {
        return ({ node }) => {
            const view = galleryView(node, this.options.isImageSource, this.options.resolveGallery);
            const previews = this.storage.previews;
            previews.add(view.refresh);
            return {
                ...view,
                destroy() {
                    previews.delete(view.refresh);
                    view.destroy();
                },
            };
        };
    },
});
// Refresh host-supplied shared data without changing document content or undo history.
export function refreshGalleryPreviews(editor, id) {
    if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id)) return 0;
    let count = 0;
    for (const refresh of editor?.storage.gallery?.previews || []) if (refresh(id)) count++;
    return count;
}

function allowed(editor, attrs) {
    const policy =
        editor?.extensionManager.extensions.find((extension) => extension.name === 'gallery')?.options.isImageSource ||
        safeImageSource;
    return normalizeGallery(attrs, policy);
}
export function insertGallery(attrs, range, validateDocument = null) {
    return ({ editor, state, tr, dispatch }) => {
        const normalized = allowed(editor, attrs);
        if (
            editor?.isEditable === false ||
            !state.schema.nodes.gallery ||
            !normalized ||
            !range ||
            !Number.isInteger(range.from) ||
            !Number.isInteger(range.to) ||
            range.from < 0 ||
            range.to < range.from ||
            range.to > state.doc.content.size
        )
            return false;
        if (dispatch) {
            const candidate = EditorState.create({ schema: state.schema, doc: tr.doc, selection: tr.selection }).tr;
            candidate.delete(range.from, range.to);
            const gallery = state.schema.nodes.gallery.create(normalized),
                after = state.schema.nodes.paragraph.create();
            if (!insertBlocksAtSelection(candidate, [gallery, after])) return false;
            if (validateDocument && !validateDocument({ ...candidate.doc.toJSON(), version: 1 })) return false;
            for (const step of candidate.steps) tr.step(step);
            tr.setSelection(candidate.selection.getBookmark().resolve(tr.doc)).scrollIntoView();
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
export function updateGallery(index, attrs, validateDocument = null) {
    return ({ editor, state, tr, dispatch }) => {
        if (
            editor?.isEditable === false ||
            !Number.isInteger(index) ||
            index < 0 ||
            index >= state.doc.childCount ||
            state.doc.child(index).type.name !== 'gallery'
        )
            return false;
        const next = allowed(editor, { ...state.doc.child(index).attrs, ...attrs });
        if (!next || JSON.stringify(next) === JSON.stringify(state.doc.child(index).attrs)) return false;
        if (dispatch) {
            let pos = 0;
            for (let i = 0; i < index; i++) pos += state.doc.child(i).nodeSize;
            const candidate = new Transform(tr.doc).setNodeMarkup(pos, null, next);
            if (validateDocument && !validateDocument({ ...candidate.doc.toJSON(), version: 1 })) return false;
            for (const step of candidate.steps) tr.step(step);
            dispatch(closeHistory(tr));
        }
        return true;
    };
}

export function updateGalleryAt(position, attrs, validateDocument = null) {
    return ({ editor, state, tr, dispatch }) => {
        const node =
            Number.isInteger(position) && position >= 0 && position < state.doc.content.size
                ? state.doc.nodeAt(position)
                : null;
        if (editor?.isEditable === false || node?.type.name !== 'gallery') return false;
        const next = allowed(editor, { ...node.attrs, ...attrs });
        if (!next || JSON.stringify(next) === JSON.stringify(node.attrs)) return false;
        if (dispatch) {
            const candidate = new Transform(tr.doc).setNodeMarkup(position, null, next);
            if (validateDocument && !validateDocument({ ...candidate.doc.toJSON(), version: 1 })) return false;
            for (const step of candidate.steps) tr.step(step);
            dispatch(closeHistory(tr));
        }
        return true;
    };
}
