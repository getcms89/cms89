import { NodeSelection } from '@tiptap/pm/state';
import { closeHistory } from '@tiptap/pm/history';
import { safeImageSource } from './image-sources.js';

export function validImageDimensions(width, height) {
    return (
        Number.isInteger(width) &&
        Number.isInteger(height) &&
        width > 0 &&
        height > 0 &&
        width <= 20000000 &&
        height <= 20000000 &&
        width * height <= 20000000
    );
}

export function normalizeImageAdjustments(attrs = {}) {
    const known = validImageDimensions(attrs.naturalWidth, attrs.naturalHeight);
    return {
        width: Number.isInteger(attrs.width) && attrs.width >= 10 && attrs.width <= 100 ? attrs.width : null,
        rotation:
            [0, 90, 180, 270].includes(attrs.rotation) && (known || ![90, 270].includes(attrs.rotation))
                ? attrs.rotation
                : 0,
        flipX: attrs.flipX === true,
        flipY: attrs.flipY === true,
        imageAlign: ['left', 'center', 'right'].includes(attrs.imageAlign) ? attrs.imageAlign : 'center',
        naturalWidth: known ? attrs.naturalWidth : null,
        naturalHeight: known ? attrs.naturalHeight : null,
    };
}

export function imagePresentation(attrs, isImageSource = safeImageSource) {
    const adjusted = normalizeImageAdjustments(attrs);
    const figureAttrs = {
        class: 'content-image',
        'data-type': 'imageBlock',
        'data-size': ['small', 'medium', 'full'].includes(attrs.size) ? attrs.size : 'full',
    };
    if (adjusted.width !== null) {
        figureAttrs['data-width'] = String(adjusted.width);
        figureAttrs.style = '--image-width: ' + adjusted.width + '%';
    }
    if (adjusted.rotation) figureAttrs['data-rotation'] = String(adjusted.rotation);
    if (adjusted.flipX) figureAttrs['data-flip-x'] = 'true';
    if (adjusted.flipY) figureAttrs['data-flip-y'] = 'true';
    if (attrs.zoom === false) figureAttrs['data-zoom'] = 'false';
    if (adjusted.imageAlign !== 'center') figureAttrs['data-image-align'] = adjusted.imageAlign;
    const frameAttrs = { class: 'image-frame' };
    if (adjusted.naturalWidth !== null) {
        figureAttrs['data-natural-width'] = String(adjusted.naturalWidth);
        figureAttrs['data-natural-height'] = String(adjusted.naturalHeight);
        frameAttrs.class += ' has-dimensions';
        frameAttrs.style =
            '--image-aspect: ' +
            adjusted.naturalWidth +
            ' / ' +
            adjusted.naturalHeight +
            '; --image-ratio: ' +
            adjusted.naturalWidth / adjusted.naturalHeight;
    }
    return {
        figureAttrs,
        frameAttrs,
        imageAttrs: {
            src: isImageSource(attrs.src) ? attrs.src : null,
            alt: attrs.alt || '',
            loading: 'lazy',
            decoding: 'async',
            draggable: 'false',
        },
    };
}

export function imageResizeWidth(startPercent, deltaX, containerWidth, side = 'right', align = 'center') {
    const start = Number.isFinite(startPercent) ? startPercent : 100;
    if (!Number.isFinite(deltaX) || !Number.isFinite(containerWidth) || containerWidth <= 0)
        return Math.max(10, Math.min(100, Math.round(start)));
    const direction = side === 'left' ? -1 : 1;
    const factor = align === 'center' ? 2 : 1;
    return Math.max(10, Math.min(100, Math.round(start + ((direction * factor * deltaX) / containerWidth) * 100)));
}

// One transaction per committed gesture/button; the shared library original stays immutable.
export function imageAdjustment(pos, action, payload = {}) {
    return ({ state, tr, dispatch }) => {
        if (!Number.isInteger(pos) || pos < 0 || pos >= state.doc.content.size) return false;
        const node = state.doc.nodeAt(pos);
        if (node?.type.name !== 'image') return false;
        const next = { ...node.attrs, ...normalizeImageAdjustments(node.attrs) };
        if ('naturalWidth' in payload || 'naturalHeight' in payload) {
            if (!validImageDimensions(payload.naturalWidth, payload.naturalHeight)) return false;
            next.naturalWidth = payload.naturalWidth;
            next.naturalHeight = payload.naturalHeight;
        }
        if (action === 'resize') {
            if (!Number.isInteger(payload.width) || payload.width < 10 || payload.width > 100) return false;
            next.width = payload.width;
        } else if (action === 'rotateLeft' || action === 'rotateRight') {
            next.rotation = (next.rotation + (action === 'rotateLeft' ? 270 : 90)) % 360;
        } else if (action === 'flipX' || action === 'flipY') next[action] = !next[action];
        else if (action === 'align') {
            if (!['left', 'center', 'right'].includes(payload.imageAlign)) return false;
            next.imageAlign = payload.imageAlign;
        } else if (action === 'caption') {
            if (typeof payload.caption !== 'string' || [...payload.caption].length > 1000) return false;
            next.caption = payload.caption;
        } else if (action === 'reset') {
            Object.assign(next, {
                width: null,
                size: 'full',
                rotation: 0,
                flipX: false,
                flipY: false,
                imageAlign: 'center',
            });
        } else return false;
        if ([90, 270].includes(next.rotation) && !validImageDimensions(next.naturalWidth, next.naturalHeight))
            return false;
        if (Object.keys(next).every((key) => next[key] === node.attrs[key])) return false;
        if (dispatch) {
            tr.setNodeMarkup(pos, null, next).setSelection(NodeSelection.create(tr.doc, pos));
            dispatch(closeHistory(tr).scrollIntoView());
        }
        return true;
    };
}
