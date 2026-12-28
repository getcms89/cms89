import { diagram, copyButton, markedLine } from './core/source-tools.js';
for (const block of document.querySelectorAll('[data-source-block]')) {
    const code = block.querySelector('pre code');
    const source = code.textContent;
    if (block.dataset.sourceBlock === 'mermaid') {
        const preview = document.createElement('div');
        preview.className = 'diagram-preview';
        const details = document.createElement('details');
        const title = document.createElement('summary');
        title.textContent = 'Diagram source';
        details.append(title, code.parentElement);
        block.append(preview, details);
        diagram(preview, source);
        continue;
    }
    copyButton(block.querySelector('.source-bar'), () => source);
    const { language, highlight, lines } = block.dataset;
    if (!language && !highlight && lines !== 'yes') continue;
    import('./core/tokens.js').then(({ tokens }) => {
        const result = document.createDocumentFragment();
        let index = 0;
        function line() {
            const row = document.createElement('span');
            row.className = 'source-line';
            if (markedLine(highlight, ++index)) row.classList.add('marked-line');
            result.append(row);
            return row;
        }
        let row = line();
        tokens(source, language, (text, style) => {
            text.split('\n').forEach((part, i) => {
                if (i) {
                    row.append('\n');
                    row = line();
                }
                if (!part) return;
                const token = document.createElement('span');
                token.className = style;
                token.textContent = part;
                row.append(token);
            });
        });
        code.replaceChildren(result);
    });
}
