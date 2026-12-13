<script>
    import { formatImageSize } from './media-picker.js';
    // Actions for the files selected in the standalone media library.
    let {
        panel = $bindable(),
        folder = $bindable(),
        id,
        selected,
        visibleCount,
        limit,
        folders,
        busy,
        conflict,
        error,
        archived,
        galleryAvailable,
        canCreateGallery,
        onback,
        onselectvisible,
        onclear,
        onbatch,
        oncreategallery,
        onreload,
    } = $props();
    // A confirmation covers the exact selection it was asked for; any change asks again.
    let confirmedSelection = $state('');
    const selection = $derived(selected.map((item) => item.id + ':' + item.version).join(','));
    const confirmDelete = $derived(!!selection && confirmedSelection === selection);
    const usedCount = $derived(selected.filter((item) => (item.usages || []).length).length);
    const totalBytes = $derived(selected.reduce((total, item) => total + (item.bytes || 0), 0));
</script>

<aside class="media-placement media-bulk-panel" {id} bind:this={panel} tabindex="-1" aria-label="Selected files">
    <button type="button" class="media-text-button media-back-to-library" onclick={onback}>← Back to files</button>
    <h3>{selected.length} {selected.length === 1 ? 'file' : 'files'} selected</h3>
    {#if selected.length}<p class="media-bulk-note" role="status">Selected file sizes · {formatImageSize(totalBytes)}</p
        >{/if}
    <div class="media-bulk-selection"
        ><button type="button" class="media-text-button" disabled={busy || !visibleCount} onclick={onselectvisible}
            >Select visible{visibleCount > limit ? ' (up to ' + limit + ')' : ''}</button
        ><button type="button" class="media-text-button" disabled={busy || !selected.length} onclick={onclear}
            >Clear selection</button
        ></div
    >
    <p class="media-bulk-note">Choose files in the results. Load more to include additional visible files.</p>
    {#if selected.length}
        <ul class="media-bulk-names"
            >{#each selected.slice(0, 5) as item}<li>{item.name}</li>{/each}{#if selected.length > 5}<li
                    >+{selected.length - 5} more</li
                >{/if}</ul
        >
        <label
            >Collection<select aria-label="Collection for selected files" bind:value={folder} disabled={busy}
                ><option value="__choose__" disabled>Choose collection</option><option value="">No collection</option
                >{#each folders as folder}<option value={folder.id}>{folder.name}</option>{/each}</select
            ></label
        >
        <button
            type="button"
            class="media-outline-button"
            disabled={busy || conflict || folder === '__choose__'}
            onclick={() => onbatch('move')}>Move selected</button
        >
        {#if archived}<button
                type="button"
                class="media-outline-button"
                disabled={busy || conflict}
                onclick={() => onbatch('restore')}>Restore selected</button
            >
        {:else}<button
                type="button"
                class="media-outline-button"
                disabled={busy || conflict}
                onclick={() => onbatch('archive')}>Archive selected</button
            ><p class="media-bulk-note">Archiving hides files from new selections. Existing content keeps working.</p
            >{/if}
        <div class="media-bulk-delete"
            >{#if confirmDelete}<div class="media-discard media-delete-confirm" role="alert"
                    ><strong
                        >Delete {selected.length === 1 ? 'this file' : 'these ' + selected.length + ' files'} for good?</strong
                    ><p
                        >Check links pasted by hand or shared outside the CMS. They aren't tracked. This cannot be
                        undone.</p
                    ><div
                        ><button
                            type="button"
                            class="media-danger-button"
                            disabled={busy || conflict}
                            onclick={() => onbatch('delete')}>Delete permanently</button
                        ><button
                            type="button"
                            class="media-text-button"
                            disabled={busy}
                            onclick={() => {
                                confirmedSelection = '';
                            }}>Keep files</button
                        ></div
                    ></div
                >{:else}<button
                    type="button"
                    class="media-text-button media-danger-text"
                    disabled={busy || conflict || usedCount > 0}
                    onclick={() => {
                        confirmedSelection = selection;
                    }}>Delete selected…</button
                >{#if usedCount}<p class="media-bulk-note"
                        >{usedCount} of the selected files {usedCount === 1 ? 'is' : 'are'} still used. Only unused files
                        can be deleted. Filter by Usage: Unused to find them.</p
                    >{/if}{/if}</div
        >
        {#if galleryAvailable}<button
                type="button"
                class="button button-small"
                disabled={busy || !canCreateGallery}
                onclick={oncreategallery}>Create gallery</button
            >{#if !canCreateGallery}<p class="media-bulk-note">Select 1–20 active images to create a gallery.</p
                >{/if}{/if}
    {/if}
    {#if error}<div class="media-metadata-error" role="alert"
            ><p>{error}</p>{#if conflict}<button type="button" class="media-outline-button" onclick={onreload}
                    >Reload library</button
                >{/if}</div
        >{/if}
</aside>
