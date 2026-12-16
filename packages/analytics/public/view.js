{
    const endpoint = document.currentScript.dataset.view;
    function countView() {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', countView);
        fetch(endpoint, {
            method: 'POST',
            mode: 'same-origin',
            referrerPolicy: 'no-referrer',
            headers: { 'X-CMS89-View': '1' },
            keepalive: true,
        }).catch(() => {});
    }
    document.addEventListener('visibilitychange', countView);
    countView();
}
