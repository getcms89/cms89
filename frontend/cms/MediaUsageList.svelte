<script>
    // Lists where a media item is used; editUrl links entries the current screen can open.
    let { usages = [], editUrl = null } = $props();

    const types = {
        page: 'Page',
        post: 'Post',
        gallery: 'Gallery',
        pattern: 'Pattern',
        theme: 'Theme area',
        revision: 'Revision history',
    };
    const typeLabel = (type) => (Object.hasOwn(types, type) ? types[type] : type);
    const stateLabel = (usage) =>
        usage.draft && usage.published ? 'Draft and live' : usage.published ? 'Live' : 'Draft';
</script>

<div class="media-usage"
    ><span class="media-section-label">Used in</span>{#if usages?.length}<ul
            >{#each usages as usage}{@const href = editUrl?.(usage)}<li
                    >{#if href}<a {href}>{usage.title}</a>{:else}<strong>{usage.title}</strong>{/if}<small
                        >{typeLabel(usage.type)}{#if usage.draft || usage.published}
                            · {stateLabel(usage)}{/if}</small
                    ></li
                >{/each}</ul
        >{:else}<p>Not used in saved content yet.</p>{/if}</div
>
