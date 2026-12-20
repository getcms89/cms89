<script>
    import { onMount, untrack } from 'svelte';
    import MediaLibrary from './MediaLibrary.svelte';
    import { galleryAdditions, reorderImages, imageDefaults, imageThumbnail } from './media-defaults.js';
    import { galleryDraft, sharedGalleryLimit, galleryUsageUrl, galleryUsageLabel } from './gallery-workspace.js';

    let {
        gallery = null,
        pending = false,
        media,
        config,
        onsave,
        onarchive = null,
        onrestore = null,
        onreload = null,
        oncancel,
        headingLevel = 2,
        ondirtychange = () => {},
    } = $props();
    const initial = untrack(() => galleryDraft(gallery || {}));
    const original = JSON.stringify(initial);
    const id = $props.id();
    let key = 0;
    let name = $state(initial.name);
    let images = $state(initial.images.map((image) => ({ ...image, key: String(key++) })));
    let layout = $state(initial.layout);
    let columns = $state(initial.columns);
    let lightbox = $state(initial.lightbox);
    let selectedKey = $state(initial.images.length ? '0' : null);
    let pickerOpen = $state(false);
    let saving = $state(false);
    const busy = $derived(saving || pending);
    let error = $state('');
    let conflict = $state(false);
    let dragged = $state(null);
    let discard = $state(null);
    let archivePrompt = $state(false);
    let heading = $state();
    const archived = $derived(gallery?.archived === true);
    const current = $derived({
        name,
        images: images.map(imageDefaults),
        layout,
        columns,
        lightbox,
    });
    const dirty = $derived(JSON.stringify(current) !== original);
    const selected = $derived(images.find((image) => image.key === selectedKey) || null);
    const selectedIndex = $derived(images.findIndex((image) => image.key === selectedKey));
    const excludedIds = $derived(images.map((image) => image.src.split('/').at(-1)));

    $effect(() => {
        ondirtychange(dirty);
    });
    onMount(() => {
        heading?.focus();
        const guard = (event) => {
            if (dirty) {
                event.preventDefault();
                event.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', guard);
        return () => window.removeEventListener('beforeunload', guard);
    });

    export function requestCancel(next = oncancel) {
        if (saving) return false;
        if (dirty) {
            discard = next;
            return false;
        }
        next?.();
        return true;
    }
    function addImages(items) {
        const added = galleryAdditions(images, items, () => key++);
        images = [...images, ...added];
        selectedKey = added[0]?.key ?? selectedKey;
        pickerOpen = false;
        error = '';
    }
    function move(from, to) {
        if (busy || archived) return;
        images = reorderImages(images, from, to);
    }
    function remove(image) {
        const index = images.findIndex((item) => item.key === image.key);
        images = images.filter((item) => item.key !== image.key);
        if (selectedKey === image.key) selectedKey = images[Math.min(index, images.length - 1)]?.key ?? null;
    }
    async function save(event) {
        event.preventDefault();
        if (busy || archived || conflict) return;
        if (!name.trim()) {
            error = 'Give this gallery a name.';
            return;
        }
        if (!images.length) {
            error = 'Add at least one image.';
            return;
        }
        discard = null;
        saving = true;
        error = '';
        try {
            await onsave({ ...current, name: name.trim(), ...(gallery?.id ? { version: gallery.version } : {}) });
        } catch (reason) {
            conflict = reason.status === 409;
            error = conflict
                ? 'This gallery changed elsewhere. Your edits are still here. Reload the latest version before saving again.'
                : reason.message || 'The gallery could not be saved. Your edits are still here.';
        } finally {
            saving = false;
        }
    }
    async function changeAvailability() {
        if (busy || dirty) return;
        discard = null;
        saving = true;
        error = '';
        try {
            await (archived ? onrestore?.(gallery) : onarchive?.(gallery));
            archivePrompt = false;
        } catch (reason) {
            conflict = reason.status === 409;
            error = reason.message || 'The gallery could not be updated.';
        } finally {
            saving = false;
        }
    }
    function download() {
        const url = URL.createObjectURL(new Blob([JSON.stringify(current, null, 2)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'gallery-draft.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
</script>

<section class="gallery-editor" aria-label={gallery?.id ? 'Edit gallery' : 'Create gallery'}>
    <header class="gallery-editor-heading">
        <div
            ><button type="button" class="gallery-back" disabled={saving} onclick={() => requestCancel()}
                >← Galleries</button
            ><svelte:element this={headingLevel === 1 ? 'h1' : 'h2'} tabindex="-1" bind:this={heading}
                >{gallery?.id ? 'Edit gallery' : 'Create a gallery'}</svelte:element
            ></div
        >
        {#if gallery?.id}<span class="badge">{archived ? 'Archived' : 'Shared gallery'}</span>{/if}
    </header>
    {#if archived}
        <div class="gallery-notice" role="status"
            ><span>This gallery is archived. Existing pages keep displaying it.</span>{#if onrestore}<button
                    class="button button-small button-secondary"
                    type="button"
                    disabled={busy}
                    onclick={changeAvailability}>{saving ? 'Restoring…' : 'Restore gallery'}</button
                >{/if}</div
        >
    {:else if gallery?.publishedUsageCount}
        <p class="gallery-notice"
            >Saving updates this gallery in {gallery.publishedUsageCount} live {gallery.publishedUsageCount === 1
                ? 'place'
                : 'places'}.</p
        >
    {:else}
        <p class="gallery-note"
            >Save a named gallery to reuse across pages and posts. Its images stay in your media library.</p
        >
    {/if}
    <form onsubmit={save} aria-busy={busy}>
        <fieldset disabled={busy || archived} class="gallery-fields">
            <div class="gallery-editor-basics">
                <label class="gallery-name" for={id + '-name'}
                    >Gallery name<input
                        id={id + '-name'}
                        maxlength="120"
                        required
                        bind:value={name}
                        placeholder="For example, A weekend in Paris"
                    /></label
                >
                <label for={id + '-layout'}
                    >Layout<select
                        id={id + '-layout'}
                        aria-label="Layout"
                        value={layout}
                        onchange={(event) => {
                            layout = event.currentTarget.value;
                        }}><option value="grid">Image grid</option><option value="slideshow">Slideshow</option></select
                    ></label
                >
                {#if layout === 'grid'}<label for={id + '-columns'}
                        >Columns<select
                            id={id + '-columns'}
                            aria-label="Columns"
                            value={columns}
                            onchange={(event) => {
                                columns = Number(event.currentTarget.value);
                            }}
                            ><option value={2}>2 columns</option><option value={3}>3 columns</option><option value={4}
                                >4 columns</option
                            ></select
                        ></label
                    >{/if}
                <label class="gallery-choice"><input type="checkbox" bind:checked={lightbox} /> Enlarge on click</label>
            </div>
            <div class="gallery-images-heading"
                ><div
                    ><h3>Images <span>{images.length} / {sharedGalleryLimit}</span></h3><p class="gallery-note"
                        >Drag a handle or use the arrows to arrange images. Select an image to edit its text.</p
                    ></div
                ><button
                    class="button button-secondary button-small"
                    type="button"
                    disabled={images.length >= sharedGalleryLimit}
                    onclick={() => {
                        pickerOpen = true;
                    }}>Add images</button
                ></div
            >
            {#if images.length}
                <div class="gallery-edit-content">
                    <ol class="gallery-image-order" aria-label="Gallery image order">
                        {#each images as image, index (image.key)}
                            <li
                                class:is-dragging={dragged === index}
                                class:is-selected={selectedKey === image.key}
                                ondragover={(event) => {
                                    if (!archived && !busy) event.preventDefault();
                                }}
                                ondrop={(event) => {
                                    event.preventDefault();
                                    if (dragged !== null) move(dragged, index);
                                    dragged = null;
                                }}
                            >
                                <button
                                    type="button"
                                    class="gallery-image-select"
                                    aria-label={'Edit text for image ' + (index + 1)}
                                    aria-pressed={selectedKey === image.key}
                                    onclick={() => {
                                        selectedKey = image.key;
                                    }}
                                    ><img
                                        src={imageThumbnail(image, config)}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                    /><span class="gallery-image-number">{index + 1}</span>{#if image.caption}<span
                                            class="gallery-image-has-text"
                                            title="Has a caption"
                                            aria-label="Has a caption">≡</span
                                        >{/if}</button
                                >
                                <div class="gallery-image-actions">
                                    <button
                                        type="button"
                                        class="gallery-drag"
                                        draggable={!busy && !archived}
                                        aria-label={'Drag image ' + (index + 1) + ' to reorder'}
                                        ondragstart={(event) => {
                                            dragged = index;
                                            event.dataTransfer?.setData('text/plain', String(index));
                                        }}
                                        ondragend={() => {
                                            dragged = null;
                                        }}>⠿</button
                                    >
                                    <button
                                        type="button"
                                        aria-label={'Move image ' + (index + 1) + ' earlier'}
                                        disabled={index === 0}
                                        onclick={() => move(index, index - 1)}>←</button
                                    >
                                    <button
                                        type="button"
                                        aria-label={'Move image ' + (index + 1) + ' later'}
                                        disabled={index === images.length - 1}
                                        onclick={() => move(index, index + 1)}>→</button
                                    >
                                    <button
                                        type="button"
                                        class="danger-text"
                                        aria-label={'Remove image ' + (index + 1)}
                                        onclick={() => remove(image)}>×</button
                                    >
                                </div>
                            </li>
                        {/each}
                    </ol>
                    {#if selected}
                        <aside class="gallery-image-inspector" aria-label="Selected image text">
                            <h3>Image {selectedIndex + 1}</h3>
                            <label for={id + '-alt'}
                                >Alternative text<input
                                    id={id + '-alt'}
                                    maxlength="500"
                                    bind:value={selected.alt}
                                    placeholder="Describe what matters in the image"
                                /></label
                            >
                            <p class="gallery-note">Leave empty for a decorative image.</p>
                            <label for={id + '-caption'}
                                >Caption<textarea
                                    id={id + '-caption'}
                                    rows="3"
                                    maxlength="1000"
                                    bind:value={selected.caption}
                                    placeholder="Optional context below this image"></textarea></label
                            >
                            <p class="gallery-note">This text is shared wherever the gallery is used.</p>
                        </aside>
                    {/if}
                </div>
                <details class="gallery-layout-preview"
                    ><summary>Preview layout</summary><div
                        class="gallery-preview-images"
                        data-layout={layout}
                        style:--gallery-preview-columns={columns}
                        >{#each layout === 'slideshow' ? images.slice(0, 1) : images as image}<figure
                                ><img
                                    src={imageThumbnail(image, config)}
                                    alt={image.alt}
                                    loading="lazy"
                                    decoding="async"
                                />{#if image.caption}<figcaption>{image.caption}</figcaption>{/if}</figure
                            >{/each}</div
                    >{#if layout === 'slideshow'}<p class="gallery-note"
                            >Slide 1 of {images.length} · Readers advance manually.</p
                        >{/if}<p class="gallery-note">Your theme styles the gallery on the website.</p></details
                >
            {:else}
                <div class="galleries-empty"
                    ><span aria-hidden="true">▧</span><h3>Start with your images</h3><p
                        >Choose reusable images from the library or upload new ones.</p
                    ><button
                        class="button button-secondary"
                        type="button"
                        onclick={() => {
                            pickerOpen = true;
                        }}>Choose images</button
                    ></div
                >
            {/if}
        </fieldset>
        {#if error}<div class="gallery-error" role="alert"
                ><p>{error}</p>{#if conflict}<div
                        ><button class="button button-secondary button-small" type="button" onclick={download}
                            >Download draft</button
                        >{#if onreload}<button
                                class="button button-secondary button-small"
                                type="button"
                                disabled={busy}
                                onclick={() => requestCancel(onreload)}>Reload latest</button
                            >{/if}</div
                    >{/if}</div
            >{/if}
        {#if discard}<div class="gallery-discard" role="alert"
                ><strong>Discard unsaved changes?</strong><p>Your saved gallery will stay as it is.</p><div
                    ><button
                        class="button button-secondary button-small"
                        type="button"
                        onclick={() => {
                            discard = null;
                        }}>Keep editing</button
                    ><button
                        class="button button-small"
                        type="button"
                        onclick={() => {
                            if (saving || !discard) return;
                            const next = discard;
                            discard = null;
                            next?.();
                        }}>Discard changes</button
                    ></div
                ></div
            >{/if}
        {#if archivePrompt}<div class="gallery-discard" role="alert"
                ><strong>Archive this gallery?</strong><p
                    >It will be hidden from the gallery picker. Existing pages and images stay in place.</p
                ><div
                    ><button
                        class="button button-secondary button-small"
                        type="button"
                        onclick={() => {
                            archivePrompt = false;
                        }}>Keep gallery</button
                    ><button class="button button-small" type="button" disabled={saving} onclick={changeAvailability}
                        >Archive gallery</button
                    ></div
                ></div
            >{/if}
        <footer class="gallery-editor-footer">
            {#if gallery?.id && !archived && onarchive}<button
                    class="gallery-text-button"
                    type="button"
                    disabled={busy || dirty}
                    title={dirty ? 'Save or discard changes before archiving' : undefined}
                    onclick={() => {
                        archivePrompt = true;
                    }}>Archive</button
                >{/if}
            <span>{dirty ? 'Unsaved changes' : gallery?.id ? 'Saved gallery' : ''}</span>
            <button class="button button-secondary" type="button" disabled={saving} onclick={() => requestCancel()}
                >Back to galleries</button
            >
            {#if !archived}<button
                    class="button"
                    type="submit"
                    disabled={busy || conflict || !name.trim() || !images.length || (!!gallery?.id && !dirty)}
                    >{saving ? 'Saving…' : gallery?.id ? 'Save gallery' : 'Create gallery'}</button
                >{/if}
        </footer>
    </form>
    {#if gallery?.usages?.length}
        <details class="gallery-usages"
            ><summary
                >Used in {gallery.usageCount ?? gallery.usages.length}
                {gallery.usages.length === 1 ? 'place' : 'places'}</summary
            ><ul
                >{#each gallery.usages as usage}<li
                        >{#if galleryUsageUrl(usage, config)}<a
                                href={galleryUsageUrl(usage, config)}
                                target="_blank"
                                rel="noopener noreferrer">{usage.title} ↗</a
                            >{:else}<strong>{usage.title}</strong>{/if}<small>{galleryUsageLabel(usage)}</small></li
                    >{/each}</ul
            ></details
        >
    {/if}
</section>
{#if pickerOpen}<MediaLibrary
        {media}
        {config}
        kind="image"
        onSelectImages={addImages}
        maxSelection={sharedGalleryLimit - images.length}
        {excludedIds}
        selectionLabel="Add to gallery"
        onclose={() => {
            pickerOpen = false;
        }}
    />{/if}
