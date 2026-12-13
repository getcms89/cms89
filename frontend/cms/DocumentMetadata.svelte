<script>
    import TagInput from './TagInput.svelte';
    let {
        seo,
        taxonomyIds = [],
        terms = [],
        isPost,
        title,
        excerpt = '',
        locked,
        onchange,
        onimage,
        onTagSearch = null,
        onTagCreate = null,
        onterms = () => {},
    } = $props();
    const instanceId = $props.id();
    const unavailableTopics = $derived(taxonomyIds.filter((id) => !terms.some((term) => term.id === id)));
    function seoField(key, value) {
        onchange({ seo: { ...seo, [key]: value } });
    }
    function term(id, event) {
        const input = event.currentTarget;
        if (locked || (input.checked && (taxonomyIds.includes(id) || taxonomyIds.length >= 50))) {
            input.checked = taxonomyIds.includes(id);
            return;
        }
        onchange({ taxonomyIds: input.checked ? [...taxonomyIds, id] : taxonomyIds.filter((value) => value !== id) });
    }
</script>

{#if isPost}
    <details class="settings-section taxonomy-settings" open>
        <summary>Categories and tags</summary>
        <fieldset disabled={locked}
            ><legend>Categories</legend>
            {#each terms.filter((term) => term.type === 'category') as item}<label class="page-display-option"
                    ><input
                        type="checkbox"
                        checked={taxonomyIds.includes(item.id)}
                        disabled={!taxonomyIds.includes(item.id) && taxonomyIds.length >= 50}
                        onchange={(event) => term(item.id, event)}
                    /><span>{item.name}</span></label
                >
            {:else}<p class="microcopy">No categories yet. Create them in the workspace.</p>{/each}
        </fieldset>
        <TagInput
            terms={terms.filter((term) => term.type === 'tag')}
            selectedIds={taxonomyIds}
            disabled={locked}
            onsearch={onTagSearch}
            oncreate={onTagCreate}
            onadd={(item) => {
                if (locked || taxonomyIds.includes(item.id) || taxonomyIds.length >= 50) return;
                onterms([item]);
                onchange({ taxonomyIds: [...taxonomyIds, item.id] });
            }}
            onremove={(id) => {
                if (!locked) onchange({ taxonomyIds: taxonomyIds.filter((value) => value !== id) });
            }}
        />
        {#if unavailableTopics.length}
            <fieldset disabled={locked}
                ><legend>Unavailable topics</legend>
                <p class="microcopy">These topics no longer exist. Remove them before saving.</p>
                {#each unavailableTopics as id}
                    <div class="page-display-option"
                        ><span>Topic {id.slice(0, 8)}</span><button
                            class="text-link danger-text"
                            type="button"
                            disabled={locked}
                            aria-label={'Remove unavailable topic ' + id.slice(0, 8)}
                            onclick={() => onchange({ taxonomyIds: taxonomyIds.filter((value) => value !== id) })}
                            >Remove</button
                        ></div
                    >
                {/each}
            </fieldset>
        {/if}
        {#if taxonomyIds.length >= 50}<p class="microcopy" role="status"
                >{taxonomyIds.length} terms selected. {taxonomyIds.length > 50
                    ? 'Choose up to 50 before saving.'
                    : 'Remove one to choose another.'}</p
            >{/if}
    </details>
{/if}
<section class="settings-section seo-settings">
    <details
        ><summary>Search &amp; sharing</summary>
        <div class="metadata-fields">
            <p class="microcopy">Leave these empty to use the document title and summary.</p>
            <label for={instanceId + '-seo-title'}>Search title</label><input
                id={instanceId + '-seo-title'}
                maxlength="200"
                value={seo.title}
                disabled={locked}
                oninput={(event) => seoField('title', event.currentTarget.value)}
            />
            <label for={instanceId + '-description'}>Search description</label><textarea
                id={instanceId + '-description'}
                rows="3"
                maxlength="500"
                value={seo.description}
                disabled={locked}
                oninput={(event) => seoField('description', event.currentTarget.value)}></textarea>
            <div class="search-result-preview" aria-label="Search result preview"
                ><strong>{seo.title || title || 'Untitled'}</strong><p
                    >{seo.description || excerpt || 'Your page summary will appear here.'}</p
                ></div
            >
            <label for={instanceId + '-social-title'}>Sharing title</label><input
                id={instanceId + '-social-title'}
                maxlength="200"
                value={seo.socialTitle}
                disabled={locked}
                oninput={(event) => seoField('socialTitle', event.currentTarget.value)}
            />
            <label for={instanceId + '-social-description'}>Sharing description</label><textarea
                id={instanceId + '-social-description'}
                rows="3"
                maxlength="500"
                value={seo.socialDescription}
                disabled={locked}
                oninput={(event) => seoField('socialDescription', event.currentTarget.value)}></textarea>
            <p class="metadata-label">Sharing image</p>
            {#if seo.socialImage}<img
                    class="featured-image-preview"
                    src={seo.socialImage.src}
                    alt={seo.socialImage.alt || ''}
                />{/if}
            <div class="featured-image-actions"
                ><button class="button button-secondary button-small" type="button" disabled={locked} onclick={onimage}
                    >{seo.socialImage ? 'Change sharing image' : 'Choose sharing image'}</button
                >{#if seo.socialImage}<button
                        class="text-link danger-text"
                        type="button"
                        disabled={locked}
                        onclick={() => seoField('socialImage', null)}>Remove sharing image</button
                    >{/if}</div
            >
            <p class="microcopy">Posts use their featured image when no sharing image is selected.</p>
            <label class="page-display-option"
                ><input
                    type="checkbox"
                    checked={seo.noIndex}
                    disabled={locked}
                    onchange={(event) => seoField('noIndex', event.currentTarget.checked)}
                /><span>Hide from search engines</span></label
            >
            <p class="microcopy"
                >Adds noindex and excludes this document from the sitemap. This does not make it private.</p
            >
        </div>
    </details>
</section>
