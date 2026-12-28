import { mkdtemp, writeFile, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { GlobalWindow } from 'happy-dom';

// Compile real Svelte code for caller-level tests, without touching production assets.
// Import only after installing the DOM: Svelte detects its environment at import time.
export async function compileModule({ entry, source, plugins = [] }) {
    const virtual = 'virtual:component-test';
    const resolved = '\0component-test';
    if (source) {
        plugins = [
            ...plugins,
            {
                name: 'component-test-entry',
                resolveId: (id) =>
                    id === virtual || id.replaceAll('\\', '/').endsWith('/' + virtual) ? resolved : null,
                load: (id) => (id === resolved ? source : null),
            },
        ];
    }
    const bundle = await build({
        configFile: false,
        logLevel: 'silent',
        plugins: [...plugins, svelte()],
        build: {
            write: false,
            minify: false,
            lib: { entry: source ? virtual : resolve(entry), formats: ['es'], fileName: 'component' },
            rollupOptions: { output: { inlineDynamicImports: true } },
        },
    });
    const output = Array.isArray(bundle) ? bundle[0].output : bundle.output;
    const directory = await mkdtemp(join(tmpdir(), 'cms89-component-test-'));
    const file = join(directory, 'component.mjs');
    const code = output.find((item) => item.type === 'chunk' && item.isEntry).code;
    await writeFile(file, code);
    return {
        code,
        load: () => import(pathToFileURL(file).href),
        async cleanup() {
            await unlink(file);
            await rmdir(directory);
        },
    };
}

export function compileComponent(component) {
    return compileModule({
        source: [
            "import { mount, unmount, flushSync } from 'svelte';",
            'import Component from ' + JSON.stringify(pathToFileURL(resolve(component)).pathname) + ';',
            'export function mountComponent(target,props) { const instance=mount(Component,{target,props}); flushSync(); return ()=>unmount(instance); }',
        ].join('\n'),
    });
}

// Each test file owns one window. Restore original globals even if closing it fails.
export function createTestDom(url) {
    const window = new GlobalWindow({ url });
    const originals = new Map();
    function install(name, value) {
        if (!originals.has(name)) originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
        Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
    }
    install('window', window);
    const names = [
        'document',
        'navigator',
        'HTMLElement',
        'HTMLInputElement',
        'HTMLTextAreaElement',
        'HTMLButtonElement',
        'HTMLSelectElement',
        'HTMLDialogElement',
        'Element',
        'Node',
        'Text',
        'Comment',
        'Document',
        'DocumentFragment',
        'ShadowRoot',
        'SVGElement',
        'MutationObserver',
        'ResizeObserver',
        'Event',
        'CustomEvent',
        'KeyboardEvent',
        'MouseEvent',
        'PointerEvent',
        'FocusEvent',
        'InputEvent',
        'Range',
        'DOMRect',
        'DOMParser',
        'Selection',
        'localStorage',
        'history',
        ...Object.keys(window).filter((name) => /^(HTML|SVG).*Element$/.test(name)),
    ];
    for (const name of new Set(names)) if (window[name] !== undefined) install(name, window[name]);
    for (const name of ['requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'getSelection'])
        install(name, window[name].bind(window));
    install('innerHeight', window.innerHeight);
    install('innerWidth', window.innerWidth);
    install('fetch', () => {
        throw new Error('Unexpected request');
    });
    return {
        window,
        install,
        async cleanup() {
            try {
                await window.happyDOM.close();
            } finally {
                for (const [name, descriptor] of originals) {
                    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
                    else delete globalThis[name];
                }
            }
        },
    };
}
