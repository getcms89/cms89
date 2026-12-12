import { closeHistory } from '@tiptap/pm/history';
import { Node } from '@tiptap/core';
import { imagePresentation, normalizeImageAdjustments } from './image-adjustments.js';
import { ImageView } from './image-view.js';
import { safeImageSource } from './image-sources.js';
import { insertBlocksAtSelection } from './block-insertion.js';

export const ImageBlock = Node.create({
    name: 'image',
    group: 'block',
    atom: true,
    selectable: true,
    addOptions() {
        return { isImageSource: safeImageSource };
    },
    addAttributes() {
        return {
            src: { default: '' },
            alt: { default: '' },
            caption: { default: '' },
            zoom: { default: true },
            size: { default: 'full' },
            width: { default: null },
            rotation: { default: 0 },
            flipX: { default: false },
            flipY: { default: false },
            imageAlign: { default: 'center' },
            naturalWidth: { default: null },
            naturalHeight: { default: null },
        };
    },
    parseHTML() {
        const parse = (element) => {
            const src = element.querySelector('img')?.getAttribute('src') || '';
            if (!this.options.isImageSource(src)) return false;
            return {
                src,
                alt: element.querySelector('img')?.getAttribute('alt') || '',
                caption: element.querySelector('figcaption')?.textContent || '',
                zoom: element.dataset.zoom !== 'false',
                size: element.dataset.size || 'full',
                ...normalizeImageAdjustments({
                    width: element.dataset.width ? Number(element.dataset.width) : null,
                    rotation: Number(element.dataset.rotation || 0),
                    flipX: element.dataset.flipX === 'true',
                    flipY: element.dataset.flipY === 'true',
                    imageAlign: element.dataset.imageAlign || 'center',
                    naturalWidth: element.dataset.naturalWidth ? Number(element.dataset.naturalWidth) : null,
                    naturalHeight: element.dataset.naturalHeight ? Number(element.dataset.naturalHeight) : null,
                }),
            };
        };
        return [
            { tag: 'figure[data-type="imageBlock"]', getAttrs: parse },
            { tag: 'figure.content-image', getAttrs: parse },
        ];
    },
    renderHTML({ node }) {
        const { figureAttrs, frameAttrs, imageAttrs } = imagePresentation(node.attrs, this.options.isImageSource);
        return [
            'figure',
            { ...figureAttrs, contenteditable: 'false' },
            ['div', frameAttrs, ['img', imageAttrs]],
            ...(node.attrs.caption ? [['figcaption', node.attrs.caption]] : []),
        ];
    },
    addNodeView() {
        return (props) => new ImageView({ ...props, isImageSource: this.options.isImageSource });
    },
});

export function insertImage(attrs, range) {
    return ({ editor, state, tr, dispatch }) => {
        if (
            editor?.isEditable === false ||
            !state.schema.nodes.image ||
            !state.schema.nodes.paragraph ||
            !range ||
            !Number.isInteger(range.from) ||
            !Number.isInteger(range.to) ||
            range.from < 0 ||
            range.to < range.from ||
            range.to > state.doc.content.size
        )
            return false;
        const policy =
            editor?.extensionManager.extensions.find((extension) => extension.name === 'image')?.options
                .isImageSource || safeImageSource;
        if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs) || !policy(attrs.src)) return false;
        if (dispatch) {
            tr.delete(range.from, range.to);
            const image = state.schema.nodes.image.create(attrs);
            const after = state.schema.nodes.paragraph.create();
            if (!insertBlocksAtSelection(tr, [image, after])) return false;
            tr.scrollIntoView();
            dispatch(closeHistory(tr));
        }
        return true;
    };
}

export function updateImage(index, attrs) {
    return ({ editor, state, tr, dispatch }) => {
        if (
            editor?.isEditable === false ||
            !Number.isInteger(index) ||
            index < 0 ||
            index >= state.doc.childCount ||
            state.doc.child(index).type.name !== 'image' ||
            !attrs ||
            typeof attrs !== 'object' ||
            Array.isArray(attrs)
        )
            return false;
        const policy =
            editor?.extensionManager.extensions.find((extension) => extension.name === 'image')?.options
                .isImageSource || safeImageSource;
        if ('src' in attrs && !policy(attrs.src)) return false;
        if (Object.keys(attrs).every((key) => attrs[key] === state.doc.child(index).attrs[key])) return false;
        if (dispatch) {
            let pos = 0;
            for (let i = 0; i < index; i++) pos += state.doc.child(i).nodeSize;
            dispatch(closeHistory(tr.setNodeMarkup(pos, null, { ...state.doc.child(index).attrs, ...attrs })));
        }
        return true;
    };
}

// Absolute positions allow hosts to edit images inside a section or column.
export function updateImageAt(position, attrs) {
    return ({ editor, state, tr, dispatch }) => {
        const node =
            Number.isInteger(position) && position >= 0 && position < state.doc.content.size
                ? state.doc.nodeAt(position)
                : null;
        if (
            editor?.isEditable === false ||
            node?.type.name !== 'image' ||
            !attrs ||
            typeof attrs !== 'object' ||
            Array.isArray(attrs)
        )
            return false;
        const policy =
            editor?.extensionManager.extensions.find((extension) => extension.name === 'image')?.options
                .isImageSource || safeImageSource;
        if ('src' in attrs && !policy(attrs.src)) return false;
        if (Object.keys(attrs).every((key) => attrs[key] === node.attrs[key])) return false;
        if (dispatch) dispatch(closeHistory(tr.setNodeMarkup(position, null, { ...node.attrs, ...attrs })));
        return true;
    };
}
