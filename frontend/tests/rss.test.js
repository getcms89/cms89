import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import { Window } from 'happy-dom';

const source = readFileSync(new URL('../../packages/cms/public/rss.js', import.meta.url), 'utf8');

test('copy the absolute topic feed URL and offer manual selection if clipboard access fails', async (t) => {
    const window = new Window({ url: 'https://example.test/notes/tag/energy' });
    t.after(() => window.close());
    const { document, navigator } = window;
    document.body.innerHTML = `<a href="/notes/tag/energy/feed.xml">RSS</a>
        <button hidden data-copy-feed data-copied="Lien copié">Copier le lien du flux</button>`;
    const button = document.querySelector('button');
    let copied;
    navigator.clipboard.writeText = async (value) => (copied = value);
    window.eval(source);
    assert.equal(button.hidden, false);
    button.click();
    await setImmediate();
    assert.equal(copied, 'https://example.test/notes/tag/energy/feed.xml');
    assert.equal(button.textContent, 'Lien copié');
    navigator.clipboard.writeText = async () => {
        throw new Error('Permission denied');
    };
    button.click();
    await setImmediate();
    const input = document.querySelector('input');
    assert.equal(document.activeElement, input);
    assert.equal(input.value, copied);
    assert.equal(input.selectionEnd, copied.length);
    assert.equal(input.getAttribute('aria-label'), 'Copier le lien du flux');
});
