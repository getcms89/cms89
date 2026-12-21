import { galleryLimit } from '../editor/core/gallery-limit.js';
import { mediaKind, assetIdFromSource, mediaItemUrl } from './media-picker.js';

export function imageDefaults(item) {
    return {
        src: item.src,
        alt: typeof item.alt === 'string' ? item.alt : '',
        caption: typeof item.caption === 'string' ? item.caption : '',
    };
}

export function galleryDraftFromMedia(items) {
    if (
        !Array.isArray(items) ||
        !items.length ||
        items.length > galleryLimit ||
        items.some((item) => mediaKind(item) !== 'image' || item.archived)
    ) {
        throw new Error('Choose 1 to ' + galleryLimit + ' active images to create a gallery.');
    }
    return { name: '', images: items.map(imageDefaults), layout: 'grid', columns: 3, lightbox: true };
}

// Library previews use a generated variant; saved gallery sources stay canonical.
export function imageThumbnail(image, config = {}) {
    if (image.thumbnailSrc) return image.thumbnailSrc;
    const id = assetIdFromSource(image.src);
    return id && config.mediaThumbnailUrl ? mediaItemUrl(config.mediaThumbnailUrl, id) : image.src;
}

export function galleryAdditions(images, items, nextKey) {
    const seen = new Set(images.map((image) => image.src));
    const added = [];
    for (const item of items) {
        if (images.length + added.length >= galleryLimit) break;
        if (seen.has(item.src)) continue;
        seen.add(item.src);
        added.push({ ...imageDefaults(item), key: String(nextKey()) });
    }
    return added;
}

export function reorderImages(images, from, to) {
    if (from === to || from < 0 || from >= images.length || to < 0 || to >= images.length) return images;
    const next = [...images];
    const [image] = next.splice(from, 1);
    next.splice(to, 0, image);
    return next;
}
