# Directory for CMS89

[Download cms89-directory.zip and its SHA-256 checksum](https://github.com/getcms89/directory/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Enable **Directory** in the workspace under **Plugins**. Create categories, then add and publish entries from the directory workspace. Renaming a category updates every associated entry. Deleting a category with entries requires a replacement and moves all its entries, including drafts. Add the **Directory** block to any content page or link to the standalone catalogue at /features/directory. Keep /directory available as an ordinary CMS page; the individual entry pages are at /directory/{slug}. The block can omit the map or show a single category. A page scoped to a deleted category shows an empty directory.

The published page owns the catalogue URL. Entry links from the block use /{page-slug}/entries/{entry-slug} and render inside the page. The plugin workspace lists these pages and links to their editor.

Visitors can search by name, address or description, filter by category, open the map on demand and open individual entries. Addresses with identical coordinates share a marker. The Leaflet assets are bundled and the map uses OpenStreetMap tiles. Leaflet's BSD license is in public/vendor/leaflet/LICENSE. Search and category filtering also work with the server-rendered form. On individual entries, the map link opens the location directly in OpenStreetMap when JavaScript is unavailable.

Administrators can assign a published or draft entry by the email of an active, verified CMS user. The owner sees the entry in their account, can maintain its public description, category, phone, opening hours and links, and may add or remove up to four photos via the CMS media storage. Administrators control ownership and publication. Enter an address to link an active, verified account. For another address, review and send a seven-day, one-use invitation. The recipient can register from the invitation even when public registration is closed, then verify the invited email and accept the invitation while signed in. Inviting an owner leaves any current owner in place until the recipient accepts. The admin can revoke or replace a pending invitation. Owners have a private preview and a description editor for paragraphs, lists, emphasis and links. They can delete entries from the edit page. Deleted entries lose their public and account links, while photos stay in the CMS media library.

Import a catalogue through Symfony Console.

~~~sh
bin/console cms89:directory:import path/to/entries.json
~~~

The JSON array uses id, name, category, address and description. Categories are matched by name and created on first use. Optional fields include phone, hours, website, source, instagram, facebook, and the latitude and longitude pair. Existing identifiers and user edits are preserved on repeat imports. A record may have up to four photos defined with an existing CMS media asset ID in asset, an alt description, and optional credit and creditUrl. Entries imported through the console are published.

Content archives include published entries, categories and photos. Keep the database and original media for a full backup including unpublished entries, owners and invitations.

Published entries have an editorial or compact presentation, selected on the page’s Directory block. Theme packages can override the optional `record` template for `record.kind == 'directory-entry'`. The public context is `record.layout`, `record.hasPhotos` and `record.language`. Use the rendered `slots.backLink`, `slots.heading`, `slots.gallery`, `slots.description` and `slots.practical` to arrange the entry, or `slots.content` for the default design. The same template works inside an editable page and at the standalone entry URL.

## About this repository

This plugin is part of [CMS89](https://github.com/getcms89/cms89), free software under the GNU General Public License v3.0 or later. It is developed in the CMS89 monorepo, in `packages/directory`; this repository is a read-only copy for Composer, so send issues and pull requests to the monorepo.
