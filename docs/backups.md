# Content archives

Backups in the administration exports a private ZIP and offers upload, review
and restore. Restore replaces core content and adds missing public plugin records. It requires an
administrator, a CSRF-protected confirmation and the administrator's password.
If site content changes before you confirm, choose **Recheck archive** to
review the same upload again and enter your password for the new confirmation.
A private recovery archive is created before replacement.

Included: pages and posts (draft and published), comments, taxonomies, series,
media metadata and originals, galleries, menus, identity, patterns, revisions,
URL history, theme files/settings/areas/variations and publication schedules.

Excluded: accounts and passwords, account settings/tokens, sessions, application
and email secrets, AI connections/activity, AI settings and API keys, plugin settings/secrets/private inboxes, queues, caches and
derived image variants. Those remain unchanged on the destination. Install and
configure required plugins separately. Comment author IDs and revision actor IDs
are preserved; importing content does not create accounts for those authors.

Preview links are revoked and restored schedules are paused. Optimistic versions
are advanced so an old open editor cannot overwrite restored content. Reload
open editors after restoring.

Use archives only from a trusted site. Checksums detect damage, not authenticity.
Archives include every installed theme, even inactive ones. Restore with the same
CMS release and matching theme versions. For example, an archive containing
Evergreen or Mosaic 1.8.0 needs the release that shipped those files.

Before upgrading, keep the current release and a full backup of the database,
files, configuration and secrets. Test the restore on an isolated copy. After
deploying, export and inspect a fresh content archive, then test restoring it
on a copy of the new release. Keep the previous backup for rollback.

The archive schema must match the destination. The schema
check compares column types as the database reports them, so an archive restores
only into the same kind of database (SQLite, PostgreSQL or MySQL). Existing theme
or immutable media files must have identical contents. Missing theme/media files
are copied; existing originals are never deleted. A missing original on the
current site prevents creation of its recovery copy: repair it before restoring.

The destination keeps retired version numbers in `backup_retired_versions` even after content is deleted. Restores preserve these numbers and raise them when needed to prevent stale edits.

PostgreSQL and MySQL exports use a repeatable-read snapshot. Restore blocks writes to the content tables during final verification and replacement. A write committed before verification requires a fresh review. Avoid long-running write transactions during maintenance. Media uploads, deletions and legacy imports share a Symfony lock with backup operations.

Run the commands with the site's PHP version, environment and migrations.

```sh
php bin/console cms:backup:export /private/path/site.zip --env=prod
php bin/console cms:backup:inspect /private/path/site.zip --env=prod
php bin/console cms:backup:restore /private/path/site.zip --force --env=prod
php bin/console cms:backup:prune-staged --env=prod
```

CLI export refuses to overwrite files. Archives are private files in
var/backups_ENV; web exports are removed after download. Recovery archives remain
there for administrators to retain or delete through their hosting/file tools.
Keep them outside the web root. The web page links the latest recovery archive
for the current session.

## Public plugin content

Install the same plugins and run their migrations before restoring. Enable and
configure them on the destination to display their content. The archive includes
published directory entries with categories and photos, published events with
covers, and published, unexpired classifieds with topics and WebP photos.
Inactive topics travel only when a public listing still uses them.

Restore adds missing records. Local records with the same identifier keep their
content, photos, ownership and moderation state. Imported records have no local
owner. A transferred listing cannot relay messages to its original seller.
Public names and text remain visible. Review them before sharing an archive.
Account links, invitations, pending submissions, messages, analytics, review
history, scripts, plugin configuration and credentials stay on the original site.
Review blocks an import if a directory category name belongs to another ID
or a directory slug and navigation ID no longer match. Resolve the conflict
before restoring to keep menu links intact.
Older archives without plugin tables still restore core content.

Keep a full database and file backup, including `var/classifieds_photos_ENV` and
`var/images_ENV`, to recover private data and account links or roll back an import.
A content archive cannot undo additions to plugin tables.

## Uploads and limits

Web restore uploads use a private `review-uploads` subdirectory. Reviews expire
after 30 minutes. **Cancel review** removes the staged upload, and opening
Backups prunes expired uploads. Run `cms:backup:prune-staged` from scheduled
maintenance for sites with infrequent backup activity.

Web uploads accept up to 256 MiB compressed, 1 GiB expanded, 50 MiB of database
content, 100,000 rows per table and 20,000 files. Compression-ratio checks also
apply. Hosting PHP upload limits may be smaller. Use the command-line inspect
and restore commands for larger archives from a trusted site. Local exports and
automatic recovery copies can grow beyond the upload limits. The default local expanded size ceiling is 64 GiB. Allow temporary
disk space for their expanded files and the recovery archive.

Only format 2 is supported. Exports stream database rows as newline-delimited
JSON in a separate ZIP entry per table.

Architecture: Backups owns archive validation/orchestration. BackupData uses an
explicit core-content table allowlist; adding a new persistent feature requires
an explicit archive-format/schema decision. BackupFiles adapters in Media and
Themes own their file inventory and validation. Restore validates every entry,
path, checksum and schema before writing, rejects links/executables, takes a
Symfony lock and commits content in a database transaction. Existing plugin
inboxes/settings and identity tables are outside that transaction's allowlist.
