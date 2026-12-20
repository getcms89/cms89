<script>
    let {
        standalone,
        media,
        instanceId,
        activeFolder,
        busy,
        folderBusy,
        folderError,
        loadFolders,
        folderAction,
        deleteCollection,
        newFolderName = $bindable(),
        renameFolderName = $bindable(),
    } = $props();
    const collectionFileCount = $derived((activeFolder?.count ?? 0) + (activeFolder?.archivedCount ?? 0));
</script>

<details class="media-collection-tools">
    <summary>New collection</summary>
    <div class="media-folder-create">
        <label for={instanceId + '-media-new-folder'}>Collection name</label>
        <input
            id={instanceId + '-media-new-folder'}
            type="text"
            maxlength="80"
            placeholder="For example, Brand assets"
            bind:value={newFolderName}
            disabled={busy}
            onkeydown={(event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    folderAction();
                }
            }}
        />
        <button
            type="button"
            class="media-outline-button"
            disabled={busy || !newFolderName.trim()}
            onclick={() => folderAction()}>{folderBusy ? 'Saving…' : 'Create collection'}</button
        >
    </div>
</details>
{#if activeFolder}
    <details class="media-collection-tools"
        ><summary>Rename collection</summary>
        <div class="media-folder-create">
            <label for={instanceId + '-media-rename-folder'}>Collection name</label>
            <input
                id={instanceId + '-media-rename-folder'}
                type="text"
                maxlength="80"
                bind:value={renameFolderName}
                disabled={busy}
                onkeydown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        folderAction(true);
                    }
                }}
            />
            <button
                type="button"
                class="media-outline-button"
                disabled={busy || !renameFolderName.trim() || renameFolderName.trim() === activeFolder.name}
                onclick={() => folderAction(true)}>Save name</button
            >
        </div>
    </details>
    {#if standalone && typeof media.deleteFolder === 'function'}
        <details class="media-collection-tools media-collection-delete"
            ><summary>Delete collection</summary>
            <div class="media-folder-create">
                <p
                    >Deletes “{activeFolder.name}”. {collectionFileCount === 1
                        ? 'Its file stays in the library and keeps working.'
                        : 'Its files stay in the library and keep working.'}</p
                >
                <button type="button" class="media-danger-button" disabled={busy} onclick={deleteCollection}
                    >{folderBusy ? 'Deleting…' : 'Delete'}</button
                >
            </div>
        </details>
    {/if}
{/if}
{#if folderError}<p class="media-inline-error" role="alert">{folderError}</p><button
        type="button"
        class="media-text-button"
        onclick={loadFolders}>Reload collections</button
    >{/if}
