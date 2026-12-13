<script>
    let {
        value = {},
        options = $bindable([]),
        request,
        manageUrl,
        disabled = false,
        onchange,
        onbusy = () => {},
    } = $props();
    const id = $props.id();
    let title = $state('');
    let error = $state('');
    let busy = $state(false);
    let dialog = $state();
    const update = (patch) => onchange({ seriesId: value.seriesId ?? null, showToc: value.showToc ?? false, ...patch });
    async function refresh() {
        error = '';
        try {
            options = (await request('GET')).items;
        } catch (e) {
            error = e.message;
        }
    }
    async function create(event) {
        event.preventDefault();
        if (busy || disabled) return;
        busy = true;
        onbusy(true);
        error = '';
        try {
            const item = await request('POST', { title });
            options = [...options, item].sort((a, b) => a.title.localeCompare(b.title));
            update({ seriesId: item.id });
            title = '';
            dialog?.close();
        } catch (e) {
            error = e.message;
        } finally {
            busy = false;
            onbusy(false);
        }
    }
</script>

<details class="settings-section" aria-label="Reading settings">
    <summary>Reading</summary>
    {#if error && !dialog?.open}<p class="form-alert" role="alert">{error}</p>{/if}
    <label for={id + '-series'}>Post series</label>
    <select
        id={id + '-series'}
        value={value.seriesId ?? ''}
        {disabled}
        onchange={(event) => update({ seriesId: event.currentTarget.value || null })}
    >
        <option value="">No series</option>{#each options as item}<option value={item.id}>{item.title}</option>{/each}
    </select>
    <div class="series-field-actions"
        ><button
            type="button"
            class="text-link"
            {disabled}
            onclick={() => {
                error = '';
                dialog.showModal();
            }}>Create series</button
        ><button type="button" class="text-link" {disabled} onclick={refresh}>Refresh list</button>{#if manageUrl}<a
                class="text-link"
                href={manageUrl}
                target="_blank"
                rel="noopener noreferrer">Arrange series ↗</a
            >{/if}</div
    >
    <p class="microcopy">One ordered series per post. Series membership changes when you publish this post.</p>
    <label class="page-display-option"
        ><input
            type="checkbox"
            checked={value.showToc ?? false}
            {disabled}
            onchange={(event) => update({ showToc: event.currentTarget.checked })}
        /><span>Show table of contents</span></label
    >
    <p class="microcopy">Built from section headings when the post has at least two. Visitors can collapse it.</p>
</details>
<dialog
    bind:this={dialog}
    class="post-series-dialog"
    aria-label="Create a post series"
    oncancel={(event) => {
        if (busy) event.preventDefault();
    }}
>
    <form onsubmit={create}>
        <h2>Create a series</h2><p class="microcopy"
            >Create the name now. Add the introduction and arrange its posts in Series.</p
        >
        {#if error}<p class="form-alert" role="alert">{error}</p>{/if}
        <label for={id + '-new-title'}>Series title</label><input
            id={id + '-new-title'}
            bind:value={title}
            required
            maxlength="100"
            disabled={busy}
        />
        <div class="series-field-actions"
            ><button class="button button-small" type="submit" disabled={busy || !title.trim()}
                >{busy ? 'Creating…' : 'Create and select'}</button
            ><button
                class="button button-secondary button-small"
                type="button"
                disabled={busy}
                onclick={() => dialog.close()}>Cancel</button
            ></div
        >
    </form>
</dialog>

<style>
    .series-field-actions {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin: 12px 0;
    }
    .post-series-dialog {
        width: min(520px, calc(100vw - 32px));
        padding: 24px;
        color: var(--ink);
        background: var(--white);
        border: 1px solid var(--line);
        border-radius: 12px;
    }
    .post-series-dialog::backdrop {
        background: #102a2599;
    }
    .post-series-dialog h2 {
        margin: 0 0 10px;
        font-size: 1.3rem;
    }
</style>
