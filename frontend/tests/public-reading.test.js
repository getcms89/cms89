import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const source = readFileSync(new URL('../../packages/cms/public/reading.js', import.meta.url), 'utf8');

test('only overflowing simple tables pin labels, with working controls and an author override', (t) => {
    const window = new Window();
    t.after(() => window.close());
    const { document } = window;
    window.ResizeObserver = undefined;
    document.body.innerHTML = ['', 'data-pin-first-column="false"', 'data-pin-first-column="true"', '']
        .map(
            (attr, i) =>
                `<div data-table-tools="More columns" data-previous="Previous" data-next="Next"><table ${attr}><tr>${
                    i === 2 ? '<td>Day</td>' : i === 3 ? '<th colspan="2">Days</th>' : '<th>Day</th>'
                }<td>MW</td></tr></table></div>`,
        )
        .join('');
    const regions = [...document.querySelectorAll('[data-table-tools]')];
    let width = 300;
    for (const region of regions) {
        Object.defineProperty(region, 'clientWidth', { get: () => width });
        Object.defineProperty(region, 'scrollWidth', { value: 680 });
        Object.defineProperty(region.querySelector('th,td'), 'offsetWidth', { value: 100 });
    }
    const first = regions[0];
    first.scrollBy = ({ left }) => {
        first.scrollLeft += left;
        first.dispatchEvent(new window.Event('scroll'));
    };
    window.eval(source);
    assert.deepEqual(
        regions.map((node) => node.classList.contains('has-pinned-column')),
        [true, false, true, false],
    );
    const [previous, next] = document.querySelectorAll('.table-tools button');
    assert.equal(previous.disabled, true);
    next.click();
    assert.equal(first.scrollLeft, 180);
    assert.equal(previous.disabled, false);
    width = 700;
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(first.previousElementSibling.hidden, true);
    assert.equal(first.classList.contains('has-pinned-column'), false);
});

test('article progress measures the article itself and disappears after the last paragraph', (t) => {
    const window = new Window({ innerHeight: 800 });
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML = '<div data-reading-article="Reading progress"></div>';
    let top = 50;
    document.querySelector('div').getBoundingClientRect = () => ({ top, height: 2400 });
    window.eval(source);
    const progress = document.querySelector('progress');
    assert.equal(progress.hidden, true);
    top = -800;
    window.dispatchEvent(new window.Event('scroll'));
    assert.equal(progress.hidden, false);
    assert.equal(progress.value, 0.5);
    top = -2400;
    window.dispatchEvent(new window.Event('scroll'));
    assert.equal(progress.hidden, true);
});
