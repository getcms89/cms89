<script>
    import { formatImageSize } from './media-picker.js';

    let {
        kind = 'all',
        busy = false,
        checkingSession = false,
        folders = [],
        excludedIds = [],
        collectionId = $bindable(''),
        onduplicate,
        items = [],
        onfiles,
        onstop,
        onretry = null,
        onclear = null,
        onview = null,
        onreview = null,
        continueLabel = 'View uploaded files',
        selectedIds = [],
    } = $props();
    const id = $props.id();
    let dragging = $state(false);
    let chooser = $state();
    let resultSummary = $state();
    const accepts = $derived(
        kind === 'document'
            ? 'application/pdf,.pdf'
            : kind === 'image'
              ? 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
              : 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp,application/pdf,.pdf',
    );
    const saved = $derived(items.filter((item) => item.status === 'saved').length);
    const failed = $derived(items.filter((item) => item.status === 'failed').length);
    const duplicates = $derived(items.filter((item) => item.status === 'duplicate').length);
    const remaining = $derived(items.filter((item) => ['queued', 'uploading', 'stopped'].includes(item.status)).length);
    const current = $derived(items.findIndex((item) => item.status === 'uploading') + 1);
    const canRetry = $derived(
        items.some(
            (item) => item.status === 'queued' || (item.retryable && ['failed', 'stopped'].includes(item.status)),
        ),
    );
    const summary = $derived(
        checkingSession
            ? 'Checking your session…'
            : busy
              ? 'Uploading ' + (current || saved + failed + 1) + ' of ' + items.length
              : duplicates
                ? 'Review matching files'
                : remaining
                  ? 'Upload stopped'
                  : failed
                    ? 'Upload finished with ' + failed + ' ' + (failed === 1 ? 'file to review' : 'files to review')
                    : saved + ' ' + (saved === 1 ? 'file saved' : 'files saved'),
    );
    const typeLabel = (item) =>
        item.media?.kind === 'document' || /\.pdf$/i.test(item.name)
            ? 'PDF'
            : /\.(jpe?g|png|webp)$/i.test(item.name) || item.media?.kind === 'image'
              ? 'Image'
              : 'File';
    const statusLabel = (status) =>
        ({
            queued: 'Waiting',
            uploading: 'Uploading…',
            saved: 'Saved',
            failed: 'Failed',
            stopped: 'Stopped',
            duplicate: 'Already in library',
        })[status] || status;

    export function focusResults() {
        resultSummary?.focus({ preventScroll: true });
        resultSummary?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function selected(event) {
        const files = Array.from(event.currentTarget.files || []);
        event.currentTarget.value = '';
        if (files.length && !busy) onfiles(files);
    }
    function hasFiles(event) {
        return Array.from(event.dataTransfer?.types || []).includes('Files') || !!event.dataTransfer?.files?.length;
    }
    function dragOver(event) {
        if (!hasFiles(event)) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
        dragging = !busy;
    }
    function dragLeave(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) dragging = false;
    }
    function drop(event) {
        if (!hasFiles(event)) return;
        event.preventDefault();
        dragging = false;
        const files = Array.from(event.dataTransfer?.files || []);
        if (files.length && !busy) onfiles(files);
    }
</script>

<div
    class="media-upload-panel"
    class:is-dragging={dragging}
    role="group"
    aria-label="Upload files"
    ondragover={dragOver}
    ondragleave={dragLeave}
    ondrop={drop}
>
    <div class="media-upload-heading"
        ><h3
            >{kind === 'image'
                ? 'Add images'
                : kind === 'document'
                  ? 'Add PDF documents'
                  : 'Add files to your library'}</h3
        >{#if folders.length}<label class="media-upload-folder"
                >Collection for new files
                <select
                    value={collectionId}
                    onchange={(event) => (collectionId = event.currentTarget.value)}
                    disabled={busy || canRetry || !!duplicates}
                >
                    <option value="">No collection</option>
                    {#each folders as folder}<option value={folder.id}>{folder.name}</option>{/each}
                </select></label
            >
        {:else}<p>Saved to your site library. Collections are optional.</p>{/if}</div
    >
    <div class="media-upload-dropzone" class:is-busy={busy}>
        <span class="media-upload-drop-icon" aria-hidden="true">↑</span>
        <div class="media-upload-drop-copy"
            ><strong
                >{checkingSession
                    ? 'Checking your session'
                    : busy
                      ? 'Your files are uploading'
                      : 'Drop files here'}</strong
            ><p>Up to 20 files at a time. Upload starts immediately.</p></div
        >
        <button
            type="button"
            class="button button-small"
            disabled={busy}
            onclick={() => chooser?.click()}
            aria-controls={id + '-files'}
            aria-describedby={id + '-limits'}>Choose files</button
        >
        <input
            class="media-upload-file-input"
            bind:this={chooser}
            id={id + '-files'}
            type="file"
            multiple
            accept={accepts}
            disabled={busy}
            tabindex="-1"
            aria-label="Choose files to upload"
            aria-describedby={id + '-limits'}
            onchange={selected}
        />
        <p class="media-upload-limits" id={id + '-limits'}
            >{kind === 'document'
                ? 'PDF · Up to 10 MB each'
                : kind === 'image'
                  ? 'JPEG, PNG, WebP · Up to 2 MB and 20 megapixels each'
                  : 'Images: JPEG, PNG, WebP · 2 MB / 20 megapixels each. PDFs: 10 MB each.'}</p
        >
    </div>
    {#if items.length}
        <section class="media-upload-queue" aria-label="Upload results">
            <div class="media-upload-summary" bind:this={resultSummary} tabindex="-1">
                <div
                    ><strong role="status" aria-live="polite" aria-atomic="true">{summary}</strong><p
                        >{saved} saved · {failed} failed · {remaining + duplicates} remaining</p
                    ></div
                >
                {#if busy}<button type="button" class="media-outline-button" onclick={onstop}
                        >{checkingSession ? 'Stop checking' : 'Stop uploading'}</button
                    >{/if}
                {#if busy}<progress
                        max={items.length}
                        value={checkingSession || items.length === 1 ? undefined : saved + failed}
                        aria-label="Upload progress"
                    ></progress>{/if}
            </div>
            {#if !busy}<div class="media-upload-queue-actions">
                    {#if saved && onview}<button type="button" class="button button-small" onclick={() => onview()}
                            >{continueLabel}</button
                        >{/if}
                    {#if onretry && canRetry}<button type="button" class="media-outline-button" onclick={onretry}
                            >Retry unfinished files</button
                        >{/if}
                    {#if onclear}<button type="button" class="media-text-button" onclick={onclear}>Clear results</button
                        >{/if}
                </div>{/if}
            <ul
                >{#each items as item (item.id)}
                    <li
                        data-upload-status={item.status}
                        data-selected={item.media && selectedIds.includes(item.media.id) ? 'true' : undefined}
                    >
                        <span class="media-upload-file-preview" aria-hidden="true"
                            >{#if item.media?.thumbnailSrc}<img
                                    src={item.media.thumbnailSrc}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                />{:else}<span
                                    >{typeLabel(item) === 'PDF' ? 'PDF' : typeLabel(item) === 'Image' ? '▧' : '↥'}</span
                                >{/if}</span
                        >
                        <div class="media-upload-file-copy"
                            ><strong>{item.name}</strong><small>{typeLabel(item)} · {formatImageSize(item.bytes)}</small
                            >{#if item.message}<p class="media-upload-message">{item.message}</p>{/if}
                            {#if item.status === 'duplicate'}
                                <div class="media-upload-queue-actions">
                                    {#if item.media && !excludedIds.includes(item.media.id)}
                                        <button
                                            type="button"
                                            class="button button-small"
                                            disabled={busy}
                                            onclick={() => onduplicate(item.id, true)}>Reuse existing</button
                                        >
                                    {:else if item.media}
                                        <small>Already in this gallery</small>
                                    {/if}
                                    <button
                                        type="button"
                                        class="media-outline-button"
                                        disabled={busy}
                                        onclick={() => onduplicate(item.id, false)}>Save separate copy</button
                                    >
                                </div>
                            {/if}</div
                        >
                        <div class="media-upload-file-status"
                            ><span
                                >{statusLabel(
                                    item.status,
                                )}{#if item.status === 'saved' && item.media && selectedIds.includes(item.media.id)}<span
                                        class="media-upload-selected"
                                    >
                                        · Selected</span
                                    >{/if}</span
                            >{#if !busy && item.status === 'saved' && item.media && onreview}<button
                                    type="button"
                                    class="media-text-button"
                                    aria-label={'Review ' + item.name}
                                    onclick={() => onreview(item.media)}>Review</button
                                >{/if}</div
                        >
                    </li>
                {/each}</ul
            >
        </section>
    {/if}
    <p class="media-upload-explainer"
        >Files are saved to the library as they finish. Insert them into your content when you are ready.</p
    >
</div>
