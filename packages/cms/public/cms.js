/* Progressive enhancements only: Symfony forms remain the source of truth. */
'use strict';

document.querySelectorAll('.js-only').forEach((element) => {
    element.hidden = false;
});

document.querySelectorAll('[data-ai-model]').forEach((model) => {
    const form = model.form;
    const provider = form?.querySelector('[data-ai-provider]');
    if (!provider) return;

    const refresh = form.querySelector('[data-ai-model-refresh]');
    const status = form.querySelector('[data-ai-model-status]');
    // Translated on the server, with %provider%, %model% and %help% to fill in.
    const messages = JSON.parse(model.dataset.aiModelMessages || '{}');
    const say = (key, values = {}) => (messages[key] ?? '').replace(/%(\w+)%/g, (match, name) => values[name] ?? match);
    const groups = new Map(Array.from(model.querySelectorAll('optgroup'), (group) => [group.label, group]));
    const selectedModels = new Map([[provider.value, model.value]]);
    const savedSelection = { provider: provider.value, model: model.value };
    let activeRefresh;

    const showStatus = (message) => {
        if (status && status.textContent !== message) status.textContent = message;
    };

    const filterModels = (announcement = '') => {
        const option = provider.options[provider.selectedIndex];
        const group = groups.get(option?.textContent.trim());
        showStatus(announcement || option?.dataset.aiModelHelp || provider.dataset.aiModelHelp || '');

        for (const visible of model.querySelectorAll('optgroup')) {
            if (visible !== group) visible.remove();
        }
        if (group && group.parentNode !== model) model.append(group);
        model.value = selectedModels.get(provider.value) ?? '';
        if (model.selectedIndex === -1) model.value = '';

        if (refresh) {
            const url = new URL(refresh.href);
            url.searchParams.set('provider', provider.value);
            refresh.href = url.href;
            refresh.hidden = !provider.value || option?.dataset.aiModelState === 'missing';
        }
    };

    const resetPicker = () => {
        activeRefresh?.abort();
        activeRefresh = undefined;
        refresh?.removeAttribute('aria-disabled');
        filterModels();
    };
    provider.addEventListener('change', resetPicker);
    model.addEventListener('change', () => selectedModels.set(provider.value, model.value));

    // Loads the selected provider's models from its saved key: by itself while they are not loaded, or on Refresh models.
    const loadModels = async (manual) => {
        const option = provider.options[provider.selectedIndex];
        if (!window.fetch || !refresh || activeRefresh || refresh.hidden || !option?.value) return;

        const label = option.textContent.trim();
        const selectedProvider = provider.value;
        const controller = new AbortController();
        activeRefresh = controller;
        refresh.setAttribute('aria-disabled', 'true');
        showStatus(say(manual ? 'refreshing' : 'loading', { provider: label }));

        try {
            const response = await window.fetch(refresh.href, {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            });
            if (!response.ok || response.redirected) throw new Error();
            const account = await response.json();
            if (controller.signal.aborted) return;
            if (
                !['ready', 'missing', 'denied'].includes(account?.status) ||
                !Array.isArray(account.models) ||
                account.models.some((id) => typeof id !== 'string' || !id)
            ) {
                throw new Error();
            }

            const ids = account.status === 'ready' ? account.models : [];
            const previous = selectedModels.get(selectedProvider);
            const missingSelection = previous && !ids.includes(previous);
            const keepSavedSelection =
                missingSelection && selectedProvider === savedSelection.provider && previous === savedSelection.model;
            if (missingSelection && !keepSavedSelection) selectedModels.delete(selectedProvider);

            groups.delete(label);
            if (ids.length || keepSavedSelection) {
                const group = document.createElement('optgroup');
                group.label = label;
                const visibleModels = keepSavedSelection ? [...ids, previous] : ids;
                for (const id of visibleModels) {
                    const choice = document.createElement('option');
                    choice.value = id;
                    choice.textContent = keepSavedSelection && id === previous ? say('saved', { model: id }) : id;
                    group.append(choice);
                }
                groups.set(label, group);
            }

            const guidance = say(account.status === 'ready' && !ids.length ? 'empty' : account.status);
            option.dataset.aiModelHelp = guidance;
            option.dataset.aiModelState = account.status;
            let result =
                manual && account.status === 'ready' && ids.length ? say('refreshed', { help: guidance }) : guidance;
            if (keepSavedSelection && account.status === 'ready') {
                result += ' ' + say('savedAbsent', { model: previous });
            } else if (missingSelection && !keepSavedSelection && ids.length) {
                result = say('replace', { model: previous });
            }
            filterModels(result);
        } catch {
            if (!controller.signal.aborted) {
                if (!manual) {
                    // No automatic retry: Refresh models stays available.
                    option.dataset.aiModelState = 'unavailable';
                    option.dataset.aiModelHelp = say('unavailable');
                }
                showStatus(manual ? say('refreshFailed') : option.dataset.aiModelHelp);
            }
        } finally {
            if (activeRefresh === controller) {
                activeRefresh = undefined;
                refresh.removeAttribute('aria-disabled');
            }
        }
    };
    const loadIfNeeded = () => {
        if (provider.options[provider.selectedIndex]?.dataset.aiModelState === 'refresh') loadModels(false);
    };

    refresh?.addEventListener('click', (event) => {
        if (!window.fetch || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        loadModels(true);
    });
    provider.addEventListener('change', loadIfNeeded);
    filterModels();
    loadIfNeeded();
});

// Offer Remove only for a provider whose key is saved.
document.querySelectorAll('[data-ai-key-form]').forEach((form) => {
    const provider = form.querySelector('[data-ai-key-provider]');
    const remove = form.querySelector('[data-ai-key-remove]');
    if (!provider || !remove) return;
    const update = () => {
        remove.hidden = !provider.options[provider.selectedIndex]?.hasAttribute('data-ai-key-saved');
    };
    provider.addEventListener('change', update);
    update();
});

// Filter the user directory in place.
document.querySelectorAll('[data-library]').forEach((library) => {
    const rows = Array.from(library.querySelectorAll('[data-library-row]'));
    const search = library.querySelector('[data-library-search]');
    const filters = Array.from(library.querySelectorAll('[data-library-filter]'));
    const count = library.querySelector('[data-result-count]');
    const empty = library.querySelector('[data-no-results]');
    const table = library.querySelector('.table-wrap');
    let status = 'all';

    const applyFilters = () => {
        const query = search?.value.trim().toLocaleLowerCase() ?? '';
        let visible = 0;
        rows.forEach((row) => {
            const match =
                (status === 'all' || row.dataset.libraryStatus === status) &&
                row.dataset.librarySearchText.toLocaleLowerCase().includes(query);
            row.hidden = !match;
            if (match) visible++;
        });
        filters.forEach((button) => {
            const active = button.dataset.libraryFilter === status;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        if (empty) empty.hidden = visible !== 0 || rows.length === 0;
        if (table) table.hidden = visible === 0 && rows.length > 0;
        if (count) {
            const label = rows.length === 1 ? library.dataset.librarySingular : library.dataset.libraryPlural;
            count.textContent = (query || status !== 'all' ? visible + ' of ' : '') + rows.length + ' ' + label;
        }
    };
    search?.addEventListener('input', applyFilters);
    filters.forEach((button) =>
        button.addEventListener('click', () => {
            status = button.dataset.libraryFilter;
            applyFilters();
        }),
    );
    library.querySelector('[data-clear-filters]')?.addEventListener('click', () => {
        if (search) search.value = '';
        status = 'all';
        applyFilters();
        search?.focus();
    });
    // Restored search input values should immediately agree with the visible rows.
    applyFilters();
});

// Warn before leaving a settings form with edits that have not been submitted.
for (const form of document.querySelectorAll('form[data-admin-unsaved]')) {
    const values = (target) => new window.URLSearchParams(new window.FormData(target)).toString();
    const original = form.cloneNode(true);
    original.reset();
    const saved = values(original);
    let submitting = false;
    const warn = (event) => {
        event.preventDefault();
        event.returnValue = '';
    };
    const update = () => {
        const dirty = !submitting && (form.dataset.adminUnsaved === 'true' || values(form) !== saved);
        if (dirty) window.addEventListener('beforeunload', warn);
        else window.removeEventListener('beforeunload', warn);
    };
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('reset', () => window.setTimeout(update, 0));
    window.addEventListener('submit', (event) => {
        if (event.target !== form || event.defaultPrevented) return;
        submitting = true;
        update();
    });
    window.addEventListener('pageshow', () => {
        submitting = false;
        update();
        window.setTimeout(update, 0);
    });
    update();
}

// Search across the complete library while keeping the input and keyboard focus in place.
document.querySelectorAll('[data-server-library]').forEach((library) => {
    const form = library.querySelector('[data-library-query]');
    const search = form.querySelector('[data-library-search]');
    const filters = [...library.querySelectorAll('[data-library-status-links] a[data-library-filter]')];
    const results = library.querySelector('[data-library-results]');
    const pagination = library.querySelector('[data-library-pagination]');
    const count = library.querySelector('[data-result-count]');
    const create = library.closest('main')?.querySelector('[data-library-create]');
    const editBlog = library.querySelector('[data-library-edit-blog]');
    const reset = library.querySelector('[data-library-reset]');
    let timer;
    let active;
    function queryParameters() {
        const params = new URLSearchParams();
        for (const [name, value] of new FormData(form)) {
            if (value.trim()) params.set(name, value.trim());
        }
        return params;
    }
    async function refresh() {
        const controller = new AbortController();
        active = controller;
        const url = new URL(form.action, window.location.href);
        url.search = queryParameters().toString();
        try {
            const response = await fetch(url, {
                signal: controller.signal,
                credentials: 'same-origin',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!response.ok || response.redirected) throw new Error('Search needs a page refresh.');
            const updated = new DOMParser()
                .parseFromString(await response.text(), 'text/html')
                .querySelector('[data-server-library]');
            if (controller.signal.aborted) return;
            const nextResults = updated?.querySelector('[data-library-results]');
            const nextPagination = updated?.querySelector('[data-library-pagination]');
            const nextCount = updated?.querySelector('[data-result-count]');
            const nextFilters = [
                ...(updated?.querySelectorAll('[data-library-status-links] a[data-library-filter]') ?? []),
            ];
            if (!nextResults || !nextPagination || !nextCount || filters.length !== nextFilters.length) {
                throw new Error('Search needs a page refresh.');
            }

            const focused = document.activeElement;
            const restoreFocus = results.contains(focused) || pagination.contains(focused);
            const focusKey = restoreFocus
                ? (focused.closest('details')?.querySelector('summary') ?? focused).dataset.libraryFocus
                : null;
            filters.forEach((filter, index) => {
                const next = nextFilters[index];
                filter.setAttribute('href', next.getAttribute('href'));
                filter.querySelector('span').textContent = next.querySelector('span').textContent;
            });
            results.replaceChildren(...nextResults.childNodes);
            pagination.replaceChildren(...nextPagination.childNodes);
            pagination.hidden = nextPagination.hidden;
            count.textContent = nextCount.textContent;
            if (create && updated.dataset.libraryCreateUrl)
                create.setAttribute('href', updated.dataset.libraryCreateUrl);
            const newBlogHref = updated.querySelector('[data-library-edit-blog]')?.getAttribute('href');
            if (editBlog && newBlogHref) editBlog.setAttribute('href', newBlogHref);
            if (reset) reset.hidden = !url.search;
            if (restoreFocus) {
                const replacement = [...library.querySelectorAll('[data-library-focus]')].find(
                    (element) => element.dataset.libraryFocus === focusKey,
                );
                if (replacement) replacement.focus({ preventScroll: true });
                else search.focus();
            }
            history.replaceState(history.state, '', url);
        } catch {
            if (!controller.signal.aborted) count.textContent = 'Search could not refresh. Select Search to retry.';
        }
    }
    function schedule(delay) {
        clearTimeout(timer);
        active?.abort();
        timer = setTimeout(refresh, delay);
    }
    search.addEventListener('input', () => schedule(250));
    library.querySelectorAll('select').forEach((select) => select.addEventListener('change', () => schedule(0)));
    library.addEventListener('keydown', (event) => {
        const menu = event.target.closest('.library-actions-menu[open]');
        if (event.key !== 'Escape' || !menu) return;
        menu.open = false;
        menu.querySelector('summary').focus();
    });
    document.addEventListener('click', (event) => {
        const menu = library.querySelector('.library-actions-menu[open]');
        if (menu && !menu.contains(event.target)) menu.open = false;
    });
    library.addEventListener('click', (event) => {
        const filter = event.target.closest('a[data-library-filter]');
        if (!filter) return;
        const destination = new URL(filter.href);
        const params = queryParameters();
        if (filter.dataset.libraryFilter === 'all') params.delete('status');
        else params.set('status', filter.dataset.libraryFilter);
        destination.search = params.toString();
        filter.href = destination.href;
    });
    form.addEventListener('submit', () => {
        clearTimeout(timer);
        active?.abort();
    });
    window.addEventListener('pagehide', () => {
        clearTimeout(timer);
        active?.abort();
    });
});

const editor = document.querySelector('[data-page-editor]');
if (editor) {
    const title = editor.querySelector('[name="page[title]"]');
    const slug = editor.querySelector('[name="page[slug]"]');
    const content = editor.querySelector('[name="page[content]"]');
    const wordCount = document.querySelector('[data-word-count]');
    const saveState = document.querySelector('[data-save-state]');
    const showTitle = editor.querySelector('[name="page[showTitle]"]');
    const showDate = editor.querySelector('[name="page[showDate]"]');
    const initial = () => JSON.stringify([title.value, slug.value, content.value, showTitle.checked, showDate.checked]);
    const original = initial();
    const returnedUnsaved = editor.dataset.unsaved === 'true';
    const isDirty = () => returnedUnsaved || initial() !== original;
    let submitting = false;
    // Never replace an existing or manually entered URL.
    let suggestSlug = editor.dataset.newPage === 'true' && slug.value === '';
    const update = () => {
        const words = content.value.trim().match(/\S+/gu)?.length ?? 0;
        wordCount.textContent = words + (words === 1 ? ' word' : ' words');
        const dirty = isDirty();
        saveState.textContent = dirty ? 'Unsaved changes' : 'No unsaved changes';
        saveState.dataset.dirty = String(dirty);
        document.querySelector('[data-slug-preview]').textContent = slug.value || 'your-page-title';
    };
    title.addEventListener('input', () => {
        if (suggestSlug) {
            slug.value = title.value
                .normalize('NFKD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '')
                .slice(0, 160)
                .replace(/-$/g, '');
        }
        update();
    });
    slug.addEventListener('input', () => {
        suggestSlug = false;
        update();
    });
    content.addEventListener('input', update);
    showTitle.addEventListener('change', update);
    showDate.addEventListener('change', update);
    window.addEventListener('beforeunload', (event) => {
        if (!submitting && isDirty()) {
            event.preventDefault();
            event.returnValue = '';
        }
    });
    editor.addEventListener('submit', () => {
        submitting = true;
    });
    // Keep the leave-page warning for publish/unpublish while edits are unsaved.
    document.querySelectorAll('[data-leave-editor]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            if (isDirty()) {
                event.preventDefault();
                saveState.textContent = 'Save your changes before changing publication status.';
                editor.querySelector('button[type="submit"]').focus();
            } else {
                submitting = true;
            }
        });
    });
    const dialog = document.querySelector('[data-preview-dialog]');
    const openPreview = document.querySelector('[data-preview-open]');
    if (typeof dialog?.showModal === 'function') {
        openPreview.addEventListener('click', () => {
            // Treat every character as text. Preview never inserts user HTML.
            dialog.querySelector('[data-preview-title]').hidden = !showTitle.checked;
            dialog.querySelector('[data-preview-date]').hidden = !showDate.checked;
            dialog.querySelector('[data-preview-title]').textContent = title.value.trim() || 'Untitled page';
            dialog.querySelector('[data-preview-content]').textContent =
                content.value || 'Your story will appear here.';
            dialog.showModal();
        });
        document.querySelector('[data-preview-close]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog) dialog.close();
        });
    } else {
        openPreview.hidden = true;
    }
    update();
}

// Native disclosures remain usable without JavaScript.
document.querySelectorAll('[data-review-menu], [data-workspace-account]').forEach((menu) => {
    const summary = menu.querySelector('summary');
    const panel = menu.querySelector('.attention-menu-panel');
    if (panel) {
        const fitPanel = () => {
            if (!menu.open) return;
            const bounds = (panel.offsetParent ?? summary).getBoundingClientRect();
            const below = window.innerHeight - bounds.bottom - 20;
            const above = bounds.top - 20;
            const opensUp = below < 220 && above > below;
            menu.classList.toggle('attention-menu-up', opensUp);
            panel.style.maxHeight = Math.max(80, Math.min(560, opensUp ? above : below)) + 'px';
        };
        menu.addEventListener('toggle', fitPanel);
        window.addEventListener('resize', fitPanel);
    }
    const dismissOutside = (event) => {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    menu.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !event.defaultPrevented && menu.open) {
            event.preventDefault();
            menu.open = false;
            summary.focus();
        }
    });
});

// The compact desktop rail and the mobile menu have independent state.
document.querySelectorAll('[data-compact-navigation]').forEach((button) => {
    const key = 'cms89.compactNavigation';
    const show = (compact) => {
        document.documentElement.classList.toggle('compact-navigation', compact);
        button.setAttribute('aria-pressed', String(compact));
    };
    button.hidden = false;
    try {
        show(window.localStorage.getItem(key) === '1');
    } catch {
        // Storage is optional.
    }
    button.addEventListener('click', () => {
        const compact = button.getAttribute('aria-pressed') !== 'true';
        show(compact);
        try {
            window.localStorage.setItem(key, compact ? '1' : '0');
        } catch {
            // Keep the choice for this screen.
        }
    });
});

// Keep mobile navigation compact; the full navigation remains available without JavaScript.
document.querySelectorAll('[data-sidebar-toggle]').forEach((toggle) => {
    const sidebar = document.getElementById(toggle.dataset.sidebarToggle);
    if (!sidebar) return;
    const mobile = window.matchMedia('(max-width: 800px)');
    const account = sidebar.querySelector('[data-workspace-account]');
    const groups = sidebar.querySelector('[data-sidebar-groups]');
    const current = sidebar.querySelector('[aria-current="page"]');
    const firstLink = sidebar.querySelector('.sidebar-link');
    const header = toggle.closest('.workspace-header');
    const isExpanded = () => toggle.getAttribute('aria-expanded') === 'true';
    const fitSidebar = () => {
        if (!mobile.matches || !isExpanded() || !header) return;
        const available = window.innerHeight - header.getBoundingClientRect().bottom - 12;
        sidebar.style.setProperty('--sidebar-available', Math.max(80, available) + 'px');
    };
    const setExpanded = (expanded) => {
        sidebar.classList.toggle('is-expanded', expanded);
        toggle.setAttribute('aria-expanded', String(expanded));
        if (expanded) {
            if (groups) groups.scrollTop = 0;
            fitSidebar();
        } else if (account) {
            account.open = false;
        }
    };
    sidebar.classList.add('is-collapsible');
    toggle.hidden = false;
    toggle.addEventListener('click', () => setExpanded(!isExpanded()));
    const dismissOutside = (event) => {
        if (isExpanded() && !sidebar.contains(event.target) && !toggle.contains(event.target)) setExpanded(false);
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || !isExpanded()) return;
        event.preventDefault();
        setExpanded(false);
        toggle.focus();
    });
    window.addEventListener('resize', fitSidebar);
    mobile.addEventListener('change', () => {
        const focused = document.activeElement;
        setExpanded(false);
        if (mobile.matches && sidebar.contains(focused)) toggle.focus();
        if (!mobile.matches) {
            if (focused === toggle) (current ?? firstLink)?.focus();
            current?.scrollIntoView({ block: 'nearest' });
        }
    });
    if (!mobile.matches) current?.scrollIntoView({ block: 'nearest' });
});
