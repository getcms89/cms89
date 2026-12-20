// Shared gallery view data stays separate from transport and document editing.
export { galleryLimit as sharedGalleryLimit } from '../editor/core/gallery-limit.js';
export function galleryDraft(gallery = {}) {
    return {
        name: gallery.name || '',
        images: (gallery.images || []).map(({ src, alt = '', caption = '' }) => ({ src, alt, caption })),
        layout: gallery.layout || 'grid',
        columns: gallery.columns || 3,
        lightbox: gallery.lightbox ?? true,
    };
}
export function galleryUsageUrl(usage, config) {
    const template =
        usage.type === 'page'
            ? config.pageEditUrl
            : usage.type === 'post'
              ? config.postEditUrl
              : usage.type === 'pattern'
                ? config.patternEditUrl
                : usage.type === 'theme'
                  ? config.themeAreasUrl
                  : null;
    return template ? template.replace('{id}', encodeURIComponent(usage.id)) : null;
}
export function galleryUsageLabel(usage) {
    const type = { page: 'Page', post: 'Post', pattern: 'Pattern', theme: 'Theme area' }[usage.type] || 'Content';
    return type + ' · ' + (usage.published ? (usage.draft ? 'Draft and live' : 'Live') : 'Draft');
}
