document.querySelectorAll('[data-event-schedule]').forEach((schedule) => {
    const unconfirmed = schedule.querySelector('[data-event-unconfirmed]');
    const start = schedule.querySelector('[data-event-start]');
    const end = schedule.querySelector('[data-event-end]');
    const endInput = end.querySelector('input');
    let time = '';
    const sync = () => {
        if (unconfirmed.checked && start.type !== 'date') {
            const [date, clock] = start.value.split('T');
            time = clock || '';
            start.type = 'date';
            start.value = date;
        } else if (!unconfirmed.checked && start.type === 'date') {
            const date = start.value;
            start.type = 'datetime-local';
            if (date) start.value = date + 'T' + (time || '00:00');
        }
        end.hidden = unconfirmed.checked;
        endInput.disabled = unconfirmed.checked;
    };
    unconfirmed.addEventListener('change', sync);
    sync();
});
