export const MEDIA_PAGE_SIZE = 24;
export const MAX_MEDIA_OFFSET = 100000;

export function mediaListUrl(
    base,
    {
        filter = { kind: 'all' },
        search = '',
        offset = 0,
        limit = MEDIA_PAGE_SIZE,
        pageId = null,
        contentType = 'page',
        kind = null,
        sort = 'newest',
        usage = 'all',
        status = 'active',
        focus = null,
        summary = false,
    } = {},
) {
    const url = new URL(base, 'http://cms.local');
    for (const key of ['search', 'folderId', 'contentType', 'contentId', 'kind', 'sort', 'usage', 'status', 'focus'])
        url.searchParams.delete(key);
    url.searchParams.set('offset', String(offset));
    url.searchParams.set('limit', String(limit));
    if (focus) url.searchParams.set('focus', focus);
    if (summary) url.searchParams.set('summary', '1');
    else url.searchParams.delete('summary');
    if (['image', 'document', 'video'].includes(kind)) url.searchParams.set('kind', kind);
    if (sort !== 'newest') url.searchParams.set('sort', sort);
    if (usage !== 'all') url.searchParams.set('usage', usage);
    if (status !== 'active') url.searchParams.set('status', status);
    if (search.trim()) url.searchParams.set('search', search.trim());
    if (filter.kind === 'folder') url.searchParams.set('folderId', filter.id);
    if (filter.kind === 'unfiled') url.searchParams.set('folderId', 'unfiled');
    if (filter.kind === 'page' && pageId) {
        url.searchParams.set('contentType', contentType);
        url.searchParams.set('contentId', pageId);
    }
    return /^https?:\/\//.test(base) ? url.toString() : url.pathname + url.search;
}

export function mediaItemUrl(template, id) {
    return template.replace('{id}', encodeURIComponent(id));
}

export function assetIdFromSource(source) {
    return (
        /^\/media\/images\/([a-f0-9]{64}\.(?:png|jpg|webp))$/.exec(source)?.[1] ||
        /^\/media\/files\/([a-f0-9]{64}\.pdf)$/.exec(source)?.[1] ||
        null
    );
}

export function mergeMediaPage(previous, incoming) {
    const items = new Map(previous.map((item) => [item.id, item]));
    for (const item of incoming) items.set(item.id, item);
    return [...items.values()];
}

export function formatImageSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '';
    if (bytes < 1000) return bytes + ' B';
    return bytes < 1000000
        ? (bytes / 1000).toFixed(bytes < 10000 ? 1 : 0) + ' KB'
        : (bytes / 1000000).toFixed(1) + ' MB';
}

// An aborted/stale response must never overwrite a newer folder or search.
export class LatestMediaRequest {
    sequence = 0;
    controller = null;
    async run(work) {
        this.controller?.abort();
        const sequence = ++this.sequence;
        const controller = (this.controller = new AbortController());
        try {
            const value = await work(controller.signal);
            return sequence === this.sequence && !controller.signal.aborted ? { value, stale: false } : { stale: true };
        } catch (error) {
            if (sequence !== this.sequence || controller.signal.aborted) return { stale: true };
            throw error;
        }
    }
    cancel() {
        this.sequence++;
        this.controller?.abort();
    }
}

export function mediaKind(item) {
    return item?.kind || (item?.mimeType === 'application/pdf' ? 'document' : 'image');
}

export function mediaKindLabel(item) {
    const kind = mediaKind(item);
    return kind === 'video'
        ? item.provider === 'vimeo'
            ? 'Vimeo'
            : 'YouTube'
        : kind === 'document'
          ? 'PDF document'
          : 'Image';
}

export function uploadError(file, kind = 'all') {
    const type = file.type || '';
    // Some platforms omit MIME for valid files; the server still validates bytes.
    const pdf = type === 'application/pdf' || (!type && /\.pdf$/i.test(file.name || ''));
    const image =
        ['image/jpeg', 'image/png', 'image/webp'].includes(type) ||
        (!type && /\.(?:jpe?g|png|webp)$/i.test(file.name || ''));
    if (kind === 'video') return 'Add a YouTube or Vimeo link to save a video.';
    if (kind === 'image' && pdf) return 'Choose a JPEG, PNG, or WebP image here.';
    if (kind === 'document' && !pdf) return 'Choose a PDF document here.';
    if (!pdf && !image) return 'Choose a JPEG, PNG, WebP, or PDF file.';
    if (file.size > (pdf ? 10000000 : 2000000))
        return pdf ? 'Choose a PDF below 10 MB.' : 'Choose an image below 2 MB.';
    return '';
}

export function mediaPage(page, { items, firstOffset, nextOffset, kindFilter, earlier, reset }) {
    const compatible = page.items.filter((item) => kindFilter === 'all' || mediaKind(item) === kindFilter);
    return {
        items: reset ? compatible : earlier ? mergeMediaPage(compatible, items) : mergeMediaPage(items, compatible),
        total: page.total,
        firstOffset: reset || earlier ? page.offset : firstOffset,
        nextOffset: earlier ? nextOffset : page.offset + page.items.length,
    };
}
