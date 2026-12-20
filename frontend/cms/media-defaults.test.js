import { test } from 'node:test';
import assert from 'node:assert/strict';
import { galleryAdditions, imageDefaults, galleryDraftFromMedia, imageThumbnail } from './media-defaults.js';
const image = (letter, fields = {}) => ({
    id: letter.repeat(64) + '.png',
    src: '/media/images/' + letter.repeat(64) + '.png',
    kind: 'image',
    name: 'Photo ' + letter,
    ...fields,
});

test('new gallery images copy explicit library text without inventing alt text from filenames', () => {
    const one = image('a', { alt: 'A mountain at sunrise', caption: 'First morning' });
    const two = image('b');
    const draft = galleryDraftFromMedia([one, two]);
    assert.deepEqual(draft.images, [
        { src: one.src, alt: one.alt, caption: one.caption },
        { src: two.src, alt: '', caption: '' },
    ]);
    draft.images[0].alt = 'Changed for this gallery';
    assert.equal(one.alt, 'A mountain at sunrise');
    assert.deepEqual(imageDefaults({ ...one, alt: '', caption: '' }), { src: one.src, alt: '', caption: '' });
});

test('create-gallery from files preserves selection order and rejects mixed or archived selections', () => {
    assert.deepEqual(
        galleryDraftFromMedia([image('b'), image('a')]).images.map((item) => item.src),
        [image('b').src, image('a').src],
    );
    for (const items of [
        [],
        Array(21).fill(image('a')),
        [image('a'), { kind: 'document' }],
        [image('a', { archived: true })],
    ]) {
        assert.throws(() => galleryDraftFromMedia(items), /1 to 20 active images/);
    }
});

test('gallery previews use routed thumbnails without changing canonical sources or requiring CMS config', () => {
    const item = image('a');
    const config = { mediaThumbnailUrl: '/cms/media/images/{id}/sizes/320' };
    assert.equal(imageThumbnail(item, config), '/cms/media/images/' + item.id + '/sizes/320');
    assert.equal(imageThumbnail(item), item.src);
    assert.equal(imageThumbnail({ ...item, thumbnailSrc: '/already-sized' }, config), '/already-sized');
    assert.equal(imageThumbnail({ src: 'https://example.com/photo.jpg' }, config), 'https://example.com/photo.jpg');
    assert.equal(item.src, image('a').src);
});

test('gallery additions skip duplicates across existing images and the same selection', () => {
    let key = 0;
    const added = galleryAdditions([image('a')], [image('a'), image('b'), image('b'), image('c')], () => key++);
    assert.deepEqual(
        added.map((item) => item.src),
        [image('b').src, image('c').src],
    );
    assert.deepEqual(
        added.map((item) => item.key),
        ['0', '1'],
    );
});
