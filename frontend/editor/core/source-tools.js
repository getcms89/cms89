export function button(parent, label, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.onclick = () => action(el);
    parent.append(el);
    return el;
}
export function copyButton(bar, source) {
    return button(bar, 'Copy', async (el) => {
        try {
            await navigator.clipboard.writeText(source());
            el.textContent = 'Copied';
        } catch {
            el.textContent = 'Copy unavailable';
        }
        setTimeout(() => (el.textContent = 'Copy'), 1800);
    });
}
// Reuse a single opaque-origin renderer. Only static images enter the host document.
let renderer;
let queue = Promise.resolve();
function renderSvg(source) {
    return new Promise((resolve, reject) => {
        const channel = new MessageChannel();
        const timeout = setTimeout(() => {
            channel.port1.close();
            renderer?.remove();
            renderer = null;
            reject(new Error('Diagram rendering timed out.'));
        }, 15000);
        channel.port1.onmessage = ({ data }) => {
            clearTimeout(timeout);
            channel.port1.close();
            if (data.error) reject(new Error(data.error));
            else resolve(data.svg);
        };
        const send = () => renderer.contentWindow.postMessage(source, '*', [channel.port2]);
        if (renderer?.isConnected) {
            send();
            return;
        }
        renderer = document.createElement('iframe');
        renderer.title = 'Mermaid renderer';
        renderer.setAttribute('sandbox', 'allow-scripts');
        renderer.setAttribute('aria-hidden', 'true');
        renderer.tabIndex = -1;
        // Mermaid measures labels, so the frame must have a layout box.
        renderer.style.cssText = 'position:fixed;left:-2000px;top:0;width:1000px;height:1px;border:0;visibility:hidden';
        renderer.src = new URL('./' + 'diagram.html', import.meta.url).href;
        renderer.addEventListener('load', send, { once: true });
        document.body.append(renderer);
    });
}
function showDiagram(target, svg) {
    const image = document.createElement('img');
    image.alt = 'Mermaid diagram';
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    const tools = document.createElement('div');
    tools.className = 'source-bar';
    let zoom = 100;
    function resize(delta) {
        zoom = Math.max(50, Math.min(400, zoom + delta));
        image.style.width = zoom + '%';
    }
    button(tools, '−', () => resize(-25)).setAttribute('aria-label', 'Zoom out');
    button(tools, '+', () => resize(25)).setAttribute('aria-label', 'Zoom in');
    if (target.requestFullscreen)
        button(tools, 'Fullscreen', () =>
            document.fullscreenElement ? document.exitFullscreen() : target.requestFullscreen(),
        );
    target.replaceChildren(tools, image);
}
export function diagram(target, source) {
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    target.replaceChildren(status);
    if (!source.trim()) {
        status.textContent = 'Enter Mermaid source to preview a diagram.';
        return;
    }
    status.textContent = 'Rendering diagram…';
    let cancelled = false;
    let visible = false;
    let pending = false;
    let observer;
    function schedule() {
        if (pending || cancelled || !visible) return;
        pending = true;
        queue = queue.then(async () => {
            pending = false;
            if (cancelled || !visible || !target.isConnected) return;
            observer?.disconnect();
            try {
                const svg = await renderSvg(source);
                if (!cancelled && target.isConnected) showDiagram(target, svg);
            } catch (error) {
                status.textContent = error.message;
            }
        });
    }
    if (typeof IntersectionObserver === 'function') {
        observer = new IntersectionObserver((entries) => {
            visible = entries.at(-1).isIntersecting;
            schedule();
        });
        observer.observe(target);
    } else {
        visible = true;
        schedule();
    }
    return () => {
        cancelled = true;
        observer?.disconnect();
    };
}
export function markedLine(spec, line) {
    return (
        typeof spec === 'string' &&
        spec.split(',').some((range) => {
            const [start, end = start] = range.split('-').map(Number);
            return line >= start && line <= end;
        })
    );
}
