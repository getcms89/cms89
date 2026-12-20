<script>
    // Offers browser copies of unsaved drafts and the review step after restoring one.
    let {
        idPrefix,
        contentLabel,
        savedVersion,
        recovery,
        recoveryCopies,
        recoveryReview,
        restoring,
        saving,
        conflict,
        dirty,
        locked,
        onselect,
        onrestore,
        ondownload,
        ondiscard,
        oncontinue,
        onsave,
        onback,
        onshowcopies,
    } = $props();

    function copyLabel(copy) {
        const time = Date.parse(copy.time);
        const title = copy.draft.title.trim() || 'Untitled ' + contentLabel;
        return Number.isFinite(time) ? title + ' · ' + new Date(time).toLocaleString() : title;
    }
</script>

{#if recovery}
    <section class="recovery-banner" aria-label="Local draft recovery">
        <strong
            >{recoveryCopies.length > 1
                ? 'There are unsaved drafts on this browser.'
                : 'There is an unsaved draft on this browser.'}</strong
        >
        <p
            >{#if savedVersion}The editor shows the saved {contentLabel}.
            {/if}{#if recovery.downloadOnly}This editor cannot restore all of this draft. Download the original copy to
                keep your changes.{:else}Restore a browser copy to review it before saving.{/if}</p
        >
        {#if recoveryCopies.length > 1}
            <label for={idPrefix + '-recovery-copy'}>Browser draft</label>
            <select
                id={idPrefix + '-recovery-copy'}
                value={recovery}
                disabled={restoring}
                onchange={(event) => onselect(recoveryCopies[event.currentTarget.selectedIndex])}
            >
                {#each recoveryCopies as copy (copy.key)}<option value={copy}>{copyLabel(copy)}</option>{/each}
            </select>
        {/if}
        {#if recovery.version !== savedVersion}<p>The saved {contentLabel} has a different version.</p>{/if}
        <div>
            <button
                class="button button-small"
                type="button"
                disabled={restoring || recovery.downloadOnly}
                onclick={onrestore}>Restore local draft</button
            >
            <button class="button button-secondary button-small" type="button" disabled={restoring} onclick={ondownload}
                >Download local copy</button
            >
            <button class="button button-secondary button-small" type="button" disabled={restoring} onclick={ondiscard}
                >Discard local copy</button
            >
            <button class="text-link" type="button" disabled={restoring} onclick={oncontinue}>Continue editing</button>
        </div>
    </section>
{:else if recoveryReview}
    <section class="recovery-banner" aria-label="Review recovered draft">
        <strong>Reviewing your browser copy</strong>
        <p
            >Autosave resumes when you save this draft.{#if savedVersion && recoveryReview.version !== savedVersion}
                Saving replaces server version {savedVersion} with the contents shown here.{/if}</p
        >
        <div
            ><button class="button button-small" type="button" disabled={saving || conflict} onclick={onsave}
                >Save recovered draft</button
            ><button
                class="button button-secondary button-small"
                type="button"
                disabled={saving || conflict}
                onclick={onback}>{savedVersion ? 'Review saved version' : 'Back to browser drafts'}</button
            ></div
        >
    </section>
{:else if recoveryCopies.length && !dirty && !saving && !conflict}
    <button class="button button-secondary button-small" type="button" disabled={locked} onclick={onshowcopies}
        >Review browser drafts</button
    >
{/if}
