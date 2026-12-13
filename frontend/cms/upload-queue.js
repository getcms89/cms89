import { uploadError } from './media-picker.js';

const uploadKey = () => globalThis.crypto.randomUUID().replaceAll('-', '');

// One key follows each file across retries, including requests whose response was lost.
export class MediaUploadQueue {
    constructor({ upload, onItem = () => {}, onState = () => {}, onComplete = () => {}, makeKey = uploadKey }) {
        this.upload = upload;
        this.onItem = onItem;
        this.onState = onState;
        this.onComplete = onComplete;
        this.makeKey = makeKey;
        this.entries = [];
        this.running = false;
        this.stopped = false;
        this.destroyed = false;
        this.controller = null;
    }
    state() {
        const items = this.entries.map(({ key, file, status, message, retryable, media }) => ({
            id: key,
            name: file.name,
            bytes: file.size,
            status,
            message,
            retryable,
            media,
        }));
        return {
            items,
            running: this.running,
            saved: items.filter((item) => item.status === 'saved').length,
            failed: items.filter((item) => item.status === 'failed').length,
            stopped: this.stopped,
        };
    }
    notify() {
        if (!this.destroyed) this.onState(this.state());
    }
    async start(files, { folderId = null, kind = 'all' } = {}) {
        if (this.running || !files.length) return null;
        if (files.length > 20) throw new Error('Choose up to 20 files at a time.');
        this.folderId = folderId;
        this.kind = kind;
        this.entries = files.map((file) => ({
            key: this.makeKey(),
            file,
            status: 'queued',
            message: '',
            retryable: true,
            media: null,
        }));
        return this.run();
    }
    async retry() {
        if (this.running) return null;
        for (const entry of this.entries) {
            if (entry.retryable && ['failed', 'stopped'].includes(entry.status)) {
                entry.status = 'queued';
                entry.message = '';
            }
        }
        return this.run();
    }
    resolveDuplicate(key, reuse) {
        const entry = this.entries.find((item) => item.key === key);
        if (this.running || entry?.status !== 'duplicate' || (reuse && !entry.media)) return;
        // Keep this decision across timeouts and retries of the same file.
        entry.reuseId = reuse ? entry.media.id : null;
        entry.status = 'queued';
        return this.run([entry]);
    }
    async run(entries = this.entries) {
        if (this.destroyed || !this.entries.some((entry) => entry.status === 'queued')) return null;
        this.running = true;
        this.stopped = false;
        this.notify();
        try {
            for (const entry of entries) {
                if (this.stopped || this.destroyed) break;
                if (entry.status !== 'queued') continue;
                const invalid = uploadError(entry.file, this.kind);
                if (invalid) {
                    entry.status = 'failed';
                    entry.message = invalid;
                    entry.retryable = false;
                    this.notify();
                    continue;
                }
                entry.status = 'uploading';
                entry.message = '';
                this.controller = new AbortController();
                this.notify();
                try {
                    const item = await this.upload(entry.file, this.folderId, {
                        signal: this.controller.signal,
                        uploadKey: entry.key,
                        checkDuplicate: entry.reuseId === undefined,
                        reuseId: entry.reuseId,
                    });
                    if (this.destroyed) return null;
                    if (entry.reuseId && item.archived) {
                        this.unavailable(entry);
                        continue;
                    }
                    if (item.duplicate) {
                        entry.status = 'duplicate';
                        entry.media = item.duplicate;
                        entry.message =
                            'Identical to “' + entry.media.name + '”. Reusing keeps its current collection.';
                        continue;
                    }
                    if (entry.reuseId) entry.message = 'Reused from your library.';
                    entry.status = 'saved';
                    entry.retryable = false;
                    entry.media = item;
                    try {
                        await this.onItem(item);
                    } catch {
                        entry.message = 'Saved. Refresh the library to view this item.';
                    }
                } catch (reason) {
                    if (this.destroyed) return null;
                    if (entry.reuseId && [404, 410].includes(reason.status)) {
                        this.unavailable(entry);
                        continue;
                    }
                    entry.status = this.stopped ? 'stopped' : 'failed';
                    entry.message = this.stopped
                        ? 'Stopped. Retry to continue.'
                        : reason.message || 'This file could not be uploaded.';
                    entry.retryable = ![400, 413, 415, 422].includes(reason.status);
                    if ([401, 403].includes(reason.status)) {
                        this.stopped = true;
                    }
                } finally {
                    this.controller = null;
                    this.notify();
                }
            }
        } finally {
            this.running = false;
            this.notify();
        }
        if (this.destroyed) return null;
        const result = this.state();
        await this.onComplete(result);
        return result;
    }
    unavailable(entry) {
        entry.status = 'duplicate';
        entry.media = null;
        entry.message = 'The original is no longer available. Save a separate copy or clear the results.';
    }
    stop() {
        this.stopped = true;
        this.controller?.abort();
    }
    clear() {
        if (!this.running) {
            this.entries = [];
            this.notify();
        }
    }
    dispose() {
        this.destroyed = true;
        this.stop();
    }
}
