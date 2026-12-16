{
    const anchor = document.currentScript;
    for (const entry of JSON.parse(anchor.dataset.scripts)) {
        const run = () => {
            if (entry.category !== 'essential' && !window.cms89Privacy?.allows(entry.category)) return false;
            const script = document.createElement('script');
            if (entry.src) {
                script.src = entry.src;
                script.async = false;
                script.dataset.category = entry.category;
                script.dataset.options = JSON.stringify(entry.options);
            } else {
                script.textContent = entry.javascript;
            }
            anchor.before(script);
            return true;
        };
        if (!run()) document.addEventListener('cms89:privacy', run, { once: true });
    }
}
