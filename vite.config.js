import { build, defineConfig, transformWithEsbuild } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { copyFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const adminScreens = [
    { name: 'Site navigation', widgets: ['SiteNavigation'], budget: 50_000 },
    { name: 'Site settings', widgets: ['SiteImageField', 'SiteLinksField'], budget: 45_000 },
];

// Library mode keeps whitespace in ES output, so source formatting would ship to browsers.
// The bundle is the final application, not a dependency, so nothing downstream needs it.
const minifyWhitespace = {
    name: 'minify-es-whitespace',
    enforce: 'post',
    async renderChunk(code, chunk) {
        const result = await transformWithEsbuild(code, chunk.fileName, {
            minifyWhitespace: true,
            legalComments: 'inline',
        });

        return { code: result.code, map: null };
    },
};

const adminScriptBudget = {
    name: 'admin-script-budget',
    generateBundle(_options, bundle) {
        const chunks = Object.values(bundle).filter((file) => file.type === 'chunk');
        const shellBytes = [
            'packages/cms/public/admin-appearance.js',
            'packages/cms/public/cms.js',
            'packages/cms/public/workspace-search.js',
        ].reduce((bytes, file) => bytes + gzipSync(readFileSync(file)).length, 0);

        for (const { name, widgets, budget } of adminScreens) {
            const files = new Set(['editor.js']);
            for (const widget of widgets) {
                const source = `/frontend/cms/${widget}.svelte`;
                const chunk = chunks.find((chunk) => chunk.moduleIds.some((id) => id.endsWith(source)));
                if (!chunk) this.error(`Cannot measure ${name}: missing ${widget} in the build.`);
                files.add(chunk.fileName);
            }

            let bytes = shellBytes;
            // A Set visits newly added imports and counts each shared file once per screen.
            for (const file of files) {
                const chunk = bundle[file];
                if (chunk?.type !== 'chunk') this.error(`Cannot measure ${name}: missing script ${file}.`);
                bytes += gzipSync(chunk.code).length;
                for (const dependency of chunk.imports) files.add(dependency);
            }

            const result = `${name} initial JavaScript: ${bytes} bytes gzip (budget ${budget}).`;
            if (bytes > budget) this.error(result);
            this.info(result);
        }
    },
};

export default defineConfig({
    publicDir: false,
    plugins: [
        svelte(),
        minifyWhitespace,
        adminScriptBudget,
        {
            name: 'publish-document-styles',
            async closeBundle() {
                // A scripts-only sandbox has an opaque origin. Ship a classic script so
                // the optional math renderer needs neither module CORS nor a CDN.
                const math = 'node_modules/@mermaid-js/plugin-math';
                const notices = ['LICENSE', 'THIRD_PARTY_NOTICES']
                    .map((file) => readFileSync(math + '/' + file, 'utf8'))
                    .join('\n');
                await build({
                    configFile: false,
                    publicDir: false,
                    build: {
                        outDir: 'packages/cms/public/editor',
                        emptyOutDir: false,
                        lib: {
                            name: 'MermaidMath',
                            entry: 'frontend/editor/diagram-math.js',
                            formats: ['iife'],
                            fileName: () => 'diagram-math.js',
                        },
                        rollupOptions: { output: { banner: '/*!\n' + notices + '\n*/' } },
                    },
                });
                for (const path of [
                    'node_modules/mermaid/dist/mermaid.min.js',
                    'frontend/editor/diagram.html',
                    'frontend/editor/diagram.js',
                ])
                    await copyFile(path, 'packages/cms/public/editor/' + path.split('/').pop());
                await copyFile('frontend/editor/styles/document.css', 'packages/cms/public/document.css');
            },
        },
    ],
    build: {
        outDir: 'packages/cms/public/editor',
        emptyOutDir: true,
        lib: {
            entry: { editor: 'frontend/cms/main.js', technical: 'frontend/editor/technical.js' },
            formats: ['es'],
            fileName: (_, name) => name + '.js',
            cssFileName: 'editor',
        },
    },
});
