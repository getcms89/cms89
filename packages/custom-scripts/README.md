# CMS89 Custom Scripts

[Download cms89-custom-scripts.zip and its SHA-256 checksum](https://github.com/getcms89/custom-scripts/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Install with Flex alongside CMS89 plugin API 1.
Run Doctrine migrations and install Symfony bundle assets. Open **Extensions → Custom Scripts** as an
administrator to find your account ID. The site operator authorizes administrators
by listing their IDs in CMS89_SCRIPT_ADMINS, separated by commas. Without this
setting no scripts run and no one can edit them. Removing a script author's ID
also stops that author's current scripts after cached pages expire.

Only install on sites with trusted administrators. Code runs with the privileges
of the public page and can send visitor data elsewhere. Administrators with
account reset capabilities are trusted too. Never paste secrets. Scripts are
managed through the admin workspace only and have no editor or MCP interface.

Create up to 20 scripts. Supply JavaScript without HTML tags, choose a placement,
consent category and optionally an exact public path such as /about. Enable
each script and the plugin separately. Save a previous version to restore it,
including its enabled state. Five prior versions per script are retained.
Each restore link identifies one saved version and expires when that version is removed.
Deleting a script removes its history. Purge any external page cache after changes.

Placement determines where code is inserted. Optional scripts require
an enabled `cms89/consent` provider. They follow its policy and can start after
the page has loaded. Choose Marketing for advertising. Essential scripts always run.
Strict Content Security Policy settings may block inline JavaScript.
