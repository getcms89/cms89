<script>
    import { nodePosition } from '../core/block-insertion.js';
    import { onMount, untrack } from 'svelte';
    import { createEditor, serializeDocument, documentStats } from '../core/create-editor.js';
    import { TextSelection } from '@tiptap/pm/state';
    import BlockGutter from './BlockGutter.svelte';
    import EditorToolbar from './EditorToolbar.svelte';
    import FormattingControls from './FormattingControls.svelte';
    import ActionPicker from './ActionPicker.svelte';
    import EmojiPicker from './EmojiPicker.svelte';
    import { findEmojiTrigger, searchEmojis, insertEmoji, completeEmojiInput } from '../core/emoji-completion.js';
    import {
        actionsForSurface,
        getAction,
        canRunAction,
        runAction,
        createActionContext,
        mapActionContext,
    } from '../core/actions.js';
    import SearchPanel from './SearchPanel.svelte';
    import { safeLink } from '../core/blocks.js';
    import { normalizeVideoSource } from '../core/media-sources.js';

    let {
        initialDocument,
        editable = true,
        ariaLabel = 'Rich text content',
        isImageSource,
        isFileSource,
        resolveGallery = null,
        customBlocks = [],
        onChange = () => {},
        onReady = () => {},
        onRequestImage = null,
        onRequestMedia = null,
        onRequestPatterns = null,
        onSavePattern = null,
        header,
        footer,
        toolbarActions,
    } = $props();
    const initial = untrack(() => initialDocument);
    const initialBlocks = untrack(() => customBlocks);
    const instanceId = $props.id();
    const emojiId = instanceId + '-emoji';
    const linkId = instanceId + '-link';
    const locked = $derived(!editable);
    let editor = $state.raw(null);
    let transaction = $state(0);
    let slash = $state.raw(null);
    let slashIndex = $state(0);
    let slashSuppressed = false;
    let emoji = $state.raw(null);
    let emojiIndex = $state(0);
    let emojiSuppressed = null;
    const emojiOptions = $derived(emoji ? searchEmojis(emoji.query) : []);
    let bubble = $state.raw(null);
    let linkOpen = $state(false);
    let linkContext = null;
    let linkField = $state(null);
    let linkUrl = $state('');
    let linkError = $state('');
    let findOpen = $state(false);
    let canvas;
    let root;

    $effect(() => {
        const instance = editor;
        const allowed = editable;
        if (!instance) return;
        untrack(() => {
            instance.setEditable(allowed, false);
            transaction++;
            if (!allowed) {
                slash = null;
                emoji = null;
                bubble = null;
                linkOpen = false;
            }
        });
    });
    $effect(() => {
        if (linkOpen && linkField) linkField.focus();
    });
    $effect(() => {
        const field = editor?.view.dom;
        if (!field) return;
        field.setAttribute('aria-autocomplete', 'list');
        if (emoji && !locked) {
            field.setAttribute('aria-controls', emojiId + '-list');
            if (emojiOptions[emojiIndex])
                field.setAttribute('aria-activedescendant', emojiId + '-option-' + emojiIndex);
            else field.removeAttribute('aria-activedescendant');
        } else {
            field.removeAttribute('aria-controls');
            field.removeAttribute('aria-activedescendant');
        }
    });

    export function setEditable(value) {
        editable = !!value;
    }

    function documentChanged() {
        onChange(serializeDocument(editor), documentStats(editor));
    }

    function availableActions(surface, query = '') {
        return actionsForSurface(surface, query, editor).filter(
            (action) =>
                (onRequestImage || onRequestMedia || !['image', 'imageDetails'].includes(action.external)) &&
                (onRequestMedia ||
                    !['file', 'fileDetails', 'video', 'videoDetails', 'gallery', 'galleryDetails'].includes(
                        action.external,
                    )) &&
                (onRequestPatterns || action.external !== 'patterns'),
        );
    }

    function selectionChanged() {
        if (!editor) return;
        const { from, to, empty, $from: anchor } = editor.state.selection;
        if (!empty && editor.state.selection instanceof TextSelection && editor.isFocused) {
            const start = editor.view.coordsAtPos(from);
            const end = editor.view.coordsAtPos(to);
            bubble = {
                x: Math.max(16, Math.min(window.innerWidth - 340, (start.left + end.left) / 2 - 165)),
                y: Math.max(10, start.top - 52),
            };
        } else bubble = null;
        if (slash?.manual) {
            emoji = null;
            return;
        }
        const trigger =
            editor.isFocused && editor.isEditable && !locked && !editor.view.composing
                ? findEmojiTrigger(editor.state)
                : null;
        if (!trigger) {
            emoji = null;
            emojiSuppressed = null;
        } else if (emojiSuppressed !== trigger.from) {
            const rect = editor.view.coordsAtPos(from);
            const same = emoji?.from === trigger.from && emoji?.query === trigger.query;
            emojiIndex = same ? Math.min(emojiIndex, Math.max(0, searchEmojis(trigger.query).length - 1)) : 0;
            emoji = {
                ...trigger,
                x: Math.max(8, Math.min(window.innerWidth - 348, rect.left)),
                y: Math.max(8, Math.min(window.innerHeight - 380, rect.bottom + 8)),
            };
            bubble = null;
            slash = null;
            return;
        } else emoji = null;
        const before = anchor.parent.isTextblock ? anchor.parent.textBetween(0, anchor.parentOffset, '\n') : '';
        const match = /(?:^|\s)\/([^/\n]*)$/u.exec(before);
        if (match && !slashSuppressed && empty && !editor.isActive('codeBlock') && !editor.isActive('mermaid')) {
            const rect = editor.view.coordsAtPos(from);
            const trigger = { from: from - match[1].length - 1, to: from };
            slash = {
                query: match[1],
                ...trigger,
                context: createActionContext(editor.state, trigger),
                surface: 'slash',
                manual: false,
                x: Math.max(8, Math.min(window.innerWidth - 368, rect.left)),
                y: Math.max(8, Math.min(window.innerHeight - 430, rect.bottom + 8)),
            };
            slashIndex = Math.min(slashIndex, Math.max(0, availableActions('slash', match[1]).length - 1));
        } else {
            slash = null;
            if (!match) slashSuppressed = false;
        }
    }

    function closeEmoji(suppress = true) {
        if (suppress && emoji) emojiSuppressed = emoji.from;
        emoji = null;
        emojiIndex = 0;
    }

    function chooseEmoji(id) {
        if (!editor || locked || !emoji) return;
        const trigger = emoji;
        closeEmoji(false);
        if (editor.commands.command(insertEmoji(trigger, id))) editor.commands.focus();
    }

    function closeActions(focus = true) {
        slash = null;
        slashSuppressed = true;
        if (focus) editor?.commands.focus();
    }

    function openActions(event = null, surface = 'slash') {
        if (!editor || locked) return;
        closeEmoji();
        const rect =
            event?.currentTarget?.getBoundingClientRect() || editor.view.coordsAtPos(editor.state.selection.from);
        const context = slash?.context || createActionContext(editor.state);
        slash = {
            query: '',
            manual: true,
            surface,
            context,
            x: Math.max(8, Math.min(window.innerWidth - 368, rect.left)),
            y: Math.max(8, Math.min(window.innerHeight - 430, rect.bottom + 8)),
        };
        slashIndex = 0;
        bubble = null;
    }

    function chooseAction(id, context = null) {
        if (!editor || locked) return;
        closeEmoji();
        const action = getAction(id, editor);
        const captured = context || slash?.context || createActionContext(editor.state);
        if (
            !canRunAction(editor, id, captured) ||
            (['image', 'imageDetails'].includes(action.external) && !onRequestImage && !onRequestMedia) ||
            (['file', 'fileDetails', 'video', 'videoDetails', 'gallery', 'galleryDetails'].includes(action.external) &&
                !onRequestMedia)
        )
            return;
        slash = null;
        slashIndex = 0;
        slashSuppressed = true;
        bubble = null;
        if (action.external === 'link') {
            linkContext = captured;
            const selection = captured.bookmark.resolve(editor.state.doc);
            const mark = selection.$from.marks().find((mark) => mark.type.name === 'link');
            linkUrl = mark?.attrs.href || '';
            linkError = '';
            linkOpen = true;
        } else if (
            [
                'image',
                'imageDetails',
                'file',
                'fileDetails',
                'video',
                'videoDetails',
                'gallery',
                'galleryDetails',
            ].includes(action.external)
        ) {
            const kind = action.external.replace('Details', '');
            const selection = captured.bookmark.resolve(editor.state.doc);
            requestMedia(kind, {
                editor,
                index: action.external.endsWith('Details') ? selection.$from.index(0) : null,
                ...(action.external.endsWith('Details')
                    ? { position: nodePosition({ ...editor.state, selection }, kind) }
                    : {}),
                range: action.external.endsWith('Details')
                    ? null
                    : captured.range || { from: selection.to, to: selection.to },
            });
        } else if (action.external === 'patterns') onRequestPatterns?.({ editor, context: captured });
        else if (action.external === 'find') findOpen = !findOpen;
        else runAction(editor, id, captured);
    }

    function requestMedia(kind, request) {
        const handler = kind === 'image' && onRequestImage ? onRequestImage : onRequestMedia;
        handler?.({ ...request, kind });
    }

    function openBlocks(event) {
        openActions(event);
    }

    function applyLink(event) {
        event.preventDefault();
        if (!safeLink(linkUrl)) {
            linkError = 'Use https://, http://, mailto:, /path, or #section.';
            return;
        }
        if (runAction(editor, 'link', linkContext, { href: linkUrl })) {
            linkOpen = false;
            linkContext = null;
        }
    }

    onMount(() => {
        editor = createEditor({
            mediaDetailsKinds: [
                ...(onRequestImage || onRequestMedia ? ['image'] : []),
                ...(onRequestMedia ? ['file', 'video', 'gallery'] : []),
            ],
            element: canvas,
            document: initial,
            editable,
            isImageSource,
            isFileSource,
            resolveGallery,
            customBlocks: initialBlocks,
            editorProps: {
                attributes: {
                    class: 'tiptap writing-document',
                    role: 'textbox',
                    'aria-label': ariaLabel,
                    'aria-multiline': 'true',
                    spellcheck: 'true',
                },
                handleScrollToSelection: (view) => {
                    if (!findOpen) return false;
                    const rect = view.coordsAtPos(view.state.selection.from);
                    const toolbar = root.querySelector('.editor-toolbars').getBoundingClientRect();
                    const top = Math.max(16, toolbar.bottom + 16);
                    if (rect.top < top) window.scrollBy(0, rect.top - top);
                    else if (rect.bottom > window.innerHeight - 30)
                        window.scrollBy(0, rect.bottom - window.innerHeight + 30);
                    return true;
                },
                handlePaste: (view, event) => {
                    const selection = view.state.selection;
                    if (
                        !onRequestMedia ||
                        locked ||
                        !selection.empty ||
                        !['doc', 'section', 'column'].includes(
                            selection.$from.node(selection.$from.depth - 1)?.type.name,
                        ) ||
                        selection.$from.parent.type.name !== 'paragraph' ||
                        selection.$from.parent.content.size !== 0
                    )
                        return false;
                    const video = normalizeVideoSource(event.clipboardData?.getData('text/plain') || '');
                    if (!video) return false;
                    requestMedia('video', {
                        editor,
                        index: null,
                        range: { from: selection.from, to: selection.to },
                        sourceUrl: video.sourceUrl,
                    });
                    return true;
                },
                handleDoubleClickOn: (view, _pos, node, position, _event, direct) => {
                    if (!direct || locked || !['image', 'file', 'video', 'gallery'].includes(node.type.name))
                        return false;
                    const kind = node.type.name;
                    if (kind === 'image' ? !onRequestImage && !onRequestMedia : !onRequestMedia) return false;
                    requestMedia(kind, {
                        editor,
                        index: view.state.doc.resolve(position).index(0),
                        position,
                        range: null,
                    });
                    return true;
                },
                handleTextInput: (view, from, to, text) => {
                    if (!editor || locked || view.composing || slash?.manual) return false;
                    const trigger = findEmojiTrigger(editor.state);
                    if (trigger && emojiSuppressed === trigger.from) return false;
                    return completeEmojiInput(editor, from, to, text);
                },
                handleKeyDown: (_view, event) => {
                    if (event.isComposing || event.keyCode === 229) return false;
                    if (emoji && !locked) {
                        if (event.key === 'Escape') {
                            closeEmoji();
                            return true;
                        }
                        if (
                            !event.shiftKey &&
                            !event.ctrlKey &&
                            !event.metaKey &&
                            !event.altKey &&
                            (event.key === 'ArrowDown' || event.key === 'ArrowUp')
                        ) {
                            if (!emojiOptions.length) return false;
                            emojiIndex =
                                (emojiIndex + (event.key === 'ArrowDown' ? 1 : -1) + emojiOptions.length) %
                                emojiOptions.length;
                            return true;
                        }
                        if (
                            !event.shiftKey &&
                            !event.ctrlKey &&
                            !event.metaKey &&
                            !event.altKey &&
                            (event.key === 'Enter' || event.key === 'Tab') &&
                            emojiOptions[emojiIndex]
                        ) {
                            chooseEmoji(emojiOptions[emojiIndex].id);
                            return true;
                        }
                    }
                    if (!slash) return false;
                    const options = availableActions(slash.surface || 'slash', slash.query);
                    if (event.key === 'Escape') {
                        closeActions(false);
                        return true;
                    }
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        const direction = event.key === 'ArrowDown' ? 1 : -1;
                        for (let i = 0; i < options.length; i++) {
                            slashIndex = (slashIndex + direction + options.length) % options.length;
                            if (canRunAction(editor, options[slashIndex].id, slash.context)) break;
                        }
                        return true;
                    }
                    if (event.key === 'Enter' && options.length) {
                        chooseAction(options[slashIndex].id);
                        return true;
                    }
                    return false;
                },
            },
            onUpdate: () => {
                documentChanged();
                selectionChanged();
            },
            onSelectionUpdate: selectionChanged,
            onFocus: selectionChanged,
            onTransaction: ({ transaction: tr }) => {
                transaction++;
                if (slash?.context) slash = { ...slash, context: mapActionContext(slash.context, tr) };
                if (linkContext) linkContext = mapActionContext(linkContext, tr);
            },
            onBlur: ({ event }) => {
                if (!(event.relatedTarget instanceof Element && event.relatedTarget.closest('.selection-tools')))
                    bubble = null;
                closeEmoji(false);
            },
        });
        const mediaDetailsRequested = ({ kind, position }) => {
            if (locked || !Number.isInteger(position)) return;
            requestMedia(kind, { editor, index: editor.state.doc.resolve(position).index(0), position, range: null });
        };
        editor.on('mediaDetailsRequested', mediaDetailsRequested);
        documentChanged();
        onReady(editor);
        const reposition = (event) => {
            if (event.target instanceof Element && event.target.closest('.action-picker, .emoji-picker')) return;
            if (editor.isFocused) selectionChanged();
            else {
                bubble = null;
                emoji = null;
                if (!slash?.manual) slash = null;
            }
        };
        window.addEventListener('scroll', reposition, true);
        window.addEventListener('resize', reposition);
        const dismissActions = (event) => {
            if (
                emoji &&
                event.target instanceof Element &&
                !event.target.closest('.emoji-picker') &&
                !editor.view.dom.contains(event.target)
            )
                closeEmoji();
            if (
                slash?.manual &&
                event.target instanceof Element &&
                !event.target.closest('.action-picker, .selection-tools, .writing-toolbar, .block-gutter')
            )
                closeActions(false);
        };
        window.addEventListener('pointerdown', dismissActions);
        const globalKey = (event) => {
            if (event.isComposing || event.keyCode === 229) return;
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key === '/' &&
                event.target instanceof Element &&
                root.contains(event.target)
            ) {
                event.preventDefault();
                openActions();
            }
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === 'f' &&
                event.target instanceof Element &&
                root.contains(event.target)
            ) {
                event.preventDefault();
                findOpen = true;
            }
            if (event.key === 'Escape') {
                const restoreFocus = findOpen || linkOpen;
                findOpen = false;
                closeEmoji();
                linkOpen = false;
                linkContext = null;
                slash = null;
                if (restoreFocus) {
                    event.preventDefault();
                    editor.commands.focus();
                }
            }
        };
        root.addEventListener('keydown', globalKey);
        return () => {
            window.removeEventListener('scroll', reposition, true);
            window.removeEventListener('resize', reposition);
            root.removeEventListener('keydown', globalKey);
            window.removeEventListener('pointerdown', dismissActions);
            editor.off('mediaDetailsRequested', mediaDetailsRequested);
            editor.destroy();
        };
    });
</script>

<div class="rich-text-editor" bind:this={root}>
    <section class="writing-sheet" aria-label="Document editor">
        <div class="editor-toolbars">
            <EditorToolbar
                {editor}
                {transaction}
                {locked}
                {findOpen}
                imageEnabled={!!(onRequestImage || onRequestMedia)}
                onaction={(id) => chooseAction(id, createActionContext(editor.state))}
                oninsert={openBlocks}
                ontools={(event) => openActions(event, 'toolbar')}
                onsymbols={(event) => openActions(event, 'symbols')}
            >
                {@render toolbarActions?.()}
            </EditorToolbar>
            {#if findOpen && editor}<SearchPanel
                    {editor}
                    {locked}
                    onclose={() => {
                        findOpen = false;
                        editor.commands.focus();
                    }}
                />{/if}
        </div>
        <div class="writing-surface">
            {@render header?.()}
            <div class="tiptap-host"
                ><div bind:this={canvas}></div>{#if editor}<BlockGutter
                        {editor}
                        {locked}
                        onblocks={openBlocks}
                        onpattern={onSavePattern
                            ? (index) =>
                                  onSavePattern({
                                      editor,
                                      document: {
                                          version: 1,
                                          type: 'doc',
                                          content: [editor.state.doc.child(index).toJSON()],
                                      },
                                  })
                            : null}
                        onimage={onRequestImage || onRequestMedia
                            ? (index) => requestMedia('image', { editor, index, range: null })
                            : null}
                        onmedia={onRequestMedia
                            ? (kind, index) => requestMedia(kind, { editor, index, range: null })
                            : null}
                    />{/if}</div
            >
        </div>
        {@render footer?.()}
    </section>
    {#if slash && editor}
        <ActionPicker
            {editor}
            {transaction}
            {locked}
            picker={slash}
            index={slashIndex}
            imageEnabled={!!(onRequestImage || onRequestMedia)}
            mediaEnabled={!!onRequestMedia}
            patternsEnabled={!!onRequestPatterns}
            onquery={(query) => {
                slash = { ...slash, query };
                slashIndex = 0;
            }}
            onindex={(index) => {
                slashIndex = index;
            }}
            onchoose={(id) => chooseAction(id)}
            onclose={closeActions}
        />
    {/if}
    {#if emoji && editor && !locked}
        <EmojiPicker
            id={emojiId}
            picker={emoji}
            options={emojiOptions}
            index={emojiIndex}
            onindex={(index) => {
                emojiIndex = index;
            }}
            onchoose={chooseEmoji}
            onclose={() => closeEmoji()}
        />
    {/if}
    {#if bubble && editor && !locked && !slash && !emoji}
        <div
            class="selection-tools"
            style:left="{bubble.x}px"
            style:top="{bubble.y}px"
            role="toolbar"
            aria-label="Selected text formatting"
        >
            <FormattingControls
                {editor}
                {transaction}
                {locked}
                onaction={(id) => chooseAction(id, createActionContext(editor.state))}
            />
        </div>
    {/if}
    {#if linkOpen}
        <div class="link-popover" role="dialog" aria-label="Edit link" tabindex="-1">
            <form onsubmit={applyLink}
                ><label for={linkId}>Link address</label><input
                    id={linkId}
                    bind:this={linkField}
                    type="text"
                    inputmode="url"
                    autocapitalize="off"
                    spellcheck="false"
                    placeholder="https://example.com"
                    bind:value={linkUrl}
                />{#if linkError}<p class="error" role="alert">{linkError}</p>{/if}<div
                    ><button class="button button-small" type="submit">Apply link</button><button
                        type="button"
                        class="button button-secondary button-small"
                        onclick={() => {
                            runAction(editor, 'unlink', linkContext);
                            linkOpen = false;
                            linkContext = null;
                        }}>Remove</button
                    ><button
                        class="text-link"
                        type="button"
                        onclick={() => {
                            linkOpen = false;
                            linkContext = null;
                            editor.commands.focus();
                        }}>Cancel</button
                    ></div
                ></form
            >
        </div>
    {/if}
</div>
