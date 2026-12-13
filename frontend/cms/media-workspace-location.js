import { MAX_MEDIA_OFFSET } from './media-picker.js';

const assetId = /^[a-f0-9]{64}\.(jpg|png|webp|pdf|vid)$/;
const collectionId = /^[a-f0-9]{32}$/;
const options = (params, key, allowed, fallback) => (allowed.includes(params.get(key)) ? params.get(key) : fallback);

export function readMediaLocation(url) {
    const params = url.searchParams;
    const gallery = params.get('gallery');
    const folder = params.get('folderId');
    const offset = params.get('offset') || '';
    return {
        galleries: params.get('view') === 'galleries' || collectionId.test(gallery || ''),
        gallery: collectionId.test(gallery || '') ? gallery : null,
        asset: assetId.test(params.get('asset') || '') ? params.get('asset') : null,
        tab: options(params, 'view', ['upload', 'video'], 'library'),
        search: (params.get('q') || '').slice(0, 200),
        filter:
            folder === 'unfiled'
                ? { kind: 'unfiled' }
                : collectionId.test(folder || '')
                  ? { kind: 'folder', id: folder }
                  : { kind: 'all' },
        kind: options(params, 'kind', ['image', 'document', 'video'], 'all'),
        status: options(params, 'status', ['archived'], 'active'),
        usage: options(params, 'usage', ['unused', 'history', 'live'], 'all'),
        sort: options(params, 'sort', ['oldest', 'name', 'size'], 'newest'),
        offset: /^\d{1,6}$/.test(offset) && Number(offset) <= MAX_MEDIA_OFFSET ? Number(offset) : 0,
    };
}

function fileParameters({ tab, asset, search, filter, kind, status, usage, sort, offset }) {
    return {
        view: tab !== 'library' && tab,
        asset: tab === 'library' && asset,
        q: search?.trim(),
        folderId: filter?.kind === 'folder' ? filter.id : filter?.kind === 'unfiled' && 'unfiled',
        kind: kind !== 'all' && kind,
        status: status !== 'active' && status,
        usage: usage !== 'all' && usage,
        sort: sort !== 'newest' && sort,
        offset: tab === 'library' && offset <= MAX_MEDIA_OFFSET && offset,
    };
}

export function editorFromMedia(url, location, base = window.location.href) {
    const destination = new URL(url, base);
    destination.searchParams.set('back[from]', 'media');
    for (const [key, value] of Object.entries(fileParameters(location))) {
        if (value && key !== 'view')
            destination.searchParams.set('back[' + (key === 'status' ? 'mediaStatus' : key) + ']', value);
    }
    return destination.pathname + destination.search + destination.hash;
}

export function writeMediaLocation(location) {
    try {
        const url = new URL(window.location.href);
        const params = url.searchParams;
        const values = { ...fileParameters(location), gallery: location.gallery };
        for (const [key, value] of Object.entries(values)) {
            if (value) params.set(key, value);
            else params.delete(key);
        }
        if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
    } catch {
        /* The library remains usable when the browser restricts history writes. */
    }
}
