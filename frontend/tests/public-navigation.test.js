import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { enhanceAccountMenu } from '../../packages/cms/public/account-menu.js';
import { enhanceNavigation } from '../../packages/cms/public/navigation.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
function setup(t, collapsible = false) {
    const window = new Window({ url: 'https://cms.test/' });
    const { document } = window;
    document.body.innerHTML = `
        <nav data-site-navigation>
            <ul class="site-menu">
                <li class="has-submenu">
                    <details id="company" class="site-menu-disclosure">
                        <summary>Company</summary>
                        <ul class="site-submenu">
                            <li><a id="overview" href="#company">Overview</a></li>
                            <li class="has-submenu">
                                <details id="team" class="site-menu-disclosure">
                                    <summary>Team</summary>
                                    <ul class="site-submenu">
                                        <li class="has-submenu">
                                            <details id="careers" class="site-menu-disclosure">
                                                <summary>Careers</summary>
                                                <ul class="site-submenu"><li><a id="jobs" href="#jobs">Jobs</a></li></ul>
                                            </details>
                                        </li>
                                    </ul>
                                </details>
                            </li>
                            <li class="has-submenu">
                                <details id="resources" class="site-menu-disclosure">
                                    <summary>Resources</summary>
                                    <ul class="site-submenu"><li><a href="#guides">Guides</a></li></ul>
                                </details>
                            </li>
                        </ul>
                    </details>
                </li>
                <li class="has-submenu">
                    <details id="products" class="site-menu-disclosure">
                        <summary>Products</summary>
                        <ul class="site-submenu"><li><a href="#product">A product</a></li></ul>
                    </details>
                </li>
            </ul>
        </nav>
        <button id="outside">Outside control</button>`;
    const nav = document.querySelector('nav');
    let menuToggle = null;
    if (collapsible) {
        nav.id = 'mobile-menu';
        nav.setAttribute('data-collapsible-navigation', '');
        menuToggle = document.createElement('button');
        menuToggle.type = 'button';
        menuToggle.hidden = true;
        menuToggle.setAttribute('data-navigation-toggle', '');
        menuToggle.setAttribute('aria-controls', nav.id);
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.innerHTML = '<span>Menu</span>';
        nav.before(menuToggle);
    }
    const destroy = enhanceNavigation(nav);
    t.after(() => {
        destroy();
        window.close();
    });
    const branch = (id) => document.getElementById(id);
    const summary = (id) => branch(id).querySelector('summary');
    const open = async (id) => {
        if (!branch(id).open) summary(id).click();
        await settle();
    };
    return { window, document, nav, destroy, branch, summary, open, menuToggle };
}

test('native disclosure clicks open one sibling branch while preserving its ancestors', async (t) => {
    const { open, branch } = setup(t);
    await open('company');
    await open('team');
    await open('careers');
    assert.equal(branch('company').open, true);
    assert.equal(branch('team').open, true);
    assert.equal(branch('careers').open, true);

    await open('resources');
    assert.equal(branch('company').open, true);
    assert.equal(branch('team').open, false);
    assert.equal(branch('careers').open, false);
    assert.equal(branch('resources').open, true);

    await open('products');
    assert.equal(branch('company').open, false);
    assert.equal(branch('resources').open, false);
    assert.equal(branch('products').open, true);
});

test('Escape closes one nested level and restores focus to its summary', async (t) => {
    const { window, document, open, branch, summary } = setup(t);
    for (const id of ['company', 'team', 'careers']) await open(id);
    document.getElementById('jobs').focus();

    function escape() {
        const event = new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        document.activeElement.dispatchEvent(event);
        assert.equal(event.defaultPrevented, true);
    }
    escape();
    assert.equal(branch('careers').open, false);
    assert.equal(branch('team').open, true);
    assert.equal(document.activeElement, summary('careers'));
    escape();
    assert.equal(branch('team').open, false);
    assert.equal(branch('company').open, true);
    assert.equal(document.activeElement, summary('team'));
    escape();
    assert.equal(branch('company').open, false);
    assert.equal(document.activeElement, summary('company'));
});

test('outside pointer clicks dismiss every level without preventing the click or moving focus', async (t) => {
    const { window, document, open, branch, summary } = setup(t);
    await open('company');
    await open('team');
    summary('company').focus();
    const event = new window.PointerEvent('pointerdown', { bubbles: true, cancelable: true });
    document.getElementById('outside').dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(branch('company').open, false);
    assert.equal(branch('team').open, false);
    assert.equal(document.activeElement, summary('company'));
});

test('keyboard focus can move within a submenu and closes it when leaving the navigation', async (t) => {
    const { document, open, branch, summary } = setup(t);
    await open('company');
    summary('company').focus();
    document.getElementById('overview').focus();
    assert.equal(branch('company').open, true);

    document.getElementById('outside').focus();
    await settle();
    assert.equal(branch('company').open, false);

    await open('company');
    summary('company').focus();
    summary('company').blur();
    await settle();
    assert.equal(branch('company').open, false);
});

test('destination links keep normal navigation semantics and close the disclosure', async (t) => {
    const { window, document, open, branch } = setup(t);
    await open('company');
    const link = document.getElementById('overview');
    const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(link.getAttribute('href'), '#company');
    assert.equal(branch('company').open, false);
});

test('initialization is idempotent and cleanup removes enhancement listeners', async (t) => {
    const { window, document, nav, open, branch, destroy } = setup(t);
    assert.equal(enhanceNavigation(nav), destroy);
    destroy();
    destroy();
    await open('company');
    document.getElementById('outside').dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
    assert.equal(branch('company').open, true);
    const reinitialize = enhanceNavigation(nav);
    assert.notEqual(reinitialize, destroy);
    document.getElementById('outside').dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
    assert.equal(branch('company').open, false);
    reinitialize();
});

test('root panels align away from the viewport edge and static mobile panels stay inline', async (t) => {
    const { window, open, branch } = setup(t);
    const panel = branch('company').querySelector('.site-submenu');
    panel.style.position = 'absolute';
    panel.getBoundingClientRect = () => ({ right: window.innerWidth + 20 });
    await open('company');
    assert.equal(branch('company').classList.contains('align-end'), true);
    panel.getBoundingClientRect = () => ({ right: window.innerWidth - 50 });
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(branch('company').classList.contains('align-end'), false);

    panel.getBoundingClientRect = () => ({ right: window.innerWidth + 20 });
    panel.style.position = 'static';
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(branch('company').classList.contains('align-end'), false);
});

test('an opted-in flat menu exposes its toggle and keeps expanded state in sync with the navigation', (t) => {
    const { document, nav, menuToggle } = setup(t, true);
    nav.innerHTML = '<a href="#writing">Writing</a><a href="#about">About</a>';
    assert.equal(menuToggle.hidden, false);
    assert.equal(menuToggle.getAttribute('aria-controls'), nav.id);
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(nav.dataset.navigationEnhanced, 'true');
    assert.equal(nav.dataset.navigationOpen, 'false');
    assert.equal(nav.hidden, false, 'The theme CSS owns responsive visibility; native fallback stays available.');
    menuToggle.click();
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'true');
    assert.equal(nav.dataset.navigationOpen, 'true');
    menuToggle.click();
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(nav.dataset.navigationOpen, 'false');
    assert.ok(document.querySelector('a[href="#writing"]'));
});

test('Escape dismisses nested disclosures first, then the entire mobile menu and restores toggle focus', async (t) => {
    const { window, document, nav, menuToggle, open, branch, summary } = setup(t, true);
    menuToggle.click();
    await open('company');
    await open('team');
    summary('team').focus();
    const escape = () =>
        document.activeElement.dispatchEvent(
            new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
        );
    escape();
    assert.equal(branch('team').open, false);
    assert.equal(branch('company').open, true);
    assert.equal(nav.dataset.navigationOpen, 'true');
    escape();
    assert.equal(branch('company').open, false);
    assert.equal(nav.dataset.navigationOpen, 'true');
    escape();
    assert.equal(nav.dataset.navigationOpen, 'false');
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, menuToggle);
});

test('outside clicks close the opted-in menu while clicks on its toggle do not count as outside', (t) => {
    const { window, document, nav, menuToggle } = setup(t, true);
    menuToggle.click();
    menuToggle.querySelector('span').dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
    assert.equal(nav.dataset.navigationOpen, 'true');
    const outside = new window.PointerEvent('pointerdown', { bubbles: true, cancelable: true });
    document.getElementById('outside').dispatchEvent(outside);
    assert.equal(outside.defaultPrevented, false);
    assert.equal(nav.dataset.navigationOpen, 'false');
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'false');
});

test('following a destination closes the mobile menu without cancelling navigation', (t) => {
    const { window, document, nav, menuToggle } = setup(t, true);
    menuToggle.click();
    const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
    document.getElementById('overview').dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(nav.dataset.navigationOpen, 'false');
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'false');
});

test('focus can return to the toggle to close the menu and leaving both controls dismisses it', async (t) => {
    const { document, nav, menuToggle } = setup(t, true);
    menuToggle.click();
    document.getElementById('overview').focus();
    menuToggle.focus();
    await settle();
    assert.equal(nav.dataset.navigationOpen, 'true');
    menuToggle.click();
    assert.equal(nav.dataset.navigationOpen, 'false');
    menuToggle.click();
    document.getElementById('outside').focus();
    await settle();
    assert.equal(nav.dataset.navigationOpen, 'false');
});

test('cleanup restores the no-script fallback and reinitialization attaches exactly one toggle handler', (t) => {
    const { nav, menuToggle, destroy } = setup(t, true);
    menuToggle.click();
    destroy();
    assert.equal(menuToggle.hidden, true);
    assert.equal(menuToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(nav.hasAttribute('data-navigation-enhanced'), false);
    assert.equal(nav.hasAttribute('data-navigation-open'), false);
    menuToggle.click();
    assert.equal(nav.hasAttribute('data-navigation-open'), false);
    const dispose = enhanceNavigation(nav);
    assert.equal(enhanceNavigation(nav), dispose);
    menuToggle.click();
    assert.equal(nav.dataset.navigationOpen, 'true');
    dispose();
});

test('a toggle cannot collapse a different navigation or one without explicit opt-in', (t) => {
    const window = new Window({ url: 'https://cms.test/' });
    const { document } = window;
    document.body.innerHTML =
        '<button data-navigation-toggle aria-controls="other-menu" aria-expanded="false" hidden>Menu</button><nav id="main-menu" data-site-navigation data-collapsible-navigation><a href="#home">Home</a></nav>';
    const nav = document.querySelector('nav'),
        button = document.querySelector('button');
    const dispose = enhanceNavigation(nav);
    assert.equal(button.hidden, true);
    assert.equal(nav.hasAttribute('data-navigation-enhanced'), false);
    dispose();
    button.setAttribute('aria-controls', 'main-menu');
    nav.removeAttribute('data-collapsible-navigation');
    const another = enhanceNavigation(nav);
    button.click();
    assert.equal(button.hidden, true);
    assert.equal(nav.hasAttribute('data-navigation-enhanced'), false);
    t.after(() => {
        another();
        window.close();
    });
});

test('account dropdown closes other header disclosures and restores focus on Escape', async (t) => {
    const window = new Window();
    t.after(() => window.close());
    const { document } = window;
    document.body.innerHTML =
        '<header><details open><summary>Menu</summary></details><details class="site-account-menu"><summary>Account</summary><div class="site-account-panel"><a href="/account">Profile</a></div></details></header><button>Outside</button>';
    const menu = document.querySelector('.site-account-menu');
    const trigger = menu.querySelector('summary');
    const outside = document.querySelector('button');
    enhanceAccountMenu(menu);
    menu.open = true;
    await settle();
    assert.equal(document.querySelector('details').open, false);
    menu.querySelector('a').focus();
    assert.equal(menu.open, true);
    document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(menu.open, false);
    assert.equal(document.activeElement, trigger);
    menu.open = true;
    outside.focus();
    assert.equal(menu.open, false);
    menu.open = true;
    outside.click();
    assert.equal(menu.open, false);
});
