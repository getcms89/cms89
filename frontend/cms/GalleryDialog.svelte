<script>
    import { untrack } from 'svelte';
    import LocalGalleryDialog from './LocalGalleryDialog.svelte';
    import GalleryPicker from './GalleryPicker.svelte';
    import {
        insertGallery,
        updateGallery,
        updateGalleryAt,
        normalizeGallery,
        refreshGalleryPreviews,
    } from '../editor/core/gallery.js';
    import { imageDefaults } from './media-defaults.js';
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
    } = $props();
    const targetNode = untrack(() =>
        position !== null
            ? editor.state.doc.nodeAt(position)
            : index !== null
              ? editor.state.doc.maybeChild(index)
              : null,
    );
    const editing = untrack(() => position !== null || index !== null);
    const original = targetNode?.type.name === 'gallery' ? targetNode.attrs : {};
    const linkedId = original.galleryId;
    const hasLibrary = untrack(() => !!config.galleryLibraryUrl);
    let mode = $state((editing && !linkedId) || !hasLibrary ? 'local' : 'library');
    let localDraft = $state.raw(original);
    let libraryDraft = $state.raw(null);

    function useGallery(gallery, { linked = true } = {}) {
        apply({
            images: gallery.images.map(imageDefaults),
            layout: gallery.layout,
            columns: gallery.columns,
            lightbox: gallery.lightbox,
            galleryId: linked ? gallery.id : null,
        });
    }
    function apply(attrs) {
        if (
            editing &&
            (position !== null ? editor.state.doc.nodeAt(position) : editor.state.doc.maybeChild(index)) !== targetNode
        ) {
            throw new Error('This gallery placement changed. Close the dialog and reopen it.');
        }
        if (editing && JSON.stringify(normalizeGallery(original)) === JSON.stringify(normalizeGallery(attrs))) {
            onclose();
            return;
        }
        const command = !editing
            ? insertGallery(attrs, range, validateDocument)
            : position !== null
              ? updateGalleryAt(position, attrs, validateDocument)
              : updateGallery(index, attrs, validateDocument);
        if (!editor.chain().focus().command(command).run()) {
            throw new Error(
                'The gallery could not be placed here. Keep the document within its size limit, or choose fewer images.',
            );
        }
        onclose();
    }
    function saveToLibrary(attrs) {
        localDraft = attrs;
        libraryDraft = { ...attrs, name: '' };
        mode = 'library';
    }
</script>

{#if mode === 'library'}
    <GalleryPicker
        {media}
        {config}
        onselect={useGallery}
        {onclose}
        initialGalleryId={linkedId || null}
        initialGalleryDraft={libraryDraft}
        onchanged={(gallery) => refreshGalleryPreviews(editor, gallery.id)}
        onlocal={!linkedId
            ? () => {
                  mode = 'local';
              }
            : null}
    />
{:else}
    <LocalGalleryDialog
        {media}
        {config}
        {editing}
        {onclose}
        onapply={apply}
        initialDraft={localDraft}
        onSaveToLibrary={hasLibrary ? saveToLibrary : null}
    />
{/if}
