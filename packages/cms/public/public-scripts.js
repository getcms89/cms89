{
    const anchor = document.currentScript;
    for (const entry of JSON.parse(anchor.dataset.scripts)) {
        const run = () => {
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
        };
        if (entry.category === 'essential') run();
        else window.cms89Privacy?.whenAllowed(entry.category, run);
    }
}
