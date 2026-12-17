import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default [
    {
        ignores: [
            '.claude/worktrees/',
            'node_modules/',
            'vendor/',
            'var/',
            'packages/cms/public/editor/',
            'public/bundles/',
            'packages/*/public/vendor/',
            'packages/cms/themes/',
            'frontend/editor/core/emoji-data.js',
        ],
    },
    js.configs.recommended,
    // Svelte rules only apply to components; plain scripts use the core rules.
    ...[...svelte.configs['flat/recommended'], ...svelte.configs['flat/prettier']].map((config) => ({
        ...config,
        files: config.files ?? ['**/*.svelte'],
    })),
    prettier,
    {
        files: ['**/*.svelte'],
        rules: {
            // Svelte throws on duplicate keys. These lists are static or may repeat an item
            // (the same image twice in a gallery), so keys are added only where identity matters.
            'svelte/require-each-key': 'off',
        },
    },
    {
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: { ...globals.browser },
        },
    },
    {
        files: [
            '**/*.test.js',
            'frontend/tests/*.browser.mjs',
            'frontend/tests/helpers/**',
            'frontend/editor/core/*.mjs',
            '*.config.js',
        ],
        languageOptions: { globals: { ...globals.node, ...globals.browser } },
    },
];
