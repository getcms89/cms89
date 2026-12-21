<script>
    import { onMount, tick, untrack } from 'svelte';
    import { insertPattern, selectedBlocks } from '../editor/core/patterns.js';
    import { withinDocumentLimits } from './document-limits.js';
    let { config, editor, request, onclose, validateDocument = withinDocumentLimits } = $props();
    let dialog;
    let heading;
    const initial = untrack(() => request);
    let mode = $state(initial.mode || 'insert');
    let name = $state('');
    let query = $state('');
    let offset = $state(0);
    let total = $state(0);
    let items = $state.raw([]);
    let loading = $state(false);
    let working = $state(false);
    let writingReplacement = $state(false);
    let error = $state('');
    let replacement = $state.raw(null);
    let replacementIssue = $state(null);
    let title = $derived(
        {
            insert: 'Your pattern library',
            save: 'Save a pattern',
            replace: replacement ? 'Review replacement' : 'Choose a pattern to replace',
            done: 'Pattern replaced',
        }[mode],
    );
    const document = untrack(() => initial.document || selectedBlocks(editor.state));
    const limit = 20;
    let generation = 0;
    let timer;
    let alive = false;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- request bookkeeping, never rendered
    const controllers = new Set();

    function stop() {
        alive = false;
        ++generation;
        clearTimeout(timer);
        for (const controller of controllers) controller.abort();
        controllers.clear();
    }
    function close() {
        if (writingReplacement) return;
        stop();
        dialog.close();
    }
    function closed() {
        stop();
        onclose();
    }
    async function api(url, options = {}) {
        const controller = new AbortController();
        controllers.add(controller);
        const timeout = options.method === 'PUT' ? setTimeout(() => controller.abort(), 15000) : undefined;
        try {
            const response = await fetch(url, {
                credentials: 'same-origin',
                ...options,
                signal: controller.signal,
                headers: { Accept: 'application/json', ...options.headers },
            });
            const body = await response.json().catch(() => ({}));
            if (!response.ok || response.redirected) {
                throw Object.assign(
                    new Error(
                        body.message || body.detail || 'Could not load patterns. Check your session and try again.',
                    ),
                    { status: response.status },
                );
            }
            return body;
        } finally {
            clearTimeout(timeout);
            controllers.delete(controller);
        }
    }
    async function load(nextOffset = 0) {
        if (!alive) return;
        const token = ++generation;
        offset = nextOffset;
        loading = true;
        error = '';
        try {
            const url = new URL(config.patternsUrl, window.location.origin);
            url.searchParams.set('search', query);
            url.searchParams.set('offset', String(nextOffset));
            url.searchParams.set('limit', String(limit));
            const result = await api(url);
            if (!alive || token !== generation) return;
            items = result.items;
            total = result.total;
        } catch (failure) {
            if (alive && token === generation) error = failure.message;
        } finally {
            if (alive && token === generation) loading = false;
        }
    }
    function search(value) {
        query = value;
        clearTimeout(timer);
        ++generation;
        timer = setTimeout(() => load(), 250);
    }
    async function focusHeading() {
        await tick();
        if (alive) heading?.focus();
    }
    function switchMode(next) {
        ++generation;
        clearTimeout(timer);
        const sameMode = mode === next;
        mode = next;
        error = '';
        loading = false;
        replacement = null;
        replacementIssue = null;
        if (next === 'replace') {
            if (!sameMode) query = '';
            void load(sameMode ? offset : 0);
        }
        void focusHeading();
    }
    async function reviewReplacement(id) {
        if (!alive || working) return;
        working = true;
        error = '';
        try {
            const pattern = await api(config.patternsUrl + '/' + id);
            if (!alive) return;
            if (
                pattern.id !== id ||
                typeof pattern.name !== 'string' ||
                !Number.isInteger(pattern.version) ||
                pattern.version < 1 ||
                !Array.isArray(pattern.document?.content)
            ) {
                throw new Error('Could not read this pattern. Check the library and try again.');
            }
            replacement = pattern;
            replacementIssue = null;
            await focusHeading();
        } catch (failure) {
            if (alive) {
                if (failure.status === 404) {
                    replacementIssue = 'removed';
                    if (!replacement) await load(items.length > 1 ? offset : Math.max(0, offset - limit));
                    if (alive) error = 'This pattern was removed. Choose another pattern or create a new one.';
                } else error = failure.message;
            }
        } finally {
            if (alive) working = false;
        }
    }
    async function insert(id) {
        if (!alive || working) return;
        working = true;
        error = '';
        try {
            const pattern = await api(config.patternsUrl + '/' + id);
            if (!alive) return;
            let limitsExceeded = false;
            const inserted = insertPattern(editor, pattern.document, initial.context, (candidate) => {
                limitsExceeded = !validateDocument(candidate);
                return !limitsExceeded;
            });
            if (!inserted)
                throw new Error(
                    limitsExceeded
                        ? 'This pattern would make the document too large or complex to save. Try a smaller pattern or remove some existing blocks.'
                        : 'This pattern cannot be inserted here. Check the document block limits and try another position.',
                );
            close();
        } catch (failure) {
            if (alive) error = failure.message;
        } finally {
            if (alive) working = false;
        }
    }
    async function save(event) {
        event.preventDefault();
        const replacing = mode === 'replace';
        if (!alive || working || (replacing && (!replacement || replacementIssue))) return;
        working = true;
        error = '';
        writingReplacement = replacing;
        try {
            const saved = await api(replacing ? config.patternsUrl + '/' + replacement.id : config.patternsUrl, {
                method: replacing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': config.csrf },
                body: JSON.stringify({
                    name: replacing ? replacement.name : name,
                    version: replacing ? replacement.version : 0,
                    document,
                }),
            });
            if (!alive) return;
            if (
                typeof saved?.id !== 'string' ||
                !/^[a-f0-9]{32}$/.test(saved.id) ||
                !Number.isInteger(saved.version) ||
                saved.version < 1 ||
                (replacing && (saved.id !== replacement.id || saved.version !== replacement.version + 1))
            ) {
                throw new Error('The save could not be confirmed. Check the pattern library before trying again.');
            }
            if (replacing) {
                mode = 'done';
                await focusHeading();
            } else close();
        } catch (failure) {
            if (
                alive &&
                replacing &&
                (failure.status === 409 || failure.status === undefined || failure.status >= 500)
            ) {
                replacementIssue = 'recheck';
                error =
                    failure.status === 409
                        ? 'This pattern changed since you opened it. Review the latest version before replacing it.'
                        : 'The replacement could not be confirmed. Review the latest version before trying again.';
            } else if (alive && replacing && failure.status === 404) {
                replacementIssue = 'removed';
                error = 'This pattern was removed. Choose another pattern or create a new one.';
            } else if (alive) error = failure.message;
        } finally {
            if (alive) {
                working = false;
                writingReplacement = false;
            }
        }
    }

    function previewText(node) {
        if (node.type === 'text') return node.text ?? '';
        if (node.type === 'hardBreak') return ' ';
        if (Array.isArray(node.content) && node.content.length)
            return node.content.map(previewText).join(node.type === 'paragraph' || node.type === 'heading' ? '' : ' ');
        const { alt, caption, title } = node.attrs ?? {};
        return [alt, caption, title].find((value) => typeof value === 'string' && value.trim()) ?? '';
    }

    const previewBlocks = 4;
    function excerpt(block) {
        const value = previewText(block).replace(/\s+/g, ' ').trim();
        if (value.length > 160) return value.slice(0, 157) + '…';
        const label = block.type.replace(/([a-z])([A-Z])/g, '$1 $2');
        return value || label.charAt(0).toUpperCase() + label.slice(1);
    }

    onMount(() => {
        alive = true;
        dialog.showModal();
        if (mode === 'insert') load();
        return stop;
    });
</script>

{#snippet preview(label, content)}
    <section class="pattern-preview">
        <h3>{label}</h3>
        <ul>
            {#each content.slice(0, previewBlocks) as block}<li>{excerpt(block)}</li>{/each}
        </ul>
        {#if content.length > previewBlocks}<p class="microcopy"
                >And {content.length - previewBlocks} more {content.length - previewBlocks === 1
                    ? 'block'
                    : 'blocks'}</p
            >{/if}
    </section>
{/snippet}

<dialog
    bind:this={dialog}
    class="pattern-dialog"
    aria-label={title}
    onclose={closed}
    oncancel={(event) => {
        event.preventDefault();
        close();
    }}
>
    <div class="dialog-heading"
        ><div><p class="eyebrow">Reusable blocks</p><h2 bind:this={heading} tabindex="-1">{title}</h2></div><button
            class="icon-button"
            type="button"
            aria-label="Close patterns"
            disabled={writingReplacement}
            onclick={close}>×</button
        ></div
    >
    {#if error}<p class="form-alert" role="alert">{error}</p>{/if}
    {#if mode === 'save'}
        <form onsubmit={save} class="pattern-save-form">
            <p
                >Save {document.content.length}
                {document.content.length === 1 ? 'block' : 'blocks'} for everyone editing this site. Inserting a pattern makes
                an independent copy.</p
            >
            <label for="pattern-name">Pattern name</label><input
                id="pattern-name"
                maxlength="120"
                required
                bind:value={name}
                placeholder="For example, Newsletter invitation"
                disabled={working}
            />
            <div class="dialog-actions">
                <button class="button" type="submit" disabled={working || !name.trim()}
                    >{working ? 'Saving…' : 'Save pattern'}</button
                >
                <button
                    class="button button-secondary"
                    type="button"
                    disabled={working}
                    onclick={() => switchMode('replace')}>Replace a saved pattern</button
                >
                <button class="button button-secondary" type="button" onclick={close}>Cancel</button>
            </div>
        </form>
    {:else if mode === 'done'}
        <p role="status"><strong>{replacement.name}</strong> is ready to insert using the updated blocks.</p>
        <button class="button" type="button" onclick={close}>Done</button>
    {:else if replacement}
        <form onsubmit={save} class="pattern-save-form">
            <p
                >Replace <strong>{replacement.name}</strong> with the selected blocks. Future insertions use the updated pattern.
                Copies already inserted into pages or posts keep their content.</p
            >
            <div class="pattern-comparison">
                {@render preview('Current pattern', replacement.document.content)}
                {@render preview('Selected blocks', document.content)}
            </div>
            <div class="dialog-actions">
                {#if replacementIssue === 'recheck'}
                    <button
                        class="button"
                        type="button"
                        disabled={working}
                        onclick={() => reviewReplacement(replacement.id)}>Review latest version</button
                    >
                {:else if !replacementIssue}
                    <button class="button" type="submit" disabled={working}
                        >{working ? 'Replacing…' : 'Replace pattern'}</button
                    >
                {/if}
                <button
                    class="button button-secondary"
                    type="button"
                    disabled={working}
                    onclick={() => switchMode('replace')}>Choose another pattern</button
                >
                {#if replacementIssue === 'removed'}
                    <button
                        class="button button-secondary"
                        type="button"
                        disabled={working}
                        onclick={() => switchMode('save')}>Save as a new pattern</button
                    >
                {/if}
            </div>
        </form>
    {:else}
        <div class="pattern-library-tools">
            <label class="sr-only" for="pattern-search">Search patterns</label><input
                id="pattern-search"
                type="search"
                maxlength="100"
                value={query}
                placeholder="Find a pattern…"
                disabled={working}
                oninput={(event) => search(event.currentTarget.value)}
            />
            <button
                class="button button-secondary button-small"
                disabled={working}
                type="button"
                onclick={() => switchMode('save')}
                >{mode === 'replace' ? 'Save as a new pattern' : 'Save selected blocks'}</button
            >
        </div>
        <p class="microcopy"
            >{mode === 'replace'
                ? 'Choose the pattern you want to replace with the selected blocks.'
                : 'Patterns insert a copy of saved blocks. Later edits stay local to this document.'}</p
        >
        <div class="pattern-results" aria-busy={loading || working}>
            {#if loading}<p role="status">Loading patterns…</p>
            {:else}{#each items as pattern}<button
                        class="pattern-choice"
                        type="button"
                        disabled={working}
                        onclick={() => (mode === 'replace' ? reviewReplacement(pattern.id) : insert(pattern.id))}
                        ><span class="pattern-glyph" aria-hidden="true">▣</span><span
                            ><strong>{pattern.name}</strong><small
                                >{pattern.blocks} {pattern.blocks === 1 ? 'block' : 'blocks'}</small
                            ></span
                        ><span aria-hidden="true">{mode === 'replace' ? '›' : '＋'}</span></button
                    >
                {:else}<p class="empty-state"
                        >{query
                            ? 'No patterns match your search.'
                            : mode === 'replace'
                              ? 'There are no saved patterns to replace.'
                              : 'Save your first pattern from a block’s ⋮ menu, or select blocks and save them here.'}</p
                    >{/each}{/if}
        </div>
        <div class="pattern-library-footer"
            ><a href={config.patternsAdminUrl} target="_blank" rel="noopener noreferrer">Manage patterns ↗</a><div
                ><button
                    type="button"
                    disabled={loading || working || offset === 0}
                    onclick={() => load(Math.max(0, offset - limit))}>Previous</button
                ><span>{total ? offset + 1 : 0}–{Math.min(offset + limit, total)} of {total}</span><button
                    type="button"
                    disabled={loading || working || offset + limit >= total}
                    onclick={() => load(offset + limit)}>Next</button
                ></div
            ></div
        >
    {/if}
</dialog>

<style>
    .pattern-comparison {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
        gap: 10px;
    }
    .pattern-preview {
        background: var(--paper);
        color: var(--ink);
        border: 1px solid var(--line);
        border-radius: 10px;
        padding: 12px;
        overflow-wrap: anywhere;
    }
    .pattern-preview h3 {
        font-size: 0.85rem;
        margin: 0 0 8px;
    }
    .pattern-preview ul {
        margin: 0;
        padding-left: 20px;
        font-size: 0.82rem;
    }
    .pattern-preview li + li {
        margin-top: 5px;
    }
    .pattern-preview .microcopy {
        margin-bottom: 0;
    }
</style>
