<script>
    import { untrack } from 'svelte';
    let {
        load,
        submit,
        prepare,
        timezone = 'UTC',
        version = 0,
        changed = false,
        disabled = false,
        draftBlocked = false,
        refresh = 0,
        focusRequest = null,
        onbusy = () => {},
        onstate = () => {},
        onfocused = () => {},
    } = $props();
    const id = $props.id();
    let state = $state.raw({ schedule: null, preview: null });
    let at = $state('');
    let days = $state(7);
    let busy = $state(false);
    let loaded = $state(false);
    let loadError = $state('');
    let message = $state('');
    let error = $state('');
    let copyMessage = $state('');
    let previewLink = $state(null);
    let section = $state(null);
    let dateField = $state(null);
    let daysField = $state(null);
    let latestRead = 0;
    let schedule = $derived(state.schedule);
    let due = $derived(schedule?.status === 'scheduled' && Date.parse(schedule.at) <= Date.now());
    let scheduleStatus = $derived(
        due
            ? 'Due'
            : ({ scheduled: 'Scheduled', paused: 'Paused', failed: 'Failed', processing: 'Publishing' }[
                  schedule?.status
              ] ?? 'Needs attention'),
    );
    let needsNewTime = $derived(due || schedule?.status === 'paused' || schedule?.status === 'failed');

    function local(value) {
        if (!value) return '';
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: timezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        }).formatToParts(new Date(value));
        const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
        return values.year + '-' + values.month + '-' + values.day + 'T' + values.hour + ':' + values.minute;
    }
    function display(value) {
        return new Intl.DateTimeFormat(undefined, {
            timeZone: timezone,
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(value));
    }
    function accept(value) {
        const next = value.schedule;
        if (next?.revision !== schedule?.revision || next?.at !== schedule?.at || next?.status !== schedule?.status) {
            at = Date.parse(next?.at) > Date.now() ? local(next.at) : '';
        }
        if (value.preview?.url !== state.preview?.url) copyMessage = '';
        state = value;
        onstate(value);
    }

    async function readState() {
        const read = ++latestRead;
        loadError = '';
        try {
            const value = await load();
            if (read !== latestRead) return;
            accept(value);
            loaded = true;
        } catch (reason) {
            if (read === latestRead) loadError = reason.message;
        }
    }

    $effect(() => {
        refresh;
        untrack(readState);
        return () => {
            ++latestRead;
        };
    });

    // The toolbar asks for a field; it can only take focus once the state has loaded and enabled it.
    $effect(() => {
        if (!focusRequest || !loaded) return;
        const field = focusRequest.field === 'share' ? daysField : dateField;
        const target = field && !field.disabled ? field : section;
        target?.focus({ preventScroll: true });
        target?.scrollIntoView?.({ block: 'nearest' });
        untrack(onfocused);
    });

    async function copyPreviewLink() {
        const url = state.preview?.url;
        if (!url) return;
        try {
            await navigator.clipboard.writeText(url);
            if (state.preview?.url === url) copyMessage = 'Preview link copied.';
        } catch {
            if (state.preview?.url !== url) return;
            copyMessage = 'Copy the selected link.';
            previewLink?.focus();
            previewLink?.select();
        }
    }

    async function act(action) {
        const capturesDraft = action === 'schedule' || action === 'share';
        if (!loaded || busy || disabled || (capturesDraft && draftBlocked)) return;
        const scheduleRevision = schedule?.revision ?? null;
        const previewId = state.preview?.id ?? null;
        busy = true;
        error = '';
        message = '';
        onbusy(true);
        try {
            const payload = capturesDraft
                ? { action, version: await prepare(), at, days: Number(days) }
                : { action, version };
            if (action === 'schedule' || action === 'cancel') payload.scheduleRevision = scheduleRevision;
            else payload.previewId = previewId;
            if (action === 'schedule') payload.timezone = timezone;
            const updated = await submit(payload);
            ++latestRead;
            accept(updated);
            message = {
                schedule: 'Scheduled. Your latest saved draft goes live at that time.',
                cancel: 'Schedule cancelled. Your draft is kept.',
                share: 'Preview link is ready. Anyone with this link can read this saved version.',
                revoke: 'The preview link has been revoked.',
            }[action];
        } catch (e) {
            if (e.scheduleConflict) {
                ++latestRead;
                accept({ ...state, schedule: e.schedule });
            }
            error = e.message;
        } finally {
            busy = false;
            onbusy(false);
        }
    }
</script>

<section
    id="publication"
    class="settings-section publication-panel"
    aria-label="Publication"
    tabindex="-1"
    bind:this={section}
>
    <details>
        <summary
            ><span>Publication</span>{#if schedule}<small>{scheduleStatus}</small>{:else if state.preview}<small
                    >Preview link active</small
                >{/if}</summary
        >
        {#if loadError}
            <p class="form-alert" role="alert">{loadError}</p>
            <button type="button" class="text-link" disabled={disabled || busy} onclick={readState}
                >Refresh publication status</button
            >
        {:else if !loaded}
            <p class="settings-note" role="status">Loading publication status…</p>
        {/if}
        {#if error}<p class="form-alert" role="alert">{error}</p>{/if}
        {#if message}<p class="settings-note" role="status">{message}</p>{/if}
        {#if schedule}
            <div class="publication-summary">
                <span class="badge" class:badge-draft={schedule.status === 'paused' || schedule.status === 'failed'}
                    >{scheduleStatus}</span
                >
                {#if schedule.title}<strong>{schedule.title}</strong>{/if}
                <p><time datetime={schedule.at}>{display(schedule.at)}</time> · {timezone}</p>
            </div>
            {#if schedule.error}<p class="danger-text">{schedule.error}</p>{/if}
            {#if schedule.status === 'paused'}
                <p class="settings-note"
                    >A restore paused this schedule. Choose a future date and time to schedule your current draft.</p
                >
            {:else if schedule.status === 'failed'}
                <p class="settings-note"
                    >This publication needs a new schedule. Check your draft and choose a future date and time.</p
                >
            {:else if due}
                <p class="settings-note">This is due and goes live in a moment.</p>
            {:else}
                <p class="settings-note"
                    >Your latest saved draft goes live at this time, including changes you save before then.</p
                >
            {/if}
            {#if !needsNewTime && changed}
                <p class="settings-note">Save your draft to include your latest changes.</p>
            {/if}
        {:else if loaded}
            <p class="settings-note"
                >Choose when this goes live. Your latest saved draft is published at that time, so you can keep editing
                until then.</p
            >
        {/if}
        <label for={id + '-at'}>Publish date and time</label>
        <input
            id={id + '-at'}
            bind:this={dateField}
            type="datetime-local"
            bind:value={at}
            disabled={!loaded || disabled || busy || draftBlocked}
        />
        <p class="microcopy">Times use {timezone}.</p>
        <div class="publication-actions">
            <button
                type="button"
                class="button button-secondary button-small"
                disabled={!loaded || disabled || busy || draftBlocked || !at}
                onclick={() => act('schedule')}
                >{needsNewTime ? 'Schedule again' : schedule ? 'Change time' : 'Schedule'}</button
            >
            {#if schedule}<button
                    type="button"
                    class="text-link"
                    disabled={disabled || busy}
                    onclick={() => act('cancel')}>Cancel schedule</button
                >{/if}
        </div>
        <div class="publication-sharing">
            <h3>Share a draft preview</h3>
            <p class="microcopy"
                >A read-only snapshot. Updating the link replaces it and revokes the previous link. Forms are disabled.</p
            >
            <label for={id + '-days'}>Link expires after</label>
            <select
                id={id + '-days'}
                bind:this={daysField}
                bind:value={days}
                disabled={!loaded || disabled || busy || draftBlocked}
                ><option value={1}>1 day</option><option value={7}>7 days</option><option value={30}>30 days</option
                ></select
            >
            <div class="publication-actions"
                ><button
                    type="button"
                    class="button button-secondary button-small"
                    disabled={!loaded || disabled || busy || draftBlocked}
                    onclick={() => act('share')}>{state.preview ? 'Update preview link' : 'Create preview link'}</button
                >{#if state.preview}<button
                        type="button"
                        class="text-link"
                        disabled={disabled || busy}
                        onclick={() => act('revoke')}>Revoke link</button
                    >{/if}</div
            >
            {#if state.preview}
                <label for={id + '-link'}>Preview link</label><input
                    id={id + '-link'}
                    bind:this={previewLink}
                    type="url"
                    readonly
                    value={state.preview.url}
                    onclick={(event) => event.currentTarget.select()}
                />
                <p class="microcopy">Expires {display(state.preview.expiresAt)}.</p>
                <div class="publication-actions">
                    <button
                        type="button"
                        class="button button-secondary button-small"
                        disabled={disabled || busy}
                        onclick={copyPreviewLink}>Copy link</button
                    >
                    <a class="text-link" href={state.preview.url} target="_blank" rel="noopener noreferrer"
                        >Open shared preview ↗</a
                    >
                </div>
                {#if copyMessage}<p class="settings-note" role="status">{copyMessage}</p>{/if}
            {/if}
        </div>
    </details>
</section>

<style>
    .publication-panel summary {
        display: flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        font-size: 0.82rem;
        font-weight: 650;
        list-style: revert;
    }
    .publication-panel summary::before {
        content: '›';
        font-size: 1.1rem;
        transition: transform 0.12s;
    }
    .publication-panel details[open] > summary::before {
        transform: rotate(90deg);
    }
    .publication-panel summary small {
        font-size: 0.7rem;
        color: var(--muted);
        font-weight: 400;
    }
    .publication-panel details[open] > summary {
        margin-bottom: 16px;
    }
    .publication-panel h3 {
        font-size: 0.92rem;
        margin: 0 0 10px;
    }
    .publication-panel label {
        font-size: 0.8rem;
        margin-bottom: 7px;
    }
    .publication-panel input,
    .publication-panel select {
        max-width: 100%;
        font: inherit;
    }
    .publication-actions {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin: 12px 0;
    }
    .publication-sharing {
        margin-top: 20px;
        padding-top: 18px;
        border-top: 1px solid var(--line);
    }
    .publication-summary {
        line-height: 1.5;
        margin: 0 0 12px;
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: 8px;
        overflow-wrap: anywhere;
    }
    .publication-summary strong {
        display: block;
        margin-top: 6px;
        font-size: 0.88rem;
    }
    .publication-summary p {
        margin: 0.35em 0 0;
        font-size: 0.74rem;
        color: var(--muted);
    }
</style>
