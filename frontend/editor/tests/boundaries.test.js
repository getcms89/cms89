import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { parse } from 'svelte/compiler';
import { createEditor, serializeDocument, documentStats } from '../headless.js';
import { history } from '@tiptap/pm/history';

const editorRoot = realpathSync(fileURLToPath(new URL('..', import.meta.url)));

function filesIn(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = resolve(directory, entry.name);
        return entry.isDirectory() ? filesIn(path) : [path];
    });
}

function javascriptImports(source, filename) {
    const imports = [];
    const tree = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    function visit(node) {
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            ts.isStringLiteral(node.moduleSpecifier)
        ) {
            imports.push(node.moduleSpecifier.text);
        }
        if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
            assert.ok(
                node.arguments.length && ts.isStringLiteral(node.arguments[0]),
                filename + ': dynamic imports must name their dependency explicitly',
            );
            imports.push(node.arguments[0].text);
        }
        ts.forEachChild(node, visit);
    }
    visit(tree);
    return imports;
}

function importsOf(path) {
    const source = readFileSync(path, 'utf8');
    if (extname(path) === '.css') {
        return [...source.matchAll(/@import\s+(?:url\(\s*)?['"]([^'"]+)['"]/g)].map((match) => match[1]);
    }
    if (extname(path) === '.svelte') {
        const component = parse(source, { modern: true });
        return [component.module, component.instance]
            .filter(Boolean)
            .flatMap((script) => javascriptImports(source.slice(script.content.start, script.content.end), path));
    }
    return javascriptImports(source, path);
}

test('reusable editor dependencies stay within the module and its UI libraries', () => {
    const runtimeFiles = [
        resolve(editorRoot, 'index.js'),
        resolve(editorRoot, 'headless.js'),
        resolve(editorRoot, 'styles.js'),
        ...['core', 'components', 'styles'].flatMap((directory) => filesIn(resolve(editorRoot, directory))),
    ].filter(
        (path) =>
            ['.js', '.mjs', '.svelte', '.css'].includes(extname(path)) &&
            path !== resolve(editorRoot, 'core/generate-emoji-data.mjs'),
    );
    for (const path of runtimeFiles) {
        for (const dependency of importsOf(path)) {
            if (dependency.startsWith('.')) {
                const target = realpathSync(resolve(dirname(path), dependency));
                const location = relative(editorRoot, target);
                assert.ok(
                    location !== '..' &&
                        !location.startsWith('..' + '/') &&
                        !location.startsWith('..' + '\\') &&
                        !isAbsolute(location),
                    relative(editorRoot, path) + ' imports outside the reusable editor: ' + dependency,
                );
            } else {
                assert.ok(
                    dependency === 'lowlight' ||
                        dependency === 'svelte' ||
                        dependency.startsWith('svelte/') ||
                        dependency.startsWith('@tiptap/'),
                    relative(editorRoot, path) + ' has an application-specific dependency: ' + dependency,
                );
            }
        }
    }
});

test('the editor factory round-trips a document without CMS configuration', (t) => {
    const changes = [];
    const editor = createEditor({
        element: null,
        document: {
            version: 1,
            type: 'doc',
            content: [
                { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'A heading' }] },
                { type: 'paragraph', content: [{ type: 'text', text: 'Hello 🚀', marks: [{ type: 'bold' }] }] },
            ],
        },
        onUpdate: ({ editor }) => changes.push(serializeDocument(editor)),
    });
    editor.registerPlugin(history());
    t.after(() => editor.destroy());
    const saved = serializeDocument(editor);
    assert.equal(saved.version, 1);
    assert.equal(saved.content[1].content[0].text, 'Hello 🚀');
    assert.equal(saved.content[1].content[0].marks[0].type, 'bold');
    assert.deepEqual(documentStats(editor), {
        words: 3,
        outline: [{ title: 'A heading', level: 2, pos: 0 }],
    });

    const reopened = createEditor({ element: null, document: saved });
    t.after(() => reopened.destroy());
    assert.deepEqual(serializeDocument(reopened), saved);

    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    editor.commands.insertContent({ type: 'text', text: ' More', marks: [{ type: 'bold' }] });
    assert.equal(changes.length, 1);
    assert.equal(changes[0].content[1].content[0].text, 'Hello 🚀 More');
    assert.equal(editor.commands.undo(), true);
    assert.deepEqual(serializeDocument(editor), saved);
});
