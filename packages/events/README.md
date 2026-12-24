# Events for CMS89

[Download cms89-events.zip and its SHA-256 checksum](https://github.com/getcms89/events/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Enable Events under **Plugins**. Open its settings to set the calendar language, time zone and default organizer. Add the **Event calendar** block to a page, or link to `/features/events`. The month grid is optional in the block settings.

The published page owns the calendar URL. Event details and proposals opened from the block use /{page-slug}/events/… and render inside the page. The plugin workspace lists these pages and links to their editor.

Administrators can create and publish events from **Plugins → Events**. Each event has a start date and time, an optional end, a description, a location and an optional link.

If Directory is installed and enabled, assign an active, verified account to a published directory entry. Its owner can propose an event under **My events**, edit an existing proposal or cancel it. A new or edited proposal stays private until an administrator publishes it. The organizer is derived from the assigned entry. Standalone Events works for administrators without Directory.

Content archives include published events and their covers. Keep the database and original media for a full backup including unpublished events and organizer accounts.

Visitors can browse the next 90 days, today, the weekend or a selected month and search by title, venue or organizer. The monthly grid remains optional in the block settings.


The public calendar links to **Propose an event**. Signed-in members with a verified account and a published Directory listing assigned to them can submit an event for that business and follow it under **My events**. The proposal page explains how to reach the site's editorial team when no eligible business is attached. New submissions and owner edits wait for editorial approval. Editorial administrators can also manage their own association events directly.

Add a cover through the CMS media picker as an administrator, or upload an optional JPEG, PNG or WebP as a business owner. Event covers use the CMS media library, are retained by CMS content backup operations, and are public only alongside a published event or another published use of the same media. Existing events without covers remain valid.

## About this repository

This plugin is part of [CMS89](https://github.com/getcms89/cms89), free software under the GNU General Public License v3.0 or later. It is developed in the CMS89 monorepo, in `packages/events`; this repository is a read-only copy for Composer, so send issues and pull requests to the monorepo.
