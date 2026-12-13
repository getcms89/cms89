<script>
    import { formatImageSize, mediaKind, mediaKindLabel } from './media-picker.js';
    let {
        items,
        view = 'grid',
        standalone = false,
        bulk = false,
        busy = false,
        excludedIds = [],
        multiple = false,
        isSelected,
        onchoose,
    } = $props();
    const date = (value) =>
        value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value)) : '';
    const usage = (item) =>
        (item.usages || []).some((use) => use.published)
            ? 'Live'
            : item.usages?.[0]?.type === 'revision'
              ? 'History only'
              : item.usages?.length
                ? 'In use'
                : 'Unused';
</script>

<ul class="media-image-grid" class:media-list-view={view === 'list'} aria-label="Media">
    {#each items as item (item.id)}
        <li
            ><button
                type="button"
                data-media-id={item.id}
                class:selected={isSelected(item)}
                aria-pressed={isSelected(item)}
                aria-label={(bulk
                    ? isSelected(item)
                        ? 'Deselect '
                        : 'Select '
                    : standalone
                      ? 'View details for '
                      : 'Choose ') + item.name}
                title={multiple && excludedIds.includes(item.id) ? 'Already in this gallery' : undefined}
                disabled={busy || (multiple && excludedIds.includes(item.id))}
                onclick={(event) => onchoose(item, event)}
            >
                <span class="media-image-thumb">
                    {#if mediaKind(item) === 'image'}<img
                            src={item.thumbnailSrc || item.src}
                            alt=""
                            loading="lazy"
                            decoding="async"
                        />
                    {:else}<span class="media-kind-thumbnail" class:is-video={mediaKind(item) === 'video'}
                            ><span aria-hidden="true">{mediaKind(item) === 'video' ? '▷' : 'PDF'}</span><small
                                >{mediaKindLabel(item)}</small
                            ></span
                        >{/if}
                    {#if isSelected(item)}<span class="media-selected-check" aria-hidden="true">✓</span>{/if}
                </span>
                <span class="media-item-copy"
                    ><strong>{item.name}</strong><small
                        >{mediaKind(item) === 'image'
                            ? item.width + ' × ' + item.height
                            : mediaKindLabel(item)}{#if mediaKind(item) !== 'video'}
                            · {formatImageSize(item.bytes)}{/if}</small
                    ></span
                >
                <span class="media-item-state"
                    ><span class="media-usage-badge" class:is-live={usage(item) === 'Live'}
                        >{item.archived ? 'Archived' : usage(item)}</span
                    >{#if view === 'list' && item.createdAt}<time datetime={item.createdAt}>{date(item.createdAt)}</time
                        >{/if}</span
                >
            </button></li
        >
    {/each}
</ul>
