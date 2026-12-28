// This document is served inside an opaque-origin, scripts-only sandbox.
window.addEventListener('message', async (event) => {
    if (event.source !== parent || !event.ports[0]) return;
    const port = event.ports[0];

    try {
        const source = event.data;
        if (typeof source !== 'string' || source.length > 30000 || /%%\s*\{|^\s*---/m.test(source))
            throw Error('Use plain Mermaid syntax without configuration (maximum 30,000 characters).');
        window.mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            suppressErrorRendering: true,
            htmlLabels: false,
            maxEdges: 500,
        });
        const { svg } = await window.mermaid.render('diagram', source);
        port.postMessage({ svg });
    } catch (error) {
        port.postMessage({ error: String(error.message || error).slice(0, 350) });
    }
});
