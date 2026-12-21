<script>
    import { tick, untrack } from 'svelte';
    import { mediaKind } from './media-picker.js';
    let {
        item,
        media,
        onupdated,
        onreload,
        ondeleted = null,
        ondirtychange = () => {},
        moving = false,
        onbusychange = () => {},
    } = $props();
    const initial = untrack(() => ({ name: item.name || '', alt: item.alt || '', caption: item.caption || '' }));
    const id = $props.id();
    let name = $state(initial.name),
        alt = $state(initial.alt),
        caption = $state(initial.caption);
    let reloading = $state(false);
    const busy = $derived(saving || moving);
    let saving = $state(false),
        error = $state(''),
        conflict = $state(false),
        discard = $state(null),
        confirmDelete = $state(false),
        copyNotice = $state('');
    let copyField = $state(),
        keepButton = $state(),
        cancelDeleteButton = $state(),
        deleteButton = $state(),
        nameField = $state();
    const kind = $derived(mediaKind(item));
    const dirty = $derived(name !== initial.name || alt !== initial.alt || caption !== initial.caption);
    const published = $derived((item.usages || []).some((use) => use.published));
    const usedPlaces = $derived(new Set((item.usages || []).map((use) => use.type + ':' + use.id)).size);
    const link = $derived(new URL(item.src, window.location.href).href);
    $effect(() => {
        ondirtychange(dirty);
    });
    $effect(() => {
        if (!saving) return;
        onbusychange(true);
        return () => onbusychange(false);
    });
    $effect(() => {
        if (!dirty) return;
        const beforeUnload = (event) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', beforeUnload);
        return () => window.removeEventListener('beforeunload', beforeUnload);
    });
    export function requestLeave(next) {
        if (busy) return false;
        if (dirty) {
            discard = next;
            tick().then(() => keepButton?.focus());
            return false;
        }
        next?.();
        return true;
    }
    async function reload() {
        reloading = true;
        try {
            await onreload();
        } finally {
            reloading = false;
        }
    }
    async function save() {
        if (busy || conflict || item.archived || !dirty) return;
        discard = null;
        saving = true;
        error = '';
        try {
            const result = await media.updateItem(item.id, { version: item.version, name: name.trim(), alt, caption });
            onupdated(result);
        } catch (reason) {
            conflict = reason.status === 409;
            error = conflict
                ? 'This item changed elsewhere. Your edits are still here. Reload the latest details before saving again.'
                : reason.message || 'The details could not be saved.';
        } finally {
            saving = false;
        }
    }
    async function availability() {
        if (busy || dirty) return;
        discard = null;
        saving = true;
        error = '';
        try {
            onupdated(
                await (item.archived
                    ? media.restoreItem(item.id, item.version)
                    : media.archiveItem(item.id, item.version)),
            );
        } catch (reason) {
            conflict = reason.status === 409;
            error = reason.message || 'The item could not be updated.';
        } finally {
            saving = false;
        }
    }
    function askDelete() {
        if (busy || dirty || usedPlaces) return;
        confirmDelete = true;
        tick().then(() => cancelDeleteButton?.focus());
    }
    function cancelDelete() {
        confirmDelete = false;
        tick().then(() => deleteButton?.focus());
    }
    async function remove() {
        if (busy || dirty || usedPlaces) return;
        discard = null;
        saving = true;
        error = '';
        try {
            await media.deleteItem(item.id, item.version);
            ondeleted?.(item);
        } catch (reason) {
            confirmDelete = false;
            conflict = reason.status === 409;
            error = reason.message || 'The item could not be deleted.';
        } finally {
            saving = false;
        }
    }
    async function copy() {
        try {
            await navigator.clipboard.writeText(link);
            copyNotice =
                kind !== 'video' && !published ? 'File URL copied. Editors must sign in to open it.' : 'URL copied.';
        } catch {
            copyNotice = 'Copy the selected URL.';
            copyField?.focus();
            copyField?.select();
        }
    }
</script>

<section class="media-asset-details" aria-label="Library details">
    <div class="media-url-field">
        <label for={id + '-url'}>{kind === 'video' ? 'Video URL' : 'File URL'}</label>
        <div
            ><input
                id={id + '-url'}
                class="media-copy-link"
                bind:this={copyField}
                value={link}
                readonly
                onclick={(event) => event.currentTarget.select()}
            /><button type="button" class="media-outline-button" onclick={copy}>Copy URL</button></div
        >
    </div>
    {#if copyNotice}<p class="media-copy-status" role="status">{copyNotice}</p>{/if}
    <div class="media-original-actions"
        >{#if kind !== 'document'}<a href={item.src} target="_blank" rel="noopener noreferrer"
                >{kind === 'video' ? 'Open video ↗' : 'Open original ↗'}</a
            >{/if}{#if kind !== 'video'}<a href={item.src} download={item.filename || item.name}>Download original</a
            >{/if}</div
    >
    {#if kind !== 'video'}<p class="media-access-note"
            ><strong>{published ? 'Live file' : 'Not published'}</strong> · {published
                ? 'Visitors can open this file.'
                : 'Visible to editors until used in published content.'}</p
        >{/if}
    {#if item.archived}<p class="media-access-note">Archived. Existing placements keep working.</p>{/if}
    <fieldset class="media-metadata-fields" disabled={busy || reloading || item.archived}>
        <legend>Library details</legend>
        <label for={id + '-name'}
            >Library name<input id={id + '-name'} maxlength="200" bind:this={nameField} bind:value={name} /></label
        >
        {#if kind === 'image'}<label for={id + '-alt'}
                >Default alternative text<input
                    id={id + '-alt'}
                    maxlength="500"
                    bind:value={alt}
                    placeholder="Describe the image, or leave empty for decoration"
                /></label
            >{/if}
        {#if kind !== 'document'}<label for={id + '-caption'}
                >Default caption<textarea
                    id={id + '-caption'}
                    maxlength="1000"
                    rows="3"
                    bind:value={caption}
                    placeholder="Optional context for new insertions"></textarea></label
            >{/if}
        <p class="media-defaults-note"
            >Defaults fill new insertions. Existing pages and galleries keep their own text.</p
        >
        <button type="button" class="button button-small" disabled={!dirty || !name.trim() || conflict} onclick={save}
            >{saving ? 'Saving…' : 'Save library details'}</button
        >
    </fieldset>
    <dl class="media-file-details">
        {#if item.filename}<div><dt>Original file</dt><dd>{item.filename}</dd></div>{/if}
        {#if item.createdAt}<div
                ><dt>Added</dt><dd
                    ><time datetime={item.createdAt}
                        >{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                            new Date(item.createdAt),
                        )}</time
                    ></dd
                ></div
            >{/if}
    </dl>
    <div class="media-asset-archive"
        ><button type="button" class="media-text-button" disabled={busy || dirty || conflict} onclick={availability}
            >{saving ? 'Saving…' : item.archived ? 'Restore media' : 'Archive media'}</button
        ><p
            >{item.archived
                ? 'Restore to choose this item in new content.'
                : 'Hide from new selections. Existing content keeps working.'}</p
        ></div
    >
    {#if ondeleted}<div class="media-asset-delete"
            >{#if confirmDelete}<div class="media-discard media-delete-confirm" role="alert"
                    ><strong>Delete “{item.name}” for good?</strong><p
                        >Check links pasted by hand or shared outside the CMS. They aren't tracked. This cannot be
                        undone.</p
                    ><div
                        ><button type="button" class="media-danger-button" disabled={busy} onclick={remove}
                            >{saving ? 'Deleting…' : 'Delete permanently'}</button
                        ><button
                            type="button"
                            class="media-text-button"
                            disabled={busy}
                            bind:this={cancelDeleteButton}
                            onclick={cancelDelete}>Keep file</button
                        ></div
                    ></div
                >{:else}<button
                    type="button"
                    class="media-text-button media-danger-text"
                    bind:this={deleteButton}
                    disabled={busy || dirty || conflict || usedPlaces > 0}
                    onclick={askDelete}>Delete permanently</button
                ><p
                    >{item.usages?.[0]?.type === 'revision'
                        ? 'Kept for revision history. Archive this file to hide it from new selections.'
                        : usedPlaces
                          ? 'Used in ' +
                            usedPlaces +
                            (usedPlaces === 1 ? ' place' : ' places') +
                            '. Remove it from there first, or archive it instead.'
                          : 'Not used anywhere. Removes the file for good.'}</p
                >{/if}</div
        >{/if}
    {#if error}<div class="media-metadata-error" role="alert"
            ><p>{error}</p>{#if conflict}<button
                    type="button"
                    class="media-outline-button"
                    disabled={moving || reloading}
                    onclick={() => requestLeave(reload)}>{reloading ? 'Reloading…' : 'Reload latest details'}</button
                >{/if}</div
        >{/if}
    {#if discard}<div class="media-discard" role="alert"
            ><strong>Discard unsaved library details?</strong><p>Your changes have not been saved.</p><div
                ><button
                    type="button"
                    class="media-outline-button"
                    onclick={() => {
                        if (busy || !discard) return;
                        const next = discard;
                        discard = null;
                        next?.();
                    }}>Discard changes</button
                ><button
                    type="button"
                    class="media-text-button"
                    bind:this={keepButton}
                    onclick={() => {
                        discard = null;
                        tick().then(() => nameField?.focus());
                    }}>Keep editing</button
                ></div
            ></div
        >{/if}
</section>
