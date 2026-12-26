# Install CMS89 on shared hosting

Download **cms89.zip** and **cms89.zip.sha256** from the same release on [getcms89/cms](https://github.com/getcms89/cms/releases). Skip older tags without these assets. GitHub's source archives omit dependencies. The standalone ZIP includes production PHP dependencies, compiled assets and the bundled plugins. It needs no Composer, Node.js or shell access on the host.

## Before you start

- Choose a single-server PHP host with HTTPS, PHP 8.4.1 or later and the extensions listed in the [requirements](../README.md#requirements). Enable XML and Sodium for the bundled packages. Enable PDO with SQLite, MySQL or PostgreSQL. For a database server, create a dedicated empty database and a user allowed to run migrations.
- The domain must serve **only the public/ directory**, at the root of the domain. Keep everything else outside the web root, including the ZIP. Stop if your hosting plan cannot do this. Apache needs permission to use the included `.htaccess` with `FallbackResource`. On other servers route missing files to `public/index.php`. PHP must see the real HTTPS scheme and hostname.
- Verify the ZIP with a SHA-256 tool before uploading. For example, run `sha256sum -c cms89.zip.sha256` in the download folder. Stop if the checksum differs.
- Allow enough space for about 11,000 files, the site data, cache and backups.

On shared hosts such as OVHcloud, let PHP write to `public/themes/` so the web server can serve theme CSS, fonts and images directly. CMS89 creates the cache when a theme is loaded. Keep the original theme packages in their private storage.

## First installation

1. Extract the archive with your hosting file manager or extract it locally and transfer the contents over SFTP or FTPS in binary mode. Use an empty private directory and include hidden files such as `.env` and `public/.htaccess`. Create a writable `var/` alongside `public/`. PHP needs write access to `var/` for setup. Browser updates also require write access to shipped files. Keep its contents private.
2. Generate a random string of at least 32 characters in your password manager. Save it as the only line of `var/setup.key` in plain text. Use a different password for your administrator account. The key proves that you control the hosting account.
3. Open `https://your-domain.example/setup` at the final address. The installer uses this address as the site URL. Fix any reported requirements, enter your key and choose a database. SQLite stores its database in `var/site.db`. For MySQL or PostgreSQL enter the connection details from the host.
4. Choose the site name, language and time zone. Enter the first administrator's email and password. Select **Install CMS89**. Successful setup removes the key, closes the installer and sends you to sign in. Choose a homepage in **Workspace → Overview**.

Keep `var/site.json` private and backed up. It contains the database connection, generated secret, site URL and installed release. Do not edit the shipped `.env`. Use **Site settings → Configure email** to test and save SMTP delivery with PHP Sodium. Enter the mailbox password directly. For OVHcloud MX Plan in Europe, use `smtp.mail.ovh.net`, TLS on port 465 and the full mailbox address as the username. A private `.env.local` supplies defaults when no SMTP override is saved. See [production configuration](../README.md#production) for mail, schedules and the optional AI moderation worker. Do not enable features that require a worker unless your host supplies one.

### OVHcloud MX Plan on shared hosting

Create a mailbox in OVHcloud Web Cloud or use an existing mailbox. For
[MX Plan](https://docs.ovhcloud.com/fr/guides/web-cloud/email-and-collaborative-solutions/mx-plan/landing-page-mx-plan),
use the full mailbox address and its password over TLS on port 465.
Place these values in `.env.local` alongside the standalone site's `.env`,
outside `public/`. Replace the example address and URL-encode the password.

```dotenv
MAILER_DSN="smtps://contact%40example.org:ENCODED_PASSWORD@smtp.mail.ovh.net:465"
MAILER_FROM="Example <contact@example.org>"
```

The standalone installer already sets the site URL. Test a password reset for
your own account and check the link points to the right domain. Keep the file
private and configure each site separately. Mail credentials never travel in a
content archive.

## Plugins

All 11 official plugins ship in the CMS ZIP. Enable the ones you want under
**Extensions → Plugins**. The browser update below updates their code and
runs their migrations together. Leave plugin uploads disabled for this.

For a separate trusted plugin, back up the site and follow the
[ZIP installation guide](../src/Plugins/README.md#zip-installation). Use the
hosting file manager to set `CMS89_PLUGIN_UPLOADS=1` in the private
`.env.local` file. Keep `plugins/` private and writable. Select **Update from ZIP**
on the installed plugin to upload its next version. Confirm in the same browser
within ten minutes. Afterward you can turn uploads off again.

## Update a standalone site in the browser

This is for installations from **cms89.zip**. Use Composer updates for the website starter. Existing Symfony applications keep their own deployment process.

### Before updating

- Download **cms89.zip** and **cms89.zip.sha256** from the same newer [official release](https://github.com/getcms89/cms/releases). Copy the first 64 characters of the checksum file. Get the checksum directly from the official release. A checksum supplied with an untrusted archive cannot establish its origin.
- Check the new release requirements. PHP must be able to replace the shipped application files, including those under `public/`. Keep the installation on one filesystem. Allow room for the uploaded archive and a second extracted copy. Allow at least 32 MB per upload, a larger POST limit and enough execution time to extract and verify the release. If OPcache is enabled, keep timestamp validation on. When the host blocks per-file invalidation, set `opcache.revalidate_freq` to five seconds or less. CMS89 stays in maintenance for one extra second beyond that interval before allowing the update to finish.

The **installed** version handles the upload. If an older updater reports “Could not refresh OPcache”, follow the recovery instructions below before retrying. On hosts that support per-directory PHP settings, temporarily disable OPcache for this site only (`opcache.enable=0` in `public/.user.ini`). Preserve existing settings and wait for the host to apply the change before retrying. Restore the original settings after the update.
- Keep custom files out of `bin/`, `config/`, `src/`, `vendor/` and `public/bundles/`. Those directories belong to the distribution. Setup stops before replacement if it finds added or modified files under `config/`, including a local secrets vault, or a changed `public/.htaccess`. Back up local files and move application overrides to `.env.local` or the hosting environment. If your host added Apache directives, ask the host how to keep them in effect before restoring the original `public/.htaccess` and retrying. Setup keeps `plugins/` and rebuilds uploaded plugin assets from it.

### Install the release

1. Pause workers and scheduled jobs. Use your hosting file manager to create a fresh private `var/setup.key` as for installation. Check that the homepage reports maintenance and wait for in-flight requests to finish.
2. Back up the entire installation and database together, including private files and any external database. A [content archive](https://github.com/getcms89/cms89/blob/main/docs/backups.md) alone excludes accounts and secrets. Keep a restorable copy outside the web root.
3. Open `/setup` at the original HTTPS address. Enter the key, choose **cms89.zip**, paste the checksum and select **Upload CMS89**. Keep the ZIP intact. The updater verifies it in a private directory before replacing the shipped files.
4. On **Finish your update**, confirm the version and enter the key again. Select **Update CMS89**. This request runs pending migrations using the new code and existing database, then closes setup. Check login, pages, search, plugins and media before restarting workers and schedules.

### Recovery

If validation fails before the switch, correct the problem and upload again. To cancel before the switch, remove only the fresh setup key. If the finish page is available after a timeout, resume there. For migration errors check the private PHP error log and resolve the cause before retrying. If the site configuration is missing during an update, restore the matching backup before continuing. Never delete `var/update.pending` to force a site online.

If the site reports an interrupted replacement or rollback is necessary, restore the **entire previous installation and matching database** from the same backup. Remove the maintenance key from the restored installation after verifying the restore. A file rollback alone cannot undo a database migration.
