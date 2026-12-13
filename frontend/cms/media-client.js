import { mediaListUrl, mediaItemUrl } from './media-picker.js';

// CMS transport stays outside the reusable editor. Views supply intent, not URLs,
// request headers or response-envelope handling.
export function createMediaClient(
    config,
    { fetch: fetchRequest = globalThis.fetch, timeoutMs = 20000, uploadTimeoutMs = 120000 } = {},
) {
    const accountId = config.mediaAccountId;
    let sessionStale = false;
    async function request(url, { signal: upstream, timeout = timeoutMs, retryableUpload = false, ...options } = {}) {
        const controller = new AbortController();
        let timedOut = false;
        const relay = () => controller.abort();
        if (upstream?.aborted) relay();
        else upstream?.addEventListener('abort', relay, { once: true });
        const deadline = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, timeout);
        try {
            const response = await fetchRequest(url, {
                credentials: 'same-origin',
                ...options,
                signal: controller.signal,
                headers: { Accept: 'application/json', 'X-CSRF-Token': config.csrf, ...options.headers },
            });
            if (response.redirected || response.status === 401 || response.status === 403) {
                sessionStale = true;
                throw Object.assign(
                    new Error('Your session expired. Sign in again in another tab, then retry. Keep this page open.'),
                    { status: response.redirected ? 401 : response.status },
                );
            }
            if (response.status === 413) {
                throw Object.assign(
                    new Error(
                        'The server rejected this file size. Images can be up to 2 MB and PDFs up to 10 MB; your hosting upload limit may be lower.',
                    ),
                    { status: 413 },
                );
            }
            const json = await response.json().catch((reason) => {
                if (controller.signal.aborted) throw reason;
                const message =
                    response.status === 415
                        ? 'This file type is not supported. Choose a JPEG, PNG, WebP, or PDF file.'
                        : 'The media library returned an unreadable response. Please retry.';
                throw Object.assign(new Error(message), { status: response.status });
            });
            if (!json || typeof json !== 'object' || Array.isArray(json))
                throw Object.assign(new Error('The media library returned an unreadable response. Please retry.'), {
                    status: response.status,
                });
            if (!response.ok) {
                const violations = Array.isArray(json.violations) ? json.violations : [];
                const message = violations
                    .map((violation) => violation.title || violation.message)
                    .filter(Boolean)
                    .join(' ');
                throw Object.assign(
                    new Error(
                        json.message || message || json.detail || 'The media library could not complete this request.',
                    ),
                    { status: response.status },
                );
            }
            return json;
        } catch (reason) {
            if (timedOut)
                throw new Error(
                    retryableUpload
                        ? 'This upload took too long. Retry unfinished files to continue safely.'
                        : options.method && options.method !== 'GET'
                          ? 'The request took too long. Check the library before retrying.'
                          : 'The library took too long to respond. Please retry.',
                );
            throw reason;
        } finally {
            clearTimeout(deadline);
            upstream?.removeEventListener('abort', relay);
        }
    }
    const json = (method, data) => ({
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const item = (response) => response.item || response;

    return {
        async refreshSession(options = {}) {
            if (!sessionStale) return;
            if (!config.mediaSessionUrl || !accountId) {
                throw new Error(
                    'Sign in again, then reload this page before uploading. Completed uploads remain in your library.',
                );
            }
            const session = await request(config.mediaSessionUrl, options);
            if (options.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
            if (session.accountId !== accountId) {
                throw new Error(
                    'You are signed in to a different account. Sign in as the account that started this upload before retrying.',
                );
            }
            if (typeof session.csrf !== 'string' || !session.csrf) {
                throw new Error('The session could not be renewed. Keep this page open and retry after signing in.');
            }
            config.csrf = session.csrf;
            sessionStale = false;
        },
        list(query, options = {}) {
            return request(mediaListUrl(config.mediaLibraryUrl, query), options);
        },
        async folders(options = {}) {
            return (await request(config.mediaFoldersUrl, options)).folders;
        },
        async item(id, options = {}) {
            return item(await request(mediaItemUrl(config.mediaItemUrl || config.mediaMoveUrl, id), options));
        },
        createFolder(name) {
            return request(config.mediaFoldersUrl, json('POST', { name }));
        },
        renameFolder(id, name) {
            return request(mediaItemUrl(config.mediaFolderUrl, id), json('PUT', { name }));
        },
        async move(id, folderId, version = null) {
            return item(
                await request(
                    mediaItemUrl(config.mediaMoveUrl, id),
                    json('PATCH', { folderId, ...(version !== null ? { version } : {}) }),
                ),
            );
        },
        async updateItem(id, data) {
            return item(await request(mediaItemUrl(config.mediaMetadataUrl, id), json('PUT', data)));
        },
        async archiveItem(id, version) {
            return item(await request(mediaItemUrl(config.mediaArchiveUrl, id), json('POST', { version })));
        },
        async restoreItem(id, version) {
            return item(await request(mediaItemUrl(config.mediaRestoreUrl, id), json('POST', { version })));
        },
        deleteItem(id, version) {
            return request(mediaItemUrl(config.mediaDeleteUrl, id), json('POST', { version }));
        },
        deleteFolder(id) {
            return request(mediaItemUrl(config.mediaFolderUrl, id), { method: 'DELETE' });
        },
        async batch(data) {
            return (await request(config.mediaBatchUrl, json('POST', data))).items;
        },
        async addVideo(url, name = '', folderId = null, options = {}) {
            return item(await request(config.mediaVideoUrl, { ...json('POST', { url, name, folderId }), ...options }));
        },
        galleries({ search = '', offset = 0, limit = 24, status = 'active' } = {}, options = {}) {
            const url = new URL(config.galleryLibraryUrl, 'http://cms.local');
            url.searchParams.set('offset', String(offset));
            url.searchParams.set('limit', String(limit));
            url.searchParams.set('status', status);
            if (search.trim()) url.searchParams.set('search', search.trim());
            else url.searchParams.delete('search');
            return request(
                /^https?:\/\//.test(config.galleryLibraryUrl) ? url.toString() : url.pathname + url.search,
                options,
            );
        },
        async gallery(id, options = {}) {
            const response = await request(mediaItemUrl(config.galleryItemUrl, id), options);
            return response.gallery || response;
        },
        async createGallery(data, options = {}) {
            const response = await request(config.galleryLibraryUrl, { ...json('POST', data), ...options });
            return response.gallery || response;
        },
        async updateGallery(id, data, options = {}) {
            const response = await request(mediaItemUrl(config.galleryItemUrl, id), {
                ...json('PUT', data),
                ...options,
            });
            return response.gallery || response;
        },
        async archiveGallery(id, version, options = {}) {
            const response = await request(mediaItemUrl(config.galleryArchiveUrl, id), {
                ...json('POST', { version }),
                ...options,
            });
            return response.gallery || response;
        },
        async restoreGallery(id, version, options = {}) {
            const response = await request(mediaItemUrl(config.galleryRestoreUrl, id), {
                ...json('POST', { version }),
                ...options,
            });
            return response.gallery || response;
        },
        async upload(file, folderId = null, { uploadKey, checkDuplicate, ...options } = {}) {
            const body = new FormData();
            body.append(config.mediaUploadUrl ? 'file' : 'image', file);
            if (folderId) body.append('folderId', folderId);
            if (uploadKey) body.append('uploadKey', uploadKey);
            if (checkDuplicate) body.append('checkDuplicate', '1');
            return item(
                await request(config.mediaUploadUrl || config.imageUploadUrl, {
                    ...options,
                    method: 'POST',
                    body,
                    timeout: uploadTimeoutMs,
                    retryableUpload: !!uploadKey,
                }),
            );
        },
    };
}
