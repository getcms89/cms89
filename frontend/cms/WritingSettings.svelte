<script>
    let { label, compact, outline, showOutline = $bindable(false), onjump, onclose, children } = $props();

    // Native modal focus and Escape work with the nested media and series dialogs.
    function openDrawer(dialog) {
        const trigger = document.activeElement;
        dialog.showModal();
        return {
            destroy() {
                dialog.close();
                if (trigger?.isConnected) trigger.focus({ preventScroll: true });
            },
        };
    }

    // At the start of the article the workspace header or an alert may still be above the sticky bars.
    function fitPanel(panel) {
        function fit() {
            const available = window.innerHeight - panel.getBoundingClientRect().top - 12;
            panel.style.maxHeight = Math.max(180, Math.floor(available)) + 'px';
        }
        const observer = new ResizeObserver(fit);
        observer.observe(panel.closest('.block-editor-shell'));
        window.addEventListener('scroll', fit);
        window.addEventListener('resize', fit);
        fit();
        return {
            destroy() {
                observer.disconnect();
                window.removeEventListener('scroll', fit);
                window.removeEventListener('resize', fit);
            },
        };
    }
</script>

{#snippet panel()}
    <div class="writing-settings-heading">
        <div role="group" aria-label="Document panel">
            <button type="button" aria-pressed={!showOutline} onclick={() => (showOutline = false)}>Settings</button>
            <button type="button" aria-pressed={showOutline} onclick={() => (showOutline = true)}>
                Outline{outline.length ? ' · ' + outline.length : ''}
            </button>
        </div>
        {#if compact}
            <button type="button" class="button button-secondary button-small" onclick={onclose}>Close settings</button>
        {/if}
    </div>
    <div hidden={showOutline} class="writing-settings-body">
        {@render children()}
    </div>
    <nav hidden={!showOutline} class="writing-settings-body" aria-label="Document outline">
        {#each outline as heading}
            <button
                type="button"
                class="outline-item"
                class:subheading={heading.level > 2}
                onclick={() => onjump(heading.pos)}>{heading.title}</button
            >
        {:else}
            <p class="microcopy">Add headings to navigate your document.</p>
        {/each}
    </nav>
{/snippet}

{#if compact}
    <dialog use:openDrawer class="writing-settings" aria-label={label} oncancel={onclose}>
        {@render panel()}
    </dialog>
{:else}
    <aside use:fitPanel class="writing-settings" aria-label={label} tabindex="-1">
        {@render panel()}
    </aside>
{/if}
