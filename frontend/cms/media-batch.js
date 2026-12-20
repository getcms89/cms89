export const bulkLimit = 60;

export function toggleSelection(items, item) {
    if (items.some((selected) => selected.id === item.id))
        return { items: items.filter((selected) => selected.id !== item.id), error: '' };
    if (items.length >= bulkLimit) return { items, error: 'Choose up to ' + bulkLimit + ' files for one action.' };
    return { items: [...items, item], error: '' };
}

export function visibleSelection(items) {
    return {
        items: items.slice(0, bulkLimit),
        error:
            items.length > bulkLimit
                ? 'Selected the first ' + bulkLimit + ' visible files. Run one batch, then select more.'
                : '',
    };
}

export async function submitBatch(media, bulkItems, action, bulkFolder) {
    const count = bulkItems.length;
    await media.batch({
        items: bulkItems.map(({ id, version }) => ({ id, version })),
        action,
        ...(action === 'move' ? { folderId: bulkFolder || null } : {}),
    });
    return (
        count +
        ' ' +
        (count === 1 ? 'file' : 'files') +
        (action === 'move'
            ? ' organized.'
            : action === 'archive'
              ? ' archived. Existing content keeps working.'
              : action === 'delete'
                ? ' deleted permanently.'
                : ' restored.')
    );
}
