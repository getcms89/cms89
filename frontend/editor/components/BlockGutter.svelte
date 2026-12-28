<script>
    import { onMount, tick } from 'svelte';
    import { NodeSelection } from '@tiptap/pm/state';
    import { getAction, runAction, canRunAction, createActionContext } from '../core/actions.js';
    import { menuPosition } from '../core/menu-position.js';
    import { BlockDrag } from '../core/block-drag.js';
    import { conversions } from '../core/block-conversions.js';
    import { dynamicBlockLabel } from '../core/dynamic-block.js';
    import { calloutTones } from '../core/blocks.js';
    let { editor, locked, onblocks, onimage, onmedia = null, onpattern = null } = $props();
    const instanceId = $props.id();
    const helpId = instanceId + '-block-drag-help';
    let rows = $state.raw([]);
    let hovered = $state(-1);
    let active = $state(-1);
    let menuOpen = $state(false);
    let menuX = $state(0);
    let menuY = $state(0);
    let converting = $state(false);
    let available = $state.raw([]);
    let dragging = $state.raw(null);
    let announcement = $state('');
    let dragger;
    let popup;
    let menuAnchor;
    const names = {
        section: 'Section',
        columns: 'Columns',
        button: 'Button',
        linkCard: 'Link card',
        embed: 'Embed',
        image: 'Image',
        file: 'File',
        video: 'Video',
        paragraph: 'Text',
        heading: 'Heading',
        table: 'Table',
        callout: 'Callout',
        bulletList: 'Bullet list',
        orderedList: 'Numbered list',
        taskList: 'Checklist',
        blockquote: 'Quote',
        codeBlock: 'Code',
        mermaid: 'Mermaid',
        accordion: 'Accordion',
        tableOfContents: 'Table of contents',
        horizontalRule: 'Divider',
    };
    const actions = ['blockAfter', 'blockDuplicate', 'blockRemove'];
    const current = $derived(rows.find((row) => row.index === active));

    function contextFor(index) {
        let pos = 0;
        for (let i = 0; i < index; i++) pos += editor.state.doc.child(i).nodeSize;
        return createActionContext({ ...editor.state, selection: NodeSelection.create(editor.state.doc, pos) });
    }
    function add(event, row) {
        if (locked) return;
        runAction(editor, 'blockAfter', contextFor(row.index));
        onblocks(event);
    }
    async function settings(event, row) {
        if (dragger?.started) return;
        if (dragger?.suppressClick) {
            dragger.suppressClick = false;
            return;
        }
        active = row.index;
        converting = false;
        available = conversions.filter(([type]) => canRunAction(editor, 'convert:' + type, contextFor(active)));
        menuAnchor = event.currentTarget.getBoundingClientRect();
        await tick();
        popup.showPopover();
        ({ x: menuX, y: menuY } = menuPosition(menuAnchor, popup.getBoundingClientRect(), {
            width: window.innerWidth,
            height: window.innerHeight,
        }));
        popup.querySelector('[role="menuitem"]:not(:disabled)')?.focus();
    }
    async function turnInto() {
        converting = true;
        await tick();
        ({ x: menuX, y: menuY } = menuPosition(menuAnchor, popup.getBoundingClientRect(), {
            width: window.innerWidth,
            height: window.innerHeight,
        }));
        popup.querySelector('[role="menuitem"]')?.focus();
    }
    function convert(type) {
        popup.hidePopover();
        if (!locked) runAction(editor, 'convert:' + type, contextFor(active));
    }
    function gripKey(event, row) {
        if (event.key === ' ' && !dragger?.started && !locked) dragger?.start(event, row.index, row.label, true);
    }
    function act(action) {
        popup.hidePopover();
        if (!locked) runAction(editor, action, contextFor(active));
    }
    function calloutTone(tone) {
        popup.hidePopover();
        if (!locked && current) runAction(editor, 'callout:' + tone, contextFor(active));
    }
    function menuKey(event) {
        const items = [...popup.querySelectorAll('[role="menuitem"]:not(:disabled)')];
        const index = items.indexOf(window.document.activeElement);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
        }
    }
    onMount(() => {
        const host = editor.view.dom.closest('.tiptap-host');
        dragger = new BlockDrag(
            editor,
            host,
            (value) => {
                dragging = value;
            },
            (value) => {
                announcement = value;
            },
        );
        let frame;
        function refresh() {
            const origin = host.getBoundingClientRect();
            const next = [];
            editor.state.doc.forEach((node, pos, index) => {
                const element = editor.view.nodeDOM(pos);
                if (!(element instanceof HTMLElement)) return;
                const rect = element.getBoundingClientRect();
                next.push({
                    index,
                    pos,
                    type: node.type.name,
                    label:
                        node.type.name === 'dynamicBlock'
                            ? dynamicBlockLabel(editor, node)
                            : names[node.type.name] || 'Block',
                    top: rect.top - origin.top + (node.type.name === 'table' ? -24 : 1),
                });
            });
            rows = next;
        }
        const schedule = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(refresh);
        };
        const pointer = (event) => {
            if (dragging || menuOpen || event.target.closest('.block-gutter')) return;
            const origin = host.getBoundingClientRect();
            const y = event.clientY - origin.top;
            let index = -1;
            for (let i = 0; i < rows.length; i++) {
                const end = rows[i + 1]?.top ?? host.offsetHeight;
                if (y >= rows[i].top - 5 && y < end) {
                    index = rows[i].index;
                    break;
                }
            }
            hovered = index;
        };
        const leave = () => {
            if (!menuOpen) hovered = -1;
        };
        const closeMenu = (event) => {
            if (menuOpen && !popup.contains(event.target)) popup.hidePopover();
        };
        const observer = new ResizeObserver(schedule);
        observer.observe(editor.view.dom);
        editor.on('transaction', schedule);
        host.addEventListener('pointermove', pointer);
        host.addEventListener('pointerleave', leave);
        window.addEventListener('resize', schedule);
        window.addEventListener('scroll', closeMenu, true);
        schedule();
        return () => {
            dragger.destroy();
            observer.disconnect();
            cancelAnimationFrame(frame);
            editor.off('transaction', schedule);
            host.removeEventListener('pointermove', pointer);
            host.removeEventListener('pointerleave', leave);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('scroll', closeMenu, true);
        };
    });
</script>

<span id={helpId} class="block-announcement"
    >Drag to move. Click for settings. Press Space to pick up, use arrow keys, then Space to drop. Escape cancels.</span
>
<span class="block-announcement" role="status" aria-live="polite">{announcement}</span>
{#if dragging?.showLine}<div class="block-drop-line" style:top="{dragging.top}px" aria-hidden="true"></div>{/if}
{#if dragging && !dragging.keyboard}<div
        class="block-drag-preview"
        style:left="{Math.min(dragging.x + 16, window.innerWidth - 160)}px"
        style:top="{dragging.y + 16}px"
        aria-hidden="true">⠿ {dragging.label}</div
    >{/if}
{#each rows as row (row.index)}
    <div
        class="block-gutter"
        class:revealed={hovered === row.index || (menuOpen && active === row.index) || dragging?.source === row.index}
        style:top="{row.top}px"
    >
        <button
            type="button"
            class="block-add"
            disabled={locked}
            aria-label={'Add block after ' + row.label + ' ' + (row.index + 1)}
            title="Add a block"
            onpointerdown={(event) => event.preventDefault()}
            onclick={(event) => add(event, row)}>＋</button
        >
        <button
            type="button"
            class="block-grip"
            disabled={locked}
            aria-label={'Settings for ' + row.label + ' ' + (row.index + 1)}
            aria-describedby={helpId}
            title="Drag to move · Click for settings"
            aria-haspopup="menu"
            aria-expanded={menuOpen && active === row.index}
            onkeydown={(event) => gripKey(event, row)}
            onpointerdown={(event) => {
                if (menuOpen) popup.hidePopover();
                if (!locked) dragger?.start(event, row.index, row.label);
            }}
            onclick={(event) => settings(event, row)}>⠿</button
        >
    </div>
{/each}
<div
    class="block-context-menu"
    popover="auto"
    bind:this={popup}
    role="menu"
    aria-label="Block settings"
    tabindex="-1"
    style:left="{menuX}px"
    style:top="{menuY}px"
    onkeydown={menuKey}
    ontoggle={(event) => {
        menuOpen = event.newState === 'open';
    }}
>
    {#if converting}
        <button
            type="button"
            role="menuitem"
            onclick={() => {
                converting = false;
            }}>‹ Back</button
        >
        <span class="context-menu-label menu-section">Turn into</span>
        {#each available as [type]}<button type="button" role="menuitem" disabled={locked} onclick={() => convert(type)}
                >{getAction('convert:' + type).label}</button
            >{/each}
    {:else}
        <span class="context-menu-label">{current?.label || 'Block'} · Drag ⠿ to move</span>
        {#if current?.type === 'image' && onimage}<button
                type="button"
                role="menuitem"
                disabled={locked}
                onclick={() => {
                    popup.hidePopover();
                    onimage?.(active);
                }}>{getAction('imageDetails').label}</button
            >{/if}
        {#if ['file', 'video', 'gallery'].includes(current?.type) && onmedia}<button
                type="button"
                role="menuitem"
                disabled={locked}
                onclick={() => {
                    popup.hidePopover();
                    onmedia(current.type, active);
                }}>{getAction(current.type + 'Details').label}</button
            >{/if}
        {#if available.length}<button type="button" role="menuitem" onclick={turnInto}
                >Turn into<span aria-hidden="true">›</span></button
            >{/if}
        {#if onpattern}<button
                type="button"
                role="menuitem"
                disabled={locked}
                onclick={() => {
                    popup.hidePopover();
                    onpattern(active);
                }}>Save as pattern<span aria-hidden="true">▣</span></button
            >{/if}
        {#each actions as action}
            {@const item = getAction(action)}
            <button
                type="button"
                role="menuitem"
                class:danger-action={item.danger}
                disabled={locked}
                onclick={() => act(action)}>{item.label}<span aria-hidden="true">{item.glyph}</span></button
            >
        {/each}
        {#if current?.type === 'callout'}
            <span class="context-menu-label menu-section">Callout style</span>
            {#each calloutTones as tone}<button
                    type="button"
                    role="menuitem"
                    disabled={locked}
                    onclick={() => calloutTone(tone)}>{getAction('callout:' + tone).label}</button
                >{/each}
        {/if}
    {/if}
</div>
