<script>
    import { onMount, untrack, tick } from 'svelte';
    import PublicationPanel from './PublicationPanel.svelte';
    import WritingSettings from './WritingSettings.svelte';
    import DraftReviewPanel from './DraftReviewPanel.svelte';
    import DraftRecoveryBanner from './DraftRecoveryBanner.svelte';
    import PublishNowDialog from './PublishNowDialog.svelte';
    import { findReviewPassage } from './review-passage.js';
    import PostReadingSettings from './PostReadingSettings.svelte';
    import { EditorState } from '@tiptap/pm/state';
    import RichTextEditor from '../editor/components/RichTextEditor.svelte';
    import { serializeDocument } from '../editor/core/create-editor.js';
    import { slugify } from './page-utils.js';
    import { isCmsImageSource, isCmsFileSource } from './image-policy.js';
    import { createMediaClient } from './media-client.js';
    import PatternDialog from './PatternDialog.svelte';
    import DocumentMetadata from './DocumentMetadata.svelte';
    import SidebarSelection from './SidebarSelection.svelte';
    import { normalizeSidebar } from './sidebar-selection.js';
    import { createTagClient } from './tag-client.js';
    import { normalizeSeo, normalizeTaxonomyIds } from './document-metadata.js';
    import MediaLibrary from './MediaLibrary.svelte';
    import GalleryDialog from './GalleryDialog.svelte';
    import { createCustomBlocks } from './custom-blocks.js';
    import { SaveQueue } from './save-queue.js';
    import { createDraftRecovery, recoverableCopy as validRecoveryCopy } from './draft-recovery.js';
    import { createEditorRequests } from './editor-requests.js';
    import { readEditorSettings, rememberEditorSettings } from './editor-preferences.js';
    let { config } = $props();
    const initial = untrack(() => config);
    const isPost = initial.contentType === 'post';
    const contentLabel = isPost ? 'post' : 'page';
    const contentTitle = isPost ? 'Post' : 'Page';
    const media = createMediaClient(initial);
    const resolveGallery = initial.galleryItemUrl ? (id, options) => media.gallery(id, options) : null;
    const tags = createTagClient(initial);
    let taxonomyTerms = $state.raw(initial.taxonomyTerms || []);
    let seriesOptions = $state.raw(initial.seriesOptions || []);
    let pendingMetadataCreates = $state(0);
    const customBlocks = createCustomBlocks(initial);
    let root;
    const instanceId = $props.id();
    const titleId = instanceId + '-title';
    const slugId = instanceId + '-slug';
    const excerptId = instanceId + '-excerpt';
    let title = $state(initial.page.title);
    let slug = $state(initial.page.slug);
    let excerpt = $state(initial.page.excerpt ?? '');
    let featuredImage = $state.raw(initial.page.featuredImage ?? null);
    let featuredPickerOpen = $state(false);
    let socialPickerOpen = $state(false);
    let seo = $state.raw(normalizeSeo(initial.page.seo));
    let sidebar = $state.raw(normalizeSidebar(initial.page.sidebar));
    let taxonomyIds = $state.raw(normalizeTaxonomyIds(initial.page.taxonomyIds));
    let reading = $state.raw(initial.page.reading || { seriesId: null, showToc: false });
    let showTitle = $state(initial.page.showTitle ?? true);
    let minor = $state(false);
    let showDate = $state(initial.page.showDate ?? true);
    let document = $state.raw(initial.page.document);
    let publication = $state(initial.page.status);
    let homepageSetupUrl = $state(initial.homepageSetupUrl ?? null);
    let publicationState = $state.raw({ id: initial.page.id, schedule: initial.initialSchedule ?? null });
    let publicationRefresh = $state(0);
    let publicationActionPending = $state(false);
    let publishProposal = $state.raw(null);
    let publishDialog = $state();
    let publishButton = $state(null);
    let publishOptions = $state(null);
    let publicationFocus = $state.raw(null);
    let liveLink = $state(null);
    let reviewPanel = $state.raw(null);
    let reviewing = $state(false);
    let reviewUnavailableFor = $state(null);
    let publicSlug = $state(initial.page.publishedSlug);
    let pending = $state(initial.page.hasUnpublishedChanges);
    let savedVersion = $state(initial.page.version);
    let saveMessage = $state('');
    let dirty = $state(false);
    let saving = $state(false);
    let publishing = $state(false);
    let conflict = $state(false);
    let errorMessage = $state('');
    let recovery = $state.raw(null);
    let recoveryCopies = $state.raw([]);
    let recoveryReview = $state.raw(null);
    let restoring = $state(false);
    let recoveryAvailable = $state(true);
    let focusMode = $state(false);
    let editorActions;
    let editorActionsTrigger;
    let exitFocusButton = $state(null);
    let shortcuts;
    let actionsHeight = $state(0);
    let titleWidth = $state(0);
    let compact = $state(window.innerWidth <= 950);
    let drawerOpen = $state(false);
    let showOutline = $state(false);
    let settingsOpen = $state(readEditorSettings());
    const settingsVisible = $derived(!focusMode && (compact ? drawerOpen : settingsOpen));
    let publicationSettingsRequested = $state(false);
    let outline = $state.raw([]);
    let words = $state(0);
    let imageRequest = $state.raw(null);
    let patternRequest = $state.raw(null);
    let previewOpen = $state(false);
    let previewHtml = $state('');
    let previewError = $state('');
    let previewWidth = $state('desktop');
    let previewLoading = $state(false);
    let editor = $state.raw(null);
    let titleField;
    let excerptField = $state(null);
    let previewDialog;
    let previewRequest;
    let queue;
    let prefilledDraft;
    let debounce;
    let returning = false;
    let pageId = $state(initial.page.id);
    let publicationSchedule = $derived(publicationState?.id === pageId ? publicationState.schedule : null);
    let scheduleLabel = $derived(
        {
            scheduled: publication === 'published' ? 'Published · update scheduled' : 'Scheduled',
            paused: 'Schedule paused',
            failed: 'Schedule failed',
            processing: 'Publishing scheduled draft',
        }[publicationSchedule?.status],
    );
    let reviewAvailable = $derived(initial.reviewUrl && reviewUnavailableFor !== pageId);
    const returnLabel = initial.listLabel || (isPost ? 'Posts' : 'Pages');
    const liveUrl = $derived(
        publication === 'published' && publicSlug
            ? (initial.publicBase || '/') + (initial.isHomepage ? '' : publicSlug)
            : null,
    );
    const saveStatus = $derived(
        saveMessage ||
            (savedVersion === 0
                ? 'New draft'
                : publication !== 'published'
                  ? 'Draft saved'
                  : pending
                    ? 'Draft saved · Live version unchanged'
                    : 'Live version up to date'),
    );
    const canPublish = $derived(publication !== 'published' || pending || dirty || !!publicationSchedule);
    const menuSetupUrl = $derived(initial.menuSetupUrl?.replace(initial.page.id, pageId));
    const recoveryStore = createDraftRecovery();
    const recoveryPrefix = initial.recoveryKey.slice(0, initial.recoveryKey.lastIndexOf(':') + 1);
    const newRecoveryScope = recoveryPrefix + 'new';
    const recoveryScope = () => (savedVersion > 0 ? recoveryPrefix + pageId : initial.recoveryKey);
    let suggestSlug = initial.page.version === 0;
    let destroyed = false;
    const payload = () => ({
        title,
        slug,
        document,
        showTitle,
        showDate,
        seo,
        ...(isPost ? { excerpt, featuredImage, taxonomyIds, reading } : { sidebar }),
    });
    const endpoint = (suffix = '') => initial.saveUrl.replace(initial.page.id, pageId) + suffix;
    const editUrl = () => initial.editUrl.replace(initial.page.id, pageId);
    const locked = $derived(publishing || publicationActionPending || !!recovery);

    function historyUrl() {
        const url = new URL(initial.historyUrl.replace(initial.page.id, pageId), window.location.href);
        if (window.location.hash === '#publication' || publicationSettingsRequested)
            url.searchParams.set('back[panel]', 'publication');
        return url.pathname + url.search;
    }

    function resizeTitle() {
        if (!titleField) return;
        titleField.style.height = 'auto';
        titleField.style.height = titleField.scrollHeight + 'px';
    }

    $effect(() => {
        title;
        titleWidth;
        requestAnimationFrame(resizeTitle);
    });
    const requests = createEditorRequests({ csrf: initial.csrf, contentLabel, pageId: () => pageId });
    const requestJson = requests.json;
    const requestMetadata = requests.metadata;
    const request = requests.draft;

    function keepLocal() {
        const draft = payload();
        try {
            const source = recoveryReview?.source;
            if (source && JSON.stringify(draft) === JSON.stringify(source.draft) && recoveryStore.has(source)) {
                recoveryStore.clear();
                return true;
            }
            recoveryStore.save(recoveryScope(), {
                id: pageId,
                suggestSlug,
                version: recoveryReview?.version ?? queue?.version ?? savedVersion,
                draft,
            });
            return true;
        } catch {
            recoveryAvailable = false;
            return false;
        }
    }

    function removeLocal() {
        try {
            recoveryStore.clear();
        } catch {
            recoveryAvailable = false;
        }
    }

    function discardCopy(copy) {
        try {
            recoveryStore.discard(copy);
        } catch {
            recoveryAvailable = false;
        }
    }

    function syncSavedLocation() {
        if (savedVersion === 0) return;
        // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a one-off value, not component state
        const destination = new URL(editUrl(), window.location.href);
        destination.hash = window.location.hash;
        if (destination.href !== window.location.href) history.replaceState(history.state, '', destination);
        window.document.title = 'Edit ' + contentLabel + ' · CMS89';
        const crumb = window.document.querySelector('.breadcrumbs [aria-current="page"]');
        if (crumb) crumb.textContent = 'Edit ' + contentLabel;
    }

    function changed() {
        if (!queue || recovery) return;
        dirty = queue.dirty;
        if (dirty) {
            keepLocal();
            saveMessage = recoveryReview ? 'Reviewing local draft · autosave paused' : 'Unsaved changes';
            clearTimeout(debounce);
            if (!conflict && !recoveryReview) debounce = setTimeout(() => save().catch(() => {}), 1100);
        } else {
            recoveryReview = null;
            removeLocal();
            saveMessage = '';
        }
    }

    async function save() {
        clearTimeout(debounce);
        if (!queue || recovery) return;
        return queue.flush();
    }

    async function returnToWork(event) {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        )
            return;
        if (returning) {
            event.preventDefault();
            return;
        }
        // Recovery and conflicting edits keep the browser's leave-page prompt.
        if (
            !queue ||
            (!queue.dirty && !queue.running) ||
            locked ||
            conflict ||
            recoveryReview ||
            pendingMetadataCreates
        )
            return;
        event.preventDefault();
        const destination = event.currentTarget.href;
        returning = true;
        try {
            await save();
            if (!destroyed) window.location.assign(destination);
        } catch {
            // The save queue displays the error and retains the draft in this tab.
        } finally {
            returning = false;
        }
    }

    async function createTag(name, options) {
        pendingMetadataCreates++;
        try {
            return await tags.create(name, options);
        } finally {
            pendingMetadataCreates--;
        }
    }

    function scheduleTime(value) {
        return new Intl.DateTimeFormat(undefined, {
            timeZone: initial.publishingTimezone || 'UTC',
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(value));
    }

    function updatePublicationSchedule(schedule) {
        publicationState = { id: pageId, schedule };
    }

    async function confirmPublish(action, schedule, message = '') {
        publishProposal = { action, schedule, message };
        await tick();
        if (!publishDialog.open) publishDialog.showModal();
    }

    function requestPublication(action) {
        if (publicationSchedule) confirmPublish(action, publicationSchedule);
        else void publish(action);
    }

    function publishConfirmed() {
        const { action, schedule } = publishProposal;
        publishDialog.close();
        void publish(action, schedule.revision);
    }

    async function publish(action, scheduleRevision = null) {
        if (locked || recoveryReview || conflict || pendingMetadataCreates) return;
        const initiatedFromToolbar = window.document.activeElement === publishButton;
        publishing = true;
        editor?.setEditable(false, false);
        errorMessage = '';
        try {
            await save();
            if (queue.version === 0) throw new Error('Write a title or some content and save the draft first.');
            const data = { version: queue.version };
            if (isPost && action === 'publish' && minor) data.minor = true;
            if (initial.publicationUrl) data.scheduleRevision = scheduleRevision;
            const result = await request(endpoint('/' + action), 'POST', data);
            queue.version = savedVersion = result.version;
            minor = false;
            publication = result.status;
            pending = result.hasUnpublishedChanges;
            publicSlug = result.publishedSlug;
            if (action === 'publish') suggestSlug = false;
            homepageSetupUrl = result.homepageSetupUrl ?? null;
            updatePublicationSchedule(null);
            publicationRefresh++;
            saveMessage =
                action === 'publish' ? 'Published. Your website is up to date.' : 'Unpublished. Your draft is kept.';
            if (action === 'publish' && initiatedFromToolbar) {
                await tick();
                if (window.document.activeElement === window.document.body) liveLink?.focus({ preventScroll: true });
            }
        } catch (error) {
            if (error.scheduleConflict) {
                updatePublicationSchedule(error.schedule);
                publicationRefresh++;
                if (error.schedule) confirmPublish(action, error.schedule, error.message);
                else errorMessage = error.message;
            } else {
                errorMessage = error.message;
                if (error.status === 409) {
                    conflict = true;
                    queue.blocked = true;
                }
            }
        } finally {
            publishing = false;
            editor?.setEditable(!recovery, false);
        }
    }

    function publicationBusy(value) {
        publicationActionPending = value;
        editor?.setEditable(!value && !recovery, false);
    }
    async function locateReviewPassage(quote, reviewedVersion) {
        const canLocate = () => editor && !locked && !dirty && !conflict && savedVersion === reviewedVersion;
        if (!canLocate()) return null;
        const { status, passage } = findReviewPassage(editor.state.doc, quote, title, excerpt);
        if (!passage) return status;
        const { field, from, to } = passage;
        if (field === 'body' || field === 'node') {
            editor.view.focus();
            const chain = editor.chain();
            if (field === 'body') chain.setTextSelection({ from, to });
            else chain.setNodeSelection(from);
            chain.scrollIntoView().run();
        } else {
            if (field === 'excerpt') {
                await showSettings();
                const details = excerptField?.closest('details');
                if (details) details.open = true;
            }
            if (!canLocate()) return null;
            const input = field === 'title' ? titleField : excerptField;
            input?.focus();
            input?.setSelectionRange(from, to);
        }
        return status;
    }

    async function prepareSavedDraft() {
        await save();
        if (!queue?.version) throw new Error('Write a title or some content and save the draft first.');
        return queue.version;
    }
    async function toggleFocusMode() {
        editorActions.open = false;
        focusMode = !focusMode;
        await tick();
        (focusMode ? exitFocusButton : editorActionsTrigger)?.focus({ preventScroll: true });
    }

    function resizeEditor() {
        compact = window.innerWidth <= 950;
        if (!compact) drawerOpen = false;
    }

    function closeSettings() {
        if (compact) drawerOpen = false;
        else {
            settingsOpen = false;
            rememberEditorSettings(false);
        }
        publicationSettingsRequested = false;
    }

    async function showSettings(publication = false, focus = null) {
        if (editorActions.open) editorActionsTrigger.focus({ preventScroll: true });
        editorActions.open = false;
        if (publishOptions?.open) {
            publishOptions.querySelector('summary').focus({ preventScroll: true });
            publishOptions.open = false;
        }
        if (compact) drawerOpen = true;
        else {
            settingsOpen = true;
            if (!publication) rememberEditorSettings(true);
        }
        showOutline = false;
        publicationSettingsRequested = publication;
        focusMode = false;
        await tick();
        const panel = root?.querySelector(publication ? '.publication-panel' : '.writing-settings');
        const details = publication ? panel?.querySelector('details') : null;
        if (details) details.open = true;
        if (publication || !compact) panel?.focus({ preventScroll: true });
        if (publication) panel?.scrollIntoView({ block: 'nearest' });
        if (focus) publicationFocus = { field: focus };
    }

    async function jumpToHeading(position) {
        if (compact) {
            closeSettings();
            await tick();
        }
        if (!editor || editor.isDestroyed) return;
        editor.commands.focus(position + 1, { scrollIntoView: false });
        // Both sticky bars can wrap, particularly after opening the sidebar.
        const top = actionsHeight + root.querySelector('.editor-toolbars').offsetHeight + 16;
        const heading = editor.view.nodeDOM(position);
        if (heading) window.scrollBy(0, heading.getBoundingClientRect().top - top);
    }

    function closePreview() {
        previewRequest?.abort();
        previewRequest = null;
        previewOpen = false;
        previewLoading = false;
        if (previewDialog.open) previewDialog.close();
    }

    async function preview() {
        previewRequest?.abort();
        const controller = new AbortController();
        const isCurrent = () => previewRequest === controller && previewDialog.open;
        previewRequest = controller;
        previewOpen = true;
        previewLoading = true;
        previewHtml = '';
        previewError = '';
        if (!previewDialog.open) previewDialog.showModal();
        try {
            const response = await fetch(initial.previewUrl, {
                method: 'POST',
                credentials: 'same-origin',
                signal: controller.signal,
                headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': initial.csrf },
                body: JSON.stringify({
                    title,
                    document,
                    showTitle,
                    showDate,
                    seo,
                    ...(!isPost && savedVersion > 0 ? { pageId } : {}),
                    ...(isPost
                        ? {
                              excerpt,
                              featuredImage,
                              taxonomyIds,
                              reading,
                              ...(savedVersion > 0 ? { postId: pageId, slug, minor } : {}),
                          }
                        : { sidebar }),
                }),
            });
            if (!isCurrent()) return;
            if (!response.ok || response.redirected) throw new Error('Preview could not be loaded.');
            const html = await response.text();
            if (isCurrent()) previewHtml = html;
        } catch {
            if (isCurrent()) previewError = 'Preview could not be loaded. Your draft is still here.';
        } finally {
            if (isCurrent()) {
                previewLoading = false;
                previewRequest = null;
            }
        }
    }

    function applyDraft(draft) {
        const expected = editor.schema.nodeFromJSON(draft.document);
        editor.chain().setMeta('skipTrailingNode', true).setContent(expected).run();
        // A plugin can veto replacement even when setContent reports success.
        if (!editor.state.doc.eq(expected)) {
            throw new Error(
                'This document cannot be restored with the current blocks. Download the local copy to keep your changes.',
            );
        }
        title = draft.title;
        slug = draft.slug;
        if (isPost) {
            excerpt = draft.excerpt ?? '';
            featuredImage = draft.featuredImage ?? null;
            taxonomyIds = normalizeTaxonomyIds(draft.taxonomyIds);
            reading = draft.reading ?? { seriesId: null, showToc: false };
        } else {
            sidebar = normalizeSidebar(draft.sidebar);
        }
        seo = normalizeSeo(draft.seo);
        showTitle = draft.showTitle ?? true;
        showDate = draft.showDate ?? true;

        // A different document must not inherit undo, redo or search state.
        const { doc, plugins } = editor.state;
        editor.view.updateState(EditorState.create({ doc, plugins }));
        document = serializeDocument(editor);
    }

    async function loadRecoveredPage(id) {
        if (id === pageId || savedVersion > 0) return;
        pageId = id;
        try {
            const result = await request(endpoint(), 'GET');
            applyDraft(result);
            queue.acceptCurrent();
            queue.version = savedVersion = result.version;
            minor = false;
            publication = result.status;
            publicSlug = result.publishedSlug;
            pending = result.hasUnpublishedChanges;
            suggestSlug = false;
        } catch (error) {
            if (error.status !== 404) {
                pageId = initial.page.id;
                throw error;
            }
        }
    }

    function editorDocument(value) {
        return { ...editor.schema.nodeFromJSON(value).toJSON(), version: 1 };
    }

    // Schema defaults may add fields, but a rollback must never silently drop a local edit.
    function preservesDraft(original, normalized) {
        if (original === normalized) return true;
        if (!original || !normalized || typeof original !== 'object' || typeof normalized !== 'object') return false;
        return Object.keys(original).every(
            (key) => Object.hasOwn(normalized, key) && preservesDraft(original[key], normalized[key]),
        );
    }

    function recoverableCopy(copy) {
        const valid = validRecoveryCopy(copy, { pageId, savedVersion, isPost, page: initial.page });
        if (!valid) return null;
        try {
            const document = editorDocument(valid.draft.document);
            if (preservesDraft(valid.draft.document, document)) {
                valid.draft.document = document;
                return valid;
            }
        } catch {
            // Unknown nodes and marks are still available in the original JSON.
        }
        return { ...valid, downloadOnly: true };
    }

    function refreshRecoveryCopies() {
        try {
            const saved = queue.saved;
            recoveryCopies = recoveryStore
                .list(recoveryScope(), newRecoveryScope)
                .map(recoverableCopy)
                .filter((copy) => {
                    if (!copy) return false;
                    if (copy.downloadOnly || copy.id !== pageId || JSON.stringify(copy.draft) !== saved) return true;
                    discardCopy(copy);
                    return false;
                });
        } catch {
            recoveryAvailable = false;
        }
    }

    function selectRecovery(copy) {
        recovery = copy;
        errorMessage = '';
        editor?.setEditable(!copy, false);
    }

    async function focusRecovery() {
        await tick();
        if (recovery) {
            const banner = root?.querySelector('[aria-label="Local draft recovery"]');
            (banner?.querySelector('select') ?? banner?.querySelector('button'))?.focus();
        } else titleField?.focus();
    }

    function showBrowserCopies(focus = false) {
        refreshRecoveryCopies();
        selectRecovery(recoveryCopies[0] ?? null);
        if (focus) void focusRecovery();
    }

    function continueEditing() {
        selectRecovery(null);
        changed();
        void focusRecovery();
    }

    async function restore() {
        if (!recovery || recovery.downloadOnly || restoring) return;
        const recovered = recovery;
        restoring = true;
        try {
            await loadRecoveredPage(recovered.id);
            applyDraft(recovered.draft);
            recoveryReview = { version: recovered.version ?? 0, source: recovered };
            suggestSlug = savedVersion === 0 && (recovered.suggestSlug ?? (!slug || slug === slugify(title)));
            continueEditing();
            syncSavedLocation();
            if (!dirty) refreshRecoveryCopies();
        } catch (error) {
            if (savedVersion === 0) pageId = initial.page.id;
            else {
                // A browser-only copy may already have a saved version on the server.
                syncSavedLocation();
                recoveryCopies = recoveryCopies.filter((copy) => copy.id === pageId);
            }
            errorMessage = error.message;
        } finally {
            restoring = false;
        }
    }

    function backToRecovery() {
        const draft = structuredClone(payload());
        recovery = recoveryReview.source;
        try {
            applyDraft(queue.saved === null ? prefilledDraft : JSON.parse(queue.saved));
        } catch (error) {
            recovery = null;
            errorMessage = error.message;
            return;
        }
        const copy = recoveryStore.release() ?? recoveryReview.source;
        const selected = { ...copy, id: pageId, version: recoveryReview.version, draft };
        recoveryReview = null;
        // Leave the pending copy in storage. Never retry its write under another document.
        queue.unconfirmed = null;
        // A browser-only copy has its own ID. Continuing the original new page must never write to that ID.
        if (savedVersion === 0) {
            pageId = initial.page.id;
            suggestSlug = true;
        }
        dirty = false;
        selectRecovery(selected);
        refreshRecoveryCopies();
        recoveryCopies = [selected, ...recoveryCopies.filter((item) => item.key !== selected.key)];
        saveMessage = savedVersion ? 'Viewing saved version' : '';
        void focusRecovery();
    }

    async function discardRecovery() {
        if (!recovery || restoring) return;
        const discarded = recovery;
        restoring = true;
        try {
            await loadRecoveredPage(discarded.id);
            if (savedVersion === 0) pageId = initial.page.id;
            discardCopy(discarded);
            syncSavedLocation();
            showBrowserCopies(true);
            saveMessage = '';
            if (!recovery && queue.dirty) changed();
        } catch (error) {
            errorMessage = error.message;
        } finally {
            restoring = false;
        }
    }

    function download() {
        const draft = recovery?.downloadOnly ? JSON.parse(recovery.raw).draft : (recovery?.draft ?? payload());
        const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = (draft.slug || contentLabel + '-draft') + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function ready(instance) {
        editor = instance;
        document = serializeDocument(instance);
        // A plugin screen can open a new page that already holds its block and a title.
        const prefilled = savedVersion === 0 && title.trim() !== '';
        if (prefilled) {
            if (suggestSlug && slug === '') slug = slugify(title);
            // The queue has no saved baseline until this plugin draft is first written.
            prefilledDraft = structuredClone(payload());
        }
        queue = new SaveQueue({
            read: payload,
            version: savedVersion,
            unsaved: prefilled,
            send: (data) => request(endpoint(), 'PUT', data),
            reload: async () => {
                const current = await request(endpoint(), 'GET');
                // The server omits default attributes that Tiptap includes on save.
                return { ...current, document: editorDocument(current.document) };
            },
            onSaving: () => {
                saving = true;
                saveMessage = 'Saving draft…';
                errorMessage = '';
            },
            onSaved: (result, sent) => {
                if (destroyed) return;
                saving = false;
                if (!result) {
                    // A retry confirmed that the undone first save never created a draft.
                    changed();
                    return;
                }
                const recovered = recoveryReview?.source;
                recoveryReview = null;
                if (recovered) discardCopy(recovered);
                savedVersion = result.version;
                publication = result.status;
                pending = result.hasUnpublishedChanges;
                publicSlug = result.publishedSlug;
                if (JSON.stringify(payload()) === JSON.stringify(sent)) {
                    title = result.title;
                    slug = result.slug;
                    if (isPost) {
                        excerpt = result.excerpt ?? excerpt;
                        featuredImage = result.featuredImage ?? null;
                        taxonomyIds = normalizeTaxonomyIds(result.taxonomyIds ?? taxonomyIds);
                    }
                    seo = normalizeSeo(result.seo ?? seo);
                    if (!isPost) sidebar = normalizeSidebar(result.sidebar ?? sidebar);
                    showTitle = result.showTitle ?? showTitle;
                    showDate = result.showDate ?? showDate;
                    queue.acceptCurrent();
                    removeLocal();
                }
                dirty = queue.dirty;
                saveMessage = dirty ? 'Saving latest changes…' : '';
                syncSavedLocation();
                if (dirty) keepLocal();
                if (recovered || recoveryCopies.length) refreshRecoveryCopies();
            },
            onError: (error) => {
                if (destroyed) return;
                saving = false;
                dirty = queue.dirty;
                conflict = queue.blocked;
                errorMessage = error.message;
                const kept = keepLocal();
                saveMessage = conflict
                    ? kept
                        ? 'Conflict — draft kept locally'
                        : 'Conflict — draft kept in this tab'
                    : 'Not saved — retry when connected';
            },
        });
        showBrowserCopies();
        if (prefilled) changed();
    }

    function documentChanged(value, stats) {
        document = value;
        words = stats.words;
        outline = stats.outline;
        changed();
    }

    onMount(() => {
        const beforeUnload = (event) => {
            if (queue?.dirty || saving || publishing || publicationActionPending || pendingMetadataCreates) {
                event.preventDefault();
                event.returnValue = '';
            }
        };
        const reconnect = () => {
            if (!conflict && !recoveryReview) save().catch(() => {});
        };
        const storageChanged = (event) => {
            if (!queue || recovery || recoveryReview || dirty || saving || restoring) return;
            if (
                event.key === null ||
                event.key?.startsWith(recoveryScope()) ||
                event.key?.startsWith(newRecoveryScope)
            ) {
                refreshRecoveryCopies();
            }
        };

        const editorShortcut = (event) => {
            if (event.isComposing || event.keyCode === 229 || event.defaultPrevented) return;
            const menu = [editorActions, publishOptions].find((item) => item?.open && item.contains(event.target));
            if (event.key === 'Escape' && menu) {
                event.preventDefault();
                menu.open = false;
                menu.querySelector('summary').focus();
            } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
                event.preventDefault();
                save().catch(() => {});
            }
        };
        window.addEventListener('beforeunload', beforeUnload);
        window.addEventListener('online', reconnect);
        window.addEventListener('storage', storageChanged);
        root.addEventListener('keydown', editorShortcut);
        if (initial.publicationUrl && window.location.hash === '#publication') void showSettings(true);
        return () => {
            destroyed = true;
            previewRequest?.abort();
            previewRequest = null;
            clearTimeout(debounce);
            window.removeEventListener('beforeunload', beforeUnload);
            window.removeEventListener('online', reconnect);
            window.removeEventListener('storage', storageChanged);
            root.removeEventListener('keydown', editorShortcut);
        };
    });
</script>

<svelte:window onresize={resizeEditor} />

<div
    class:focus-mode={focusMode}
    class="block-editor-shell"
    bind:this={root}
    style:--editor-actions-height={actionsHeight + 'px'}
>
    <div class="editor-topbar" bind:offsetHeight={actionsHeight}>
        <div class="editor-context">
            {#if focusMode}
                <button
                    type="button"
                    class="button button-secondary button-small"
                    bind:this={exitFocusButton}
                    onclick={toggleFocusMode}>Exit focus</button
                >
            {:else}
                <a class="back-link" href={initial.listUrl} aria-label={'Back to ' + returnLabel} onclick={returnToWork}
                    ><span aria-hidden="true">←</span> {returnLabel}</a
                >
            {/if}
            <span class="editor-save-status" class:needs-attention={dirty || conflict} role="status"
                ><span class="status-dot"></span>{saveStatus}</span
            >
            {#if publicationSchedule && !focusMode}
                <button type="button" class="text-link editor-menu-link" onclick={() => showSettings(true)}
                    >{scheduleLabel +
                        (publicationSchedule.status === 'scheduled'
                            ? ' · ' + scheduleTime(publicationSchedule.at)
                            : '')}</button
                >
            {/if}
            {#if liveUrl && menuSetupUrl && !focusMode}
                <a class="text-link editor-menu-link" href={menuSetupUrl}>Add to site menu</a>
            {/if}
        </div>
        <div class="editor-top-actions">
            <button
                type="button"
                class="button button-secondary button-small"
                disabled={!dirty || saving || locked || conflict}
                onclick={() => save().catch(() => {})}>Save draft</button
            >
            <button
                type="button"
                class="button button-secondary button-small"
                disabled={locked || !editor}
                onclick={() => preview()}>Preview</button
            >
            {#if reviewAvailable}
                <button
                    type="button"
                    class="button button-secondary button-small"
                    disabled={locked ||
                        !editor ||
                        recoveryReview ||
                        conflict ||
                        pendingMetadataCreates > 0 ||
                        reviewing}
                    onclick={() => reviewPanel?.run()}>{reviewing ? 'Reviewing…' : 'Review draft'}</button
                >
            {/if}
            <details
                class="editor-actions-menu"
                bind:this={editorActions}
                onfocusout={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
                }}
            >
                <summary
                    class="button button-secondary button-small"
                    aria-label="More editor actions"
                    bind:this={editorActionsTrigger}>More <span aria-hidden="true">⋯</span></summary
                >
                <div class="editor-actions-menu-items">
                    <button type="button" disabled={locked || !editor} onclick={() => showSettings()}
                        >Document settings</button
                    >
                    <button
                        type="button"
                        onclick={() => {
                            editorActions.open = false;
                            editorActionsTrigger.focus({ preventScroll: true });
                            shortcuts.showModal();
                        }}>Keyboard shortcuts</button
                    >
                    {#if savedVersion > 0 && initial.historyUrl}<a href={historyUrl()}>History</a>{/if}
                    {#if liveUrl && canPublish}<a href={liveUrl} target="_blank" rel="noopener noreferrer"
                            >View live {contentLabel} ↗</a
                        >{/if}
                    {#if !focusMode}<button type="button" disabled={locked} onclick={toggleFocusMode}>Focus</button
                        >{/if}
                </div>
            </details>
            {#if canPublish || !liveUrl}
                <div class="publish-control" class:has-options={!!initial.publicationUrl}>
                    <button
                        type="button"
                        class="button button-small"
                        bind:this={publishButton}
                        disabled={locked ||
                            recoveryReview ||
                            !editor ||
                            conflict ||
                            saving ||
                            pendingMetadataCreates > 0 ||
                            (savedVersion === 0 && !dirty)}
                        onclick={() => requestPublication('publish')}
                    >
                        {publishing
                            ? 'Publishing…'
                            : publicationSchedule
                              ? 'Publish now'
                              : publication === 'published'
                                ? 'Update live ' + contentLabel
                                : 'Publish'}
                    </button>
                    {#if initial.publicationUrl}
                        <details
                            class="editor-actions-menu publish-options"
                            bind:this={publishOptions}
                            onfocusout={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget))
                                    event.currentTarget.open = false;
                            }}
                        >
                            <summary class="button button-small" aria-label="More publishing options"
                                ><span aria-hidden="true">▾</span></summary
                            >
                            <div class="editor-actions-menu-items">
                                <button
                                    type="button"
                                    disabled={locked || !editor}
                                    onclick={() => showSettings(true, 'schedule')}
                                    >{publicationSchedule ? 'Change schedule' : 'Schedule for later'}</button
                                >
                                <button
                                    type="button"
                                    disabled={locked || !editor}
                                    onclick={() => showSettings(true, 'share')}>Share a preview link</button
                                >
                            </div>
                        </details>
                    {/if}
                </div>
            {:else}
                <a
                    class="button button-small"
                    href={liveUrl}
                    bind:this={liveLink}
                    target="_blank"
                    rel="noopener noreferrer">View live {contentLabel} ↗</a
                >
            {/if}
        </div>
    </div>

    {#if !isPost && publication === 'published' && homepageSetupUrl}
        <section class="editor-home-setup" aria-label="Homepage setup">
            <p>No homepage is chosen yet. Choose this page as your homepage in Homepage & menu.</p>
            <a class="button button-secondary button-small" href={homepageSetupUrl}>Use as homepage</a>
        </section>
    {/if}

    <DraftRecoveryBanner
        idPrefix={instanceId}
        {contentLabel}
        {savedVersion}
        {recovery}
        {recoveryCopies}
        {recoveryReview}
        {restoring}
        {saving}
        {conflict}
        {dirty}
        {locked}
        onselect={selectRecovery}
        onrestore={restore}
        ondownload={download}
        ondiscard={discardRecovery}
        oncontinue={continueEditing}
        onsave={() => save().catch(() => {})}
        onback={backToRecovery}
        onshowcopies={() => showBrowserCopies(true)}
    />
    {#if errorMessage}
        <div class="editor-error" role="alert"
            ><strong>{conflict ? 'Your work is still here.' : 'Something needs your attention.'}</strong><p
                >{errorMessage}</p
            >
            {#if !recovery}
                <div
                    >{#if !conflict}<button
                            type="button"
                            class="button button-secondary button-small"
                            onclick={() => save().catch(() => {})}>Retry save</button
                        >{/if}<button type="button" class="button button-secondary button-small" onclick={download}
                        >Download local copy</button
                    >{#if conflict}<a href={editUrl()}>Reload latest version</a>{/if}</div
                >
            {/if}
        </div>
    {/if}
    {#if !recoveryAvailable}<p class="editor-error"
            >Browser recovery is unavailable. Keep this tab open until the draft is saved.</p
        >{/if}
    {#if reviewAvailable}
        {#key pageId}
            <DraftReviewPanel
                bind:this={reviewPanel}
                bind:busy={reviewing}
                version={savedVersion}
                changed={dirty || conflict}
                prepare={prepareSavedDraft}
                locate={locked || !editor ? null : locateReviewPassage}
                onunavailable={() => {
                    reviewUnavailableFor = pageId;
                }}
                request={(method, data) =>
                    requestJson(
                        initial.reviewUrl.replace(initial.page.id, pageId),
                        method,
                        data,
                        'The review service is unavailable. Please retry.',
                    )}
            />
        {/key}
    {:else if reviewUnavailableFor === pageId}
        <p class="settings-note" role="status">Editorial review is unavailable for this draft.</p>
    {/if}

    <div class="writing-layout" class:settings-hidden={!settingsVisible || compact}>
        <RichTextEditor
            {customBlocks}
            {resolveGallery}
            initialDocument={initial.page.document}
            editable={!locked}
            ariaLabel={contentTitle + ' content'}
            isImageSource={isCmsImageSource}
            isFileSource={isCmsFileSource}
            onRequestPatterns={initial.patternsUrl
                ? (request) => {
                      patternRequest = { ...request, mode: 'insert' };
                  }
                : null}
            onSavePattern={initial.patternsUrl
                ? (request) => {
                      patternRequest = { ...request, mode: 'save' };
                  }
                : null}
            onReady={ready}
            onChange={documentChanged}
            onRequestImage={(request) => {
                imageRequest = { ...request, kind: 'image' };
            }}
            onRequestMedia={(request) => {
                imageRequest = request;
            }}
        >
            {#snippet header()}
                <div class="document-kicker"
                    ><span class="status-dot"></span>{publication === 'published'
                        ? pending || dirty
                            ? 'Published · draft changes'
                            : 'Published ' + contentLabel
                        : 'Private draft'}</div
                >
                <label class="sr-only" for={titleId}>{contentTitle} title</label>
                <textarea
                    id={titleId}
                    class="document-title"
                    rows="1"
                    placeholder={'Untitled ' + contentLabel}
                    maxlength="200"
                    bind:this={titleField}
                    bind:clientWidth={titleWidth}
                    bind:value={title}
                    disabled={locked}
                    onkeydown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            editor?.commands.focus();
                        }
                    }}
                    oninput={(event) => {
                        title = event.currentTarget.value.replace(/[\r\n]+/g, ' ');
                        event.currentTarget.value = title;
                        if (suggestSlug) slug = slugify(title);
                        changed();
                    }}></textarea>
            {/snippet}
            {#snippet footer()}
                <div class="writing-footer"
                    ><span
                        >{words}
                        {words === 1 ? 'word' : 'words'} <span>·</span>
                        {Math.max(1, Math.ceil(words / 200))} min read</span
                    >
                    {#if compact && !focusMode}
                        <button class="text-link" type="button" disabled={locked} onclick={() => showSettings()}
                            >Settings &amp; outline</button
                        >
                    {:else}
                        <button class="text-link" type="button" onclick={() => shortcuts.showModal()}
                            >Keyboard shortcuts</button
                        >
                    {/if}</div
                >
            {/snippet}
            {#snippet toolbarActions()}
                {#if !focusMode}<button
                        type="button"
                        aria-label={contentTitle + ' settings'}
                        title={contentTitle + ' settings'}
                        aria-pressed={settingsVisible}
                        disabled={locked}
                        onclick={() => (settingsVisible ? closeSettings() : showSettings())}>☷</button
                    >{/if}
            {/snippet}
        </RichTextEditor>

        {#if settingsVisible}
            <WritingSettings
                label={contentTitle + ' settings'}
                {outline}
                {compact}
                bind:showOutline
                onjump={jumpToHeading}
                onclose={closeSettings}
            >
                <section class="settings-section">
                    <span class="badge badge-{publication}"
                        ><span class="status-dot"></span>{scheduleLabel ||
                            (publication === 'published' ? 'Published' : 'Draft')}</span
                    >
                    {#if pending}<p class="settings-note">There are unpublished changes.</p>{/if}
                    <label for={slugId}>{contentTitle} URL</label><div class="document-slug"
                        ><span>{initial.publicBase || '/'}</span><input
                            id={slugId}
                            placeholder={'your-' + contentLabel + '-title'}
                            maxlength="160"
                            bind:value={slug}
                            disabled={locked}
                            oninput={() => {
                                suggestSlug = false;
                                changed();
                            }}
                        /></div
                    >
                    <p class="microcopy">
                        {initial.page.routeKey === 'blog.index'
                            ? 'Posts, categories and tags follow this URL. Publishing a new one keeps old links working.'
                            : 'Publishing a new URL keeps old links working.'}
                    </p>
                    <p class="microcopy">Saving keeps changes in your draft. Publishing updates the website.</p>
                </section>
                {#if initial.publicationUrl}
                    {#key pageId}
                        <PublicationPanel
                            load={() => requestMetadata(initial.publicationUrl.replace(initial.page.id, pageId), 'GET')}
                            submit={(data) =>
                                requestMetadata(initial.publicationUrl.replace(initial.page.id, pageId), 'POST', data)}
                            prepare={prepareSavedDraft}
                            timezone={initial.publishingTimezone || 'UTC'}
                            version={savedVersion}
                            changed={dirty}
                            disabled={locked}
                            draftBlocked={!!recoveryReview || conflict || pendingMetadataCreates > 0}
                            refresh={publicationRefresh}
                            focusRequest={publicationFocus}
                            onfocused={() => (publicationFocus = null)}
                            onbusy={publicationBusy}
                            onstate={(value) => updatePublicationSchedule(value.schedule)}
                        />
                    {/key}
                {/if}
                {#if isPost}
                    <details class="settings-section featured-image-settings">
                        <summary>Featured image and excerpt</summary>
                        {#if featuredImage}
                            <img class="featured-image-preview" src={featuredImage.src} alt={featuredImage.alt || ''} />
                            <label for={instanceId + '-featured-alt'}>Alternative text</label>
                            <input
                                id={instanceId + '-featured-alt'}
                                class="featured-image-alt"
                                maxlength="500"
                                value={featuredImage.alt || ''}
                                disabled={locked}
                                placeholder="Describe the image, or leave empty for decoration"
                                oninput={(event) => {
                                    featuredImage = { ...featuredImage, alt: event.currentTarget.value };
                                    changed();
                                }}
                            />
                        {/if}
                        <div class="featured-image-actions"
                            ><button
                                class="button button-secondary button-small"
                                type="button"
                                disabled={locked}
                                onclick={() => {
                                    featuredPickerOpen = true;
                                }}>{featuredImage ? 'Change featured image' : 'Choose featured image'}</button
                            >{#if featuredImage}<button
                                    class="text-link danger-text"
                                    type="button"
                                    disabled={locked}
                                    onclick={() => {
                                        featuredImage = null;
                                        changed();
                                    }}>Remove featured image</button
                                >{/if}</div
                        >
                        <p class="microcopy"
                            >Used as the post header and its thumbnail in blog cards. Choose an existing library image
                            or upload one to reuse.</p
                        >
                        <label for={excerptId}>Excerpt</label>
                        <textarea
                            id={excerptId}
                            class="post-excerpt"
                            rows="4"
                            maxlength="500"
                            bind:this={excerptField}
                            value={excerpt}
                            disabled={locked}
                            placeholder="A short introduction to your post"
                            oninput={(event) => {
                                excerpt = event.currentTarget.value;
                                changed();
                            }}></textarea>
                        <p class="microcopy"
                            >Shown in the blog listing. Leave it empty to use a short summary of your content.</p
                        >
                    </details>
                {/if}
                {#if isPost && initial.seriesUrl}<PostReadingSettings
                        value={reading}
                        bind:options={seriesOptions}
                        request={(method, data) => requestMetadata(initial.seriesUrl, method, data)}
                        manageUrl={initial.manageSeriesUrl}
                        disabled={locked || conflict}
                        onchange={(value) => {
                            reading = value;
                            changed();
                        }}
                        onbusy={(value) => {
                            pendingMetadataCreates += value ? 1 : -1;
                        }}
                    />{/if}
                <DocumentMetadata
                    {seo}
                    {taxonomyIds}
                    terms={taxonomyTerms}
                    onTagSearch={tags?.search || null}
                    onTagCreate={tags ? createTag : null}
                    onterms={(items) => {
                        taxonomyTerms = [
                            ...taxonomyTerms.filter((term) => !items.some((item) => item.id === term.id)),
                            ...items,
                        ];
                    }}
                    {isPost}
                    {title}
                    {excerpt}
                    {locked}
                    onchange={(values) => {
                        if (values.seo) seo = values.seo;
                        if (values.taxonomyIds) taxonomyIds = values.taxonomyIds;
                        changed();
                    }}
                    onimage={() => {
                        socialPickerOpen = true;
                    }}
                />
                <details class="settings-section"
                    ><summary>Display</summary>
                    <label class="page-display-option"
                        ><input
                            type="checkbox"
                            checked={showTitle}
                            disabled={locked}
                            onchange={(event) => {
                                showTitle = event.currentTarget.checked;
                                changed();
                            }}
                        /><span>Show {contentLabel} title</span></label
                    >
                    <label class="page-display-option"
                        ><input
                            type="checkbox"
                            checked={showDate}
                            disabled={locked}
                            onchange={(event) => {
                                showDate = event.currentTarget.checked;
                                changed();
                            }}
                        /><span>Show publication date</span></label
                    >
                    {#if isPost && initial.supportsMinorCorrections && publication === 'published'}
                        <label class="page-display-option">
                            <input type="checkbox" bind:checked={minor} disabled={locked} />
                            <span>Minor correction · keep the current date when publishing now</span>
                        </label>
                    {/if}
                    <p class="microcopy"
                        >Keep a title to find this {contentLabel} in the admin, menus and browser tabs. You can hide it on
                        the website and add your own heading in the content.</p
                    >
                </details>
                {#if !isPost && initial.sidebarOptions}<SidebarSelection
                        value={sidebar}
                        options={initial.sidebarOptions}
                        {locked}
                        onchange={(value) => {
                            sidebar = value;
                            changed();
                        }}
                    />{/if}
                {#if publication === 'published'}<button
                        class="text-link danger-text unpublish-button"
                        type="button"
                        disabled={locked || recoveryReview || conflict || pendingMetadataCreates > 0}
                        onclick={() => requestPublication('unpublish')}>Unpublish {contentLabel}</button
                    >{/if}
            </WritingSettings>
        {/if}
    </div>

    <dialog class="writing-shortcuts" bind:this={shortcuts} aria-label="Keyboard shortcuts">
        <h2>Keyboard shortcuts</h2>
        <p><kbd>/</kbd> Insert a block</p><p><kbd>:</kbd> Add an emoji</p>
        <p><kbd>Ctrl / ⌘ B</kbd> Make it bold</p><p><kbd>Ctrl / ⌘ Z</kbd> Undo a change</p>
        <p><kbd>Ctrl / ⌘ S</kbd> Save draft</p>
        <button type="button" class="button button-secondary button-small" onclick={() => shortcuts.close()}
            >Close</button
        >
    </dialog>

    {#if socialPickerOpen}<MediaLibrary
            {media}
            config={{ ...initial, page: { ...initial.page, id: pageId, version: savedVersion } }}
            initialImage={seo.socialImage}
            onSelectImage={(image) => {
                seo = { ...seo, socialImage: image };
                changed();
            }}
            onclose={() => {
                socialPickerOpen = false;
            }}
        />{/if}
    {#if featuredPickerOpen}<MediaLibrary
            {media}
            config={{ ...initial, page: { ...initial.page, id: pageId, version: savedVersion } }}
            initialImage={featuredImage}
            onSelectImage={(image) => {
                featuredImage = image;
                changed();
            }}
            onclose={() => {
                featuredPickerOpen = false;
            }}
        />{/if}
    {#if patternRequest && editor}<PatternDialog
            config={initial}
            {editor}
            request={patternRequest}
            onclose={() => {
                patternRequest = null;
            }}
        />{/if}
    {#if imageRequest && editor && imageRequest.kind === 'gallery'}<GalleryDialog
            {editor}
            {media}
            config={{ ...initial, page: { ...initial.page, id: pageId, version: savedVersion } }}
            index={imageRequest.index}
            position={imageRequest.position ?? null}
            range={imageRequest.range}
            onclose={() => {
                imageRequest = null;
            }}
        />{:else if imageRequest && editor}<MediaLibrary
            {editor}
            {media}
            config={{ ...initial, page: { ...initial.page, id: pageId, version: savedVersion } }}
            index={imageRequest.index}
            position={imageRequest.position ?? null}
            range={imageRequest.range}
            kind={imageRequest.kind || 'image'}
            initialSource={imageRequest.sourceUrl || imageRequest.source || ''}
            onclose={() => {
                imageRequest = null;
            }}
        />{/if}
    <dialog
        bind:this={previewDialog}
        class="rich-preview-dialog"
        aria-label={contentTitle + ' preview'}
        onclose={() => {
            if (!previewDialog.open) closePreview();
        }}
    >
        <div class="rich-preview-toolbar"
            ><div><strong>{contentTitle} preview</strong><small>Draft content · only visible to you</small></div><div
                class="preview-size-controls"
                ><button
                    type="button"
                    aria-pressed={previewWidth === 'desktop'}
                    onclick={() => {
                        previewWidth = 'desktop';
                    }}>Desktop</button
                ><button
                    type="button"
                    aria-pressed={previewWidth === 'mobile'}
                    onclick={() => {
                        previewWidth = 'mobile';
                    }}>Mobile</button
                ></div
            ><button type="button" class="icon-button" aria-label="Close preview" onclick={closePreview}>×</button></div
        >
        {#if previewOpen}
            <div class="preview-frame-wrap">
                {#if previewLoading}
                    <p role="status">Preparing your preview…</p>
                {:else if previewError}
                    <div
                        ><p role="alert">{previewError}</p><button
                            class="button button-secondary button-small"
                            type="button"
                            onclick={preview}>Retry preview</button
                        ></div
                    >
                {:else}
                    <!-- Private media needs the editor's SameSite session. Keep scripts disabled. -->
                    <iframe
                        title={'Private ' + contentLabel + ' preview'}
                        srcdoc={previewHtml}
                        sandbox="allow-same-origin"
                        class:mobile={previewWidth === 'mobile'}
                    ></iframe>
                {/if}
            </div>
        {/if}
    </dialog>

    <PublishNowDialog
        bind:dialog={publishDialog}
        idPrefix={instanceId}
        {contentLabel}
        proposal={publishProposal}
        timezone={initial.publishingTimezone || 'UTC'}
        {locked}
        onconfirm={publishConfirmed}
    />
</div>

<style>
    .editor-home-setup {
        align-items: center;
        background: var(--paper);
        border: 1px solid var(--line);
        border-radius: 8px;
        display: flex;
        flex-wrap: wrap;
        gap: 10px 18px;
        justify-content: space-between;
        margin-block: 0 16px;
        padding: 12px 16px;
    }
    .editor-home-setup p {
        color: var(--muted);
        margin: 0;
    }
</style>
