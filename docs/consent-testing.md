# Testing consent across page loads

The browser makes one decision for each category. A loaded third-party library
can keep listening for clicks even after CMS89 stops its own requests. The checks
therefore cover both permission decisions and the lifetime of the document.

## Guarantees

| Situation | Expected behavior |
| --- | --- |
| A choice cannot be saved | Show a retry warning. Temporary permission applies only to the current document. |
| A page loads or returns from browser history | Read the saved decision and the current tab's restriction before starting optional scripts. A tab restriction can only reduce saved permissions. |
| A running category loses permission | Send one withdrawal event. Unload the document as soon as the saved choice or a verified tab restriction makes a reload safe. |
| An inactive category loses permission | Do not reload solely for that category. |
| A newer decision appears during editing | Keep only permissions allowed by both decisions. |
| A grant expires | Stop the active scripts and replace the old record with a renewal marker. This keeps previously refused categories off across upgrades. |

If both stores reject a withdrawal and a saved grant could restart on reload,
CMS89 stops its own collection, shows the warning and waits for a successful
retry or a confirmed refusal in another tab. The browser cannot reliably unload
third-party listeners while keeping the same document. A tab restriction cannot
update other tabs or survive closing the tab.

Opt-out and no-banner policies can start optional tools when no record exists.
If an older tab deletes a grant at expiry, an open Consent Manager tab that
observed that grant restores the renewal marker. A fresh tab cannot recover a
record that was already deleted before it loaded. The updated pre-plugin
loader also writes the marker so it survives the upgrade.

## Repeatable checks

After `npm ci`, run the fast matrix and the full browser checks.

```sh
node --test frontend/tests/public-scripts.test.js frontend/tests/analytics.test.js
npx playwright-core install --no-shell chromium
npm run test:consent-browser
```

The matrix varies read and write failures, session storage availability,
full and partial refusals, delayed loaders and history restoration. It also
checks expiry with a controlled clock, later retries and cross-tab updates.

The browser suite uses the production permission, script placement and
integration code with an intercepted tracker. No traffic goes to an analytics
provider. The history test requires a real back/forward cache restore and fails
if Chromium silently uses a fresh page. Use full Chromium for this check.
