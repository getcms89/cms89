// This document is served inside an opaque-origin, scripts-only sandbox.
const maxSourceLength = 30000;
let initialized = false;

// Mermaid 13 separates TeX from the standard browser bundle.
let mathReady;
function loadMath() {
    mathReady ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'diagram-math.js';
        script.onload = () => resolve();
        script.onerror = () => {
            mathReady = undefined;
            reject(new Error('Could not load the Mermaid math renderer.'));
        };
        document.head.append(script);
    });
    return mathReady;
}

window.addEventListener('message', async (event) => {
    if (event.source !== parent || !event.ports[0]) return;
    const port = event.ports[0];

    try {
        const source = event.data;
        if (typeof source !== 'string' || source.length > maxSourceLength || /%%\s*\{|^\s*---/m.test(source))
            throw Error('Use plain Mermaid syntax without configuration (maximum 30,000 characters).');
        if (!initialized) {
            if (!window.mermaid) throw Error('Could not load the Mermaid renderer.');
            window.mermaid.initialize({
                startOnLoad: false,
                securityLevel: 'strict',
                theme: 'classic',
                flowchart: { curve: 'basis' },
                limits: { maxSourceLength, maxEdges: 500 },
            });
            initialized = true;
        }
        if (source.includes('$$')) await loadMath();
        const { svg } = await window.mermaid.render('diagram', source);
        port.postMessage({ svg });
    } catch (error) {
        const location = error.line ? 'Line ' + error.line + ', column ' + error.column + ': ' : '';
        const message = error.shortMessage ? location + error.shortMessage : String(error.message || error);
        port.postMessage({ error: message.slice(0, 350) });
    }
});
