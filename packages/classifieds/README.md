# CMS89 Classifieds

[Download cms89-classifieds.zip and its SHA-256 checksum](https://github.com/getcms89/classifieds/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Enable **Classifieds** in the CMS plugins screen after installing the bundle and running the Doctrine migrations. Add the **Classified listings** block to an editable page or link to `/features/classifieds` from the navigation. The `/classifieds` slug is available for an editable CMS page. The plugin settings control the standalone board title and introduction, the language, currency for new listings, and the lifetime starting from first approval.

The published page owns the board URL. Listings, contact forms and submission steps opened from the block use /{page-slug}/listings/… and render inside the page. The plugin workspace lists these pages and links to their editor.

Visitors can search the board, narrow by topic or publication period, and sort by date. Topic labels show the number of matching public listings. Readers can remove individual filters without leaving the board. Signed-in members can submit general listings, rentals, donations, sales, wanted notices and offers or requests for help. Rental listings support an optional price per day, week or month. They can attach up to four JPEG, PNG or WebP photos, then track, edit or withdraw their own listings from **My listings**. Changes to a published listing send it back to moderation. Re-approval keeps the original expiry. Administrators review listings in **Plugins → Classifieds**, where they can search the moderation queue and filter by status, including expired listings. Expired and unapproved listings are hidden from the board and their public detail and photo routes.

Choose **Listing topics** in the Classifieds workspace to create subjects such as housing or services. Each subject can collect its own short or long text, whole numbers, decimals, or single-choice fields. Mark a field required when members must answer it. A renamed topic keeps its existing filter URL. An archived topic stops accepting new listings, while published listings remain available. Once a topic is available, members select one when posting. Existing listings without a topic still open at the same URLs and can be assigned a topic by their author.

Replies use Symfony Mailer and the listing author's current active account address. The recipient address remains private. Listings stay visible when the author’s account is unavailable. Their contact form is hidden. Configure `MAILER_DSN` and `MAILER_FROM` to deliver replies. A site with a null mail transport can still accept and manage listings. Enable CMS89 registration if visitors should be able to create and verify their own accounts.

Uploaded photos are reduced to WebP and stored in `var/classifieds_photos_<environment>`. They follow the privacy of the listing. Administrators can still review existing photos while the plugin is disabled. Save that directory alongside the application database, including `plugin_classifieds_listings`. CMS89 content archives preserve the listing block. Restore plugin records and private photo files from the application backup.

## About this repository

This plugin is part of [CMS89](https://github.com/getcms89/cms89), free software under the GNU General Public License v3.0 or later. It is developed in the CMS89 monorepo, in `packages/classifieds`; this repository is a read-only copy for Composer, so send issues and pull requests to the monorepo.
