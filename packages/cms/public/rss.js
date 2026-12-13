for (const button of document.querySelectorAll('[data-copy-feed]')) {
    const link = button.previousElementSibling;
    const label = button.textContent;
    let reset;
    button.hidden = false;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(link.href);
            button.textContent = button.dataset.copied;
            clearTimeout(reset);
            reset = setTimeout(() => (button.textContent = label), 2500);
        } catch {
            const input = document.createElement('input');
            input.readOnly = true;
            input.value = link.href;
            input.setAttribute('aria-label', label);
            button.replaceWith(input);
            input.focus();
            input.select();
        }
    });
}
