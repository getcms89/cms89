<script>
    import { onMount, untrack } from 'svelte';
    import MediaLibrary from './MediaLibrary.svelte';
    import { galleryAdditions, reorderImages, imageDefaults } from './media-defaults.js';
    import {
        insertGallery,
        updateGallery,
        updateGalleryAt,
        normalizeGallery,
        galleryLimit,
    } from '../editor/core/gallery.js';
    import { withinDocumentLimits } from './document-limits.js';
    let {
        editor,
        media,
        config,
        index = null,
        position = null,
        range = null,
        onclose,
        validateDocument = withinDocumentLimits,
        initialDraft = null,
        onSaveToLibrary = null,
    } = $props();
    const id = $props.id();
    let nextKey = 0;
    const targetNode = untrack(() =>
        position !== null
            ? editor.state.doc.nodeAt(position)
            : index !== null
              ? editor.state.doc.maybeChild(index)
              : null,
    );
    const editing = untrack(() => position !== null || index !== null);
    const original = targetNode?.type.name === 'gallery' ? targetNode.attrs : {};
    const initial = untrack(() => initialDraft || original);
    let images = $state((initial.images || []).map((image) => ({ ...image, key: String(nextKey++) })));
    let layout = $state(initial.layout || 'grid');
    let columns = $state(initial.columns || 3);
    let lightbox = $state(initial.lightbox ?? true);
    let pickerOpen = $state(false);
    let dialog;
    let error = $state('');
    let dragged = $state(null);
    const excludedIds = $derived(images.map((image) => image.src.split('/').at(-1)));
    function addImages(items) {
        const added = galleryAdditions(images, items, () => nextKey++);
        images = [...images, ...added];
        pickerOpen = false;
        error = '';
    }
    function move(from, to) {
        images = reorderImages(images, from, to);
    }
    async function apply(event) {
        event.preventDefault();
        const attrs = {
            images: images.map(imageDefaults),
            layout,
            columns,
            lightbox,
        };
        if (
            editing &&
            (position !== null ? editor.state.doc.nodeAt(position) : editor.state.doc.maybeChild(index)) !== targetNode
        ) {
            error = 'This gallery changed. Close these settings and reopen them.';
            return;
        }
        if (editing && JSON.stringify(normalizeGallery(original)) === JSON.stringify(attrs)) {
            onclose();
            return;
        }
        const command = !editing
            ? insertGallery(attrs, range, validateDocument)
            : position !== null
              ? updateGalleryAt(position, attrs, validateDocument)
              : updateGallery(index, attrs, validateDocument);
        if (!editor.chain().focus().command(command).run()) {
            error =
                'The gallery could not be saved. Check the image count and keep the document within its size limit.';
            return;
        }
        onclose();
    }
    onMount(() => {
        dialog.showModal();
        if (!images.length) pickerOpen = true;
    });
</script>

<dialog
    class="gallery-editor-dialog"
    bind:this={dialog}
    aria-label="Gallery settings"
    oncancel={(event) => {
        event.preventDefault();
        onclose();
    }}
>
    <form onsubmit={apply}>
        <header
            ><div
                ><p class="eyebrow">Independent gallery</p><h2>{!editing ? 'Create a gallery' : 'Gallery settings'}</h2
                ><p>Arrange these images here, or save a named gallery to reuse.</p></div
            ><button class="icon-button" type="button" aria-label="Close gallery settings" onclick={onclose}>×</button
            ></header
        >
        <div class="gallery-editor-options">
            <label
                >Layout<select
                    value={layout}
                    onchange={(event) => {
                        layout = event.currentTarget.value;
                    }}><option value="grid">Image grid</option><option value="slideshow">Slideshow</option></select
                ></label
            >
            {#if layout === 'grid'}<label
                    >Columns<select
                        value={columns}
                        onchange={(event) => {
                            columns = Number(event.currentTarget.value);
                        }}
                        ><option value={2}>2 columns</option><option value={3}>3 columns</option><option value={4}
                            >4 columns</option
                        ></select
                    ></label
                >{/if}
            <label class="gallery-lightbox-option"
                ><input type="checkbox" bind:checked={lightbox} /> Open images in a lightbox</label
            >
        </div>
        <div class="gallery-image-heading"
            ><h3>Images <span>{images.length} / {galleryLimit}</span></h3><button
                class="button button-secondary button-small"
                type="button"
                disabled={images.length >= galleryLimit}
                onclick={() => {
                    pickerOpen = true;
                }}>Add images</button
            ></div
        >
        <p class="microcopy"
            >Drag an image handle or use its arrow buttons to change the order. Slideshows advance manually.</p
        >
        <ol class="gallery-editor-images">
            {#each images as image, position (image.key)}
                <li
                    class:is-dragging={dragged === position}
                    ondragover={(event) => event.preventDefault()}
                    ondrop={(event) => {
                        event.preventDefault();
                        if (dragged !== null) move(dragged, position);
                        dragged = null;
                    }}
                >
                    <div class="gallery-editor-image-tools"
                        ><button
                            type="button"
                            class="gallery-drag"
                            draggable="true"
                            aria-label={'Drag image ' + (position + 1) + ' to reorder'}
                            ondragstart={(event) => {
                                dragged = position;
                                event.dataTransfer?.setData('text/plain', String(position));
                            }}
                            ondragend={() => {
                                dragged = null;
                            }}>⠿</button
                        ><img src={image.src} alt="" loading="lazy" /><div
                            ><button
                                type="button"
                                aria-label={'Move image ' + (position + 1) + ' earlier'}
                                disabled={position === 0}
                                onclick={() => move(position, position - 1)}>↑</button
                            ><button
                                type="button"
                                aria-label={'Move image ' + (position + 1) + ' later'}
                                disabled={position === images.length - 1}
                                onclick={() => move(position, position + 1)}>↓</button
                            ><button
                                type="button"
                                class="danger-text"
                                aria-label={'Remove image ' + (position + 1)}
                                onclick={() => {
                                    images = images.filter((item) => item.key !== image.key);
                                }}>Remove</button
                            ></div
                        ></div
                    >
                    <div class="gallery-image-text"
                        ><label for={id + '-alt-' + image.key}>Alternative text <span>Image {position + 1}</span></label
                        ><input
                            id={id + '-alt-' + image.key}
                            maxlength="500"
                            bind:value={image.alt}
                            placeholder="Describe the image; leave empty for decoration"
                        /><label for={id + '-caption-' + image.key}>Caption</label><input
                            id={id + '-caption-' + image.key}
                            maxlength="1000"
                            bind:value={image.caption}
                            placeholder="Optional context below this image"
                        /></div
                    >
                </li>
            {/each}
        </ol>
        {#if !images.length}<p class="gallery-editor-empty">Choose images from your library or upload new ones.</p>{/if}
        {#if error}<p class="form-alert" role="alert">{error}</p>{/if}
        <footer
            >{#if onSaveToLibrary}<button
                    class="button button-secondary"
                    type="button"
                    disabled={!images.length}
                    onclick={() =>
                        onSaveToLibrary({
                            images: images.map(imageDefaults),
                            layout,
                            columns,
                            lightbox,
                        })}>Save as reusable gallery</button
                >{/if}<button class="button button-secondary" type="button" onclick={onclose}>Cancel</button><button
                class="button"
                type="submit"
                disabled={!images.length}>{!editing ? 'Insert gallery' : 'Save gallery'}</button
            ></footer
        >
    </form>
</dialog>
{#if pickerOpen}<MediaLibrary
        {media}
        {config}
        kind="image"
        onSelectImages={addImages}
        maxSelection={galleryLimit - images.length}
        {excludedIds}
        selectionLabel="Add to gallery"
        onclose={() => {
            pickerOpen = false;
            if (!images.length) onclose();
        }}
    />{/if}

<style>
    .gallery-editor-dialog {
        width: min(860px, calc(100vw - 32px));
        max-height: calc(100dvh - 40px);
        padding: 0;
        border: 1px solid #dbe3d6;
        border-radius: 14px;
        color: #243d34;
        background: #fff;
    }
    .gallery-editor-dialog::backdrop {
        background: #172b2377;
        backdrop-filter: blur(3px);
    }
    form {
        padding: 28px;
    }
    header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 20px;
    }
    header h2 {
        font-size: 1.6rem;
        margin: 3px 0 8px;
    }
    header p:last-child {
        font-size: 0.85rem;
        color: #69756e;
    }
    .gallery-editor-options {
        display: flex;
        align-items: end;
        gap: 20px;
        flex-wrap: wrap;
        padding: 20px 0;
        border-bottom: 1px solid #e1e6df;
        margin-bottom: 20px;
    }
    label {
        display: block;
        font-size: 0.78rem;
        font-weight: 600;
    }
    select {
        display: block;
        margin-top: 6px;
        min-height: 42px;
        min-width: 150px;
        padding: 8px 12px;
        border: 1px solid #cbd6c4;
        border-radius: 6px;
        background: #fafbf8;
        color: inherit;
    }
    .gallery-lightbox-option {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 10px 0;
    }
    .gallery-image-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
    }
    .gallery-image-heading h3 {
        margin: 0;
        font-size: 0.95rem;
    }
    .gallery-image-heading span {
        font-weight: 400;
        color: #71806b;
        margin-left: 6px;
    }
    .gallery-editor-images {
        list-style: none;
        padding: 0;
        margin: 18px 0;
        display: grid;
        gap: 14px;
    }
    li {
        border: 1px solid #dfe6da;
        border-radius: 9px;
        padding: 15px;
        display: grid;
        grid-template-columns: 160px minmax(0, 1fr);
        gap: 20px;
    }
    .is-dragging {
        opacity: 0.5;
    }
    .gallery-editor-image-tools {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }
    .gallery-editor-image-tools img {
        width: 115px;
        height: 85px;
        object-fit: cover;
        border-radius: 5px;
    }
    .gallery-editor-image-tools > div {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding-left: 25px;
    }
    .gallery-editor-image-tools button {
        border: 0;
        background: none;
        padding: 3px;
        color: inherit;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
    }
    .gallery-editor-image-tools button:disabled {
        opacity: 0.3;
        cursor: default;
    }
    .gallery-editor-image-tools .gallery-drag {
        font-size: 1.3rem;
        cursor: grab;
    }
    .gallery-image-text label {
        margin-bottom: 5px;
    }
    .gallery-image-text label span {
        float: right;
        font-weight: 400;
        color: #69756e;
    }
    .gallery-image-text input {
        width: 100%;
        min-height: 38px;
        border: 1px solid #cbd6c4;
        border-radius: 5px;
        padding: 8px 10px;
        font:
            400 0.8rem system-ui,
            sans-serif;
        color: inherit;
        margin-bottom: 10px;
    }
    .gallery-image-text input:last-child {
        margin-bottom: 0;
    }
    .gallery-editor-empty {
        padding: 30px;
        text-align: center;
        color: #69756e;
    }
    footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 12px;
        border-top: 1px solid #e1e6df;
        padding-top: 20px;
        margin-top: 20px;
    }
    @media (max-width: 600px) {
        form {
            padding: 18px;
        }
        li {
            grid-template-columns: minmax(0, 1fr);
        }
        .gallery-editor-image-tools > div {
            width: auto;
            padding-left: 0;
        }
    }
</style>
