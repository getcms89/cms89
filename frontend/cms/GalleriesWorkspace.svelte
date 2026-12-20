<script>
    import { onMount, tick, untrack } from 'svelte';
    import { galleryDraft } from './gallery-workspace.js';
    import GalleryEditor from './GalleryEditor.svelte';
    import { imageThumbnail } from './media-defaults.js';
    import { LatestMediaRequest, mergeMediaPage } from './media-picker.js';
    import './galleries.css';
    let {
        media,
        config,
        initialGalleryId = null,
        initialGalleryDraft = null,
        initialSearch = '',
        initialStatus = 'active',
        selecting = false,
        onselect = null,
        onclose = () => {},
        oneditingchange = () => {},
        onchanged = () => {},
        onlocationchange = null,
    } = $props();
    const seedDraft = untrack(() => (initialGalleryDraft ? galleryDraft(initialGalleryDraft) : null));
    const request = new LatestMediaRequest();
    const detailRequest = new LatestMediaRequest();
    let items = $state.raw([]);
    let total = $state(0);
    let offset = $state(0);
    let search = $state(untrack(() => initialSearch));
    let status = $state(untrack(() => initialStatus));
    let linkedGallery = $state(untrack(() => initialGalleryId));
    let failedGallery = $state(null);
    let loading = $state(false);
    let activeDetail = $state.raw(null);
    const opening = $derived(activeDetail !== null);
    let error = $state('');
    let editing = $state.raw(null);
    let creating = $state(!!seedDraft);
    let draft = $state.raw(seedDraft);
    let editorDirty = $state(false);
    let editor = $state();
    let selected = $state.raw(null);
    let notice = $state('');
    let heading = $state();
    let searchTimer;
    let destroyed = false;
    const inEditor = $derived(creating || !!editing);
    const existingPlacement = $derived(selecting && !!initialGalleryId && editing?.id === initialGalleryId);
    $effect(() => {
        oneditingchange(inEditor);
    });
    $effect(() => {
        onlocationchange?.({ gallery: editing?.id ?? linkedGallery, search, status });
    });

    export function requestClose(after = onclose) {
        if (opening) {
            detailRequest.cancel();
            activeDetail = null;
        }
        if (inEditor && editor) editor.requestCancel(after);
        else after?.();
    }
    async function load(reset = true) {
        clearTimeout(searchTimer);
        loading = true;
        error = '';
        failedGallery = null;
        if (!inEditor) linkedGallery = null;
        const next = reset ? 0 : offset;
        if (reset) {
            items = [];
            total = 0;
            offset = 0;
            selected = null;
        }
        try {
            const result = await request.run((signal) =>
                media.galleries({ search: search.trim(), status, offset: next, limit: 24 }, { signal }),
            );
            if (result.stale || destroyed) return;
            const page = result.value;
            items = reset ? page.items : mergeMediaPage(items, page.items);
            total = page.total;
            offset = page.offset + page.items.length;
            loading = false;
        } catch (reason) {
            if (!destroyed) {
                error = reason.message || 'Galleries could not be loaded.';
                loading = false;
            }
        }
    }
    function readGallery(id) {
        activeDetail = detailRequest.run((signal) => media.gallery(id, { signal }));
        return activeDetail;
    }
    async function open(item, forceEdit = false) {
        if (opening) return;
        if (selecting && !forceEdit) {
            selected = item;
            return;
        }
        const pending = readGallery(item.id);
        error = '';
        notice = '';
        failedGallery = null;
        try {
            const result = await pending;
            if (result.stale || destroyed) return;
            editing = result.value;
            creating = false;
            linkedGallery = result.value.id;
            await tick();
            heading?.focus();
        } catch (reason) {
            if (!destroyed) {
                failedGallery = item.id;
                error =
                    reason.status === 404
                        ? 'This gallery is no longer in the library.'
                        : 'This gallery could not be opened.';
            }
        } finally {
            if (activeDetail === pending) activeDetail = null;
        }
    }
    async function back() {
        detailRequest.cancel();
        activeDetail = null;
        editing = null;
        creating = false;
        draft = null;
        notice = '';
        linkedGallery = null;
        await load(true);
        await tick();
        heading?.focus();
    }
    async function save(data) {
        const current = editing;
        const result = editing?.id ? await media.updateGallery(editing.id, data) : await media.createGallery(data);
        if (destroyed || !inEditor || editing !== current) return;
        editing = result;
        creating = false;
        selected = result;
        notice = 'Gallery saved.';
        onchanged(result);
        return result;
    }
    async function availability(item, restore = false) {
        const result = restore
            ? await media.restoreGallery(item.id, item.version)
            : await media.archiveGallery(item.id, item.version);
        if (destroyed || editing !== item) return;
        editing = result;
        notice = restore ? 'Gallery restored.' : 'Gallery archived. Existing pages keep displaying it.';
        return result;
    }
    async function reload() {
        if (!editing?.id || opening) return;
        const current = editing;
        const pending = readGallery(current.id);
        error = '';
        try {
            const result = await pending;
            if (result.stale || destroyed || editing !== current) return;
            editing = result.value;
            notice = 'Latest gallery loaded.';
        } catch (reason) {
            if (!destroyed && editing === current)
                error = reason.message || 'The latest gallery could not be loaded. Your edits are still here.';
        } finally {
            if (activeDetail === pending) activeDetail = null;
        }
    }
    async function useSaved(linked) {
        if (!editing || editorDirty || opening) return;
        selected = editing;
        await useSelected(linked);
    }
    function searchChanged(event) {
        search = event.currentTarget.value;
        request.cancel();
        loading = true;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => load(true), 250);
    }
    async function useSelected(linked = true) {
        if (!selected || opening) return;
        const current = selected;
        const pending = readGallery(current.id);
        error = '';
        try {
            const result = await pending;
            if (result.stale || destroyed || current !== selected || (inEditor && editorDirty)) return;
            if (linked && result.value.archived) {
                selected = null;
                await load(true);
                error = 'This gallery was archived. Choose another gallery.';
                return;
            }
            await onselect?.(result.value, { linked });
        } catch (reason) {
            if (!destroyed) error = reason.message || 'This gallery could not be selected.';
        } finally {
            if (activeDetail === pending) activeDetail = null;
        }
    }
    function newGallery() {
        creating = true;
        editing = null;
        draft = null;
        notice = '';
        error = '';
        linkedGallery = null;
    }
    onMount(() => {
        if (initialGalleryId) open({ id: initialGalleryId }, true);
        else if (!seedDraft) load(true);
        return () => {
            destroyed = true;
            clearTimeout(searchTimer);
            request.cancel();
            detailRequest.cancel();
        };
    });
</script>

<div class="galleries-workspace" class:is-selecting={selecting} aria-busy={loading || opening}>
    {#if inEditor}
        {#if notice}<p class="gallery-notice" role="status">{notice}</p>{/if}
        {#if error}<div class="gallery-error" role="alert">{error}</div>{/if}
        {#key editing ? editing.id + ':' + editing.version : 'new'}
            <GalleryEditor
                bind:this={editor}
                gallery={editing || draft}
                pending={opening}
                {media}
                {config}
                headingLevel={selecting ? 2 : 1}
                onsave={save}
                onarchive={selecting ? null : (item) => availability(item)}
                onrestore={(item) => availability(item, true)}
                onreload={reload}
                oncancel={back}
                ondirtychange={(value) => {
                    editorDirty = value;
                }}
            />
        {/key}
        {#if selecting && editing}<div class="gallery-use-created"
                >{#if existingPlacement}<button
                        type="button"
                        class="button"
                        disabled={opening}
                        onclick={() => requestClose(onclose)}>Done</button
                    >{:else if !editing.archived}<button
                        type="button"
                        class="button"
                        disabled={editorDirty || opening}
                        onclick={() => useSaved(true)}>Use this gallery</button
                    >{/if}<button
                    type="button"
                    class="gallery-text-button"
                    disabled={editorDirty || opening}
                    onclick={() => useSaved(false)}>Insert an independent copy</button
                ><p class="gallery-note"
                    >{editorDirty
                        ? existingPlacement
                            ? 'Save your gallery changes, or discard them when you finish.'
                            : 'Save gallery changes before inserting.'
                        : existingPlacement
                          ? 'This page stays linked. Saved gallery changes appear everywhere it is used.'
                          : editing.archived
                            ? 'An independent copy can be edited on this page without restoring the shared gallery.'
                            : 'Use a linked gallery, or a copy you can edit only on this page.'}</p
                ></div
            >{/if}
    {:else}
        <header class="galleries-heading"
            ><div
                ><svelte:element this={selecting ? 'h2' : 'h1'} tabindex="-1" bind:this={heading}
                    >{selecting ? 'Choose a gallery' : 'Galleries'}</svelte:element
                ><p class="gallery-note"
                    >{selecting
                        ? 'Reuse a saved gallery. Later gallery updates appear wherever it is linked.'
                        : 'Named image galleries to reuse across your site. Collections organize files; galleries are ready to display.'}</p
                ></div
            ><button type="button" class="button button-small" disabled={opening} onclick={newGallery}
                >Create gallery</button
            ></header
        >
        <div class="galleries-toolbar">
            {#if !selecting}<div class="galleries-status" role="group" aria-label="Gallery status"
                    >{#each [['active', 'Active'], ['archived', 'Archived']] as [value, label]}<button
                            type="button"
                            aria-pressed={status === value}
                            disabled={opening}
                            onclick={() => {
                                status = value;
                                load(true);
                            }}>{label}</button
                        >{/each}</div
                >{/if}
            <label class="galleries-search"
                ><span class="sr-only">Search galleries</span><input
                    type="search"
                    placeholder="Search galleries"
                    value={search}
                    oninput={searchChanged}
                    onkeydown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            load(true);
                        }
                    }}
                /></label
            >
        </div>
        {#if error}<div class="gallery-error" role="alert"
                ><p>{error}</p>{#if failedGallery}<button
                        type="button"
                        class="button button-secondary button-small"
                        onclick={() => open({ id: failedGallery }, true)}>Retry opening gallery</button
                    >
                    <button type="button" class="button button-secondary button-small" onclick={back}
                        >Browse galleries</button
                    >{:else}<button
                        type="button"
                        class="button button-secondary button-small"
                        onclick={() => load(true)}>Retry loading galleries</button
                    >{/if}</div
            >{/if}
        {#if opening && !items.length}<p class="gallery-loading" role="status">Opening gallery…</p>{/if}
        {#if loading && !items.length}<p class="gallery-loading" role="status">Loading galleries…</p>{/if}
        {#if !loading && !opening && !error && !items.length}<div class="galleries-empty"
                ><span aria-hidden="true">▧</span><h3
                    >{search
                        ? 'No matching galleries'
                        : status === 'archived'
                          ? 'No archived galleries'
                          : 'Your first gallery starts here'}</h3
                ><p
                    >{search
                        ? 'Try a different name.'
                        : status === 'archived'
                          ? 'Archived galleries keep working on existing pages.'
                          : 'Choose images, arrange them once, then reuse the gallery on any page or post.'}</p
                >{#if !search && status === 'active'}<button type="button" class="button" onclick={newGallery}
                        >Create your first gallery</button
                    >{/if}</div
            >{/if}
        <div class="galleries-browser">
            <ul class="galleries-grid" aria-label="Saved galleries">
                {#each items as item (item.id)}
                    <li
                        ><button
                            type="button"
                            class="galleries-card"
                            class:is-selected={selected?.id === item.id}
                            aria-label={(selecting ? 'Choose ' : 'Edit ') + item.name}
                            aria-pressed={selecting ? selected?.id === item.id : undefined}
                            disabled={opening}
                            onclick={() => open(item)}
                        >
                            <span class="gallery-contact-sheet" data-count={Math.min(4, (item.images || []).length)}
                                >{#each (item.images || []).slice(0, 4) as image}<img
                                        src={imageThumbnail(image, config)}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                    />{/each}{#if !(item.images || []).length}<span
                                        class="gallery-cover-empty"
                                        aria-hidden="true">▧</span
                                    >{/if}</span
                            >
                            <span class="galleries-card-copy"
                                ><strong>{item.name}</strong><span
                                    >{item.imageCount ?? item.images?.length ?? 0}
                                    {(item.imageCount ?? item.images?.length ?? 0) === 1 ? 'image' : 'images'} · {item.layout ===
                                    'slideshow'
                                        ? 'Slideshow'
                                        : 'Grid'}</span
                                ><small
                                    >{item.usageCount
                                        ? 'Used in ' +
                                          item.usageCount +
                                          ' ' +
                                          (item.usageCount === 1 ? 'place' : 'places')
                                        : 'Not placed yet'}{item.archived ? ' · Archived' : ''}</small
                                ></span
                            >
                        </button></li
                    >
                {/each}
            </ul>
            {#if selecting && selected}
                <aside class="gallery-selection"
                    ><h3>{selected.name}</h3><p
                        >{selected.imageCount ?? selected.images?.length ?? 0} images · {selected.layout === 'slideshow'
                            ? 'Slideshow'
                            : 'Image grid'}</p
                    ><p class="gallery-note"
                        >This gallery stays linked. Changes saved in Media appear in every linked placement.</p
                    ><button type="button" class="button" disabled={opening} onclick={() => useSelected(true)}
                        >{opening ? 'Opening…' : 'Use gallery'}</button
                    ><button
                        type="button"
                        class="gallery-text-button"
                        disabled={opening}
                        onclick={() => useSelected(false)}>Insert an independent copy</button
                    ></aside
                >
            {/if}
        </div>
        {#if items.length}<footer class="galleries-pagination"
                ><span>{items.length} of {total} galleries</span>{#if offset < total}<button
                        type="button"
                        class="button button-secondary button-small"
                        disabled={loading || opening}
                        onclick={() => load(false)}>{loading ? 'Loading…' : 'Load more galleries'}</button
                    >{/if}</footer
            >{/if}
    {/if}
</div>
