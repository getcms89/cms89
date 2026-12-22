# Install CMS89 on shared hosting

Use the **cms89.zip** asset on a [CMS89 release](https://github.com/getcms89/cms89/releases). GitHub's source archives omit dependencies. The standalone ZIP includes production PHP dependencies, compiled assets and the bundled plugins. It needs no Composer, Node.js or shell access on the host.

## Before you start

- Choose a single-server PHP host with HTTPS, PHP 8.4.1 or later and the extensions listed in the [requirements](../packages/cms/README.md#requirements). Enable PDO with SQLite, MySQL or PostgreSQL. For a database server, create a dedicated empty database and a user allowed to run migrations.
- The domain must serve **only the public/ directory**, at the root of the domain. Keep everything else outside the web root, including the ZIP. Stop if your hosting plan cannot do this. Apache needs permission to use the included `.htaccess` with `FallbackResource`. On other servers route missing files to `public/index.php`. PHP must see the real HTTPS scheme and hostname.
- Use SFTP or FTPS in binary mode, including hidden files. Alternatively extract the ZIP in the hosting file manager. Allow enough space for about 11,000 files, the site data, cache and backups.

## First installation

1. Extract the archive into an empty private folder. Create a writable `var/` alongside `public/`. PHP needs write access to `var/` only for the base install. Keep its contents private.
2. Generate a random string of at least 32 characters in your password manager. Save it as the only line of `var/setup.key` in plain text. Use a different password for your administrator account. The key proves that you control the hosting account.
3. Open `https://your-domain.example/setup` at the final address. The installer uses this address as the site URL. Fix any reported requirements, enter your key and choose a database. SQLite stores its database in `var/site.db`. For MySQL or PostgreSQL enter the connection details from the host.
4. Choose the site name, language and time zone. Enter the first administrator's email and password. Select **Install CMS89**. Successful setup removes the key, closes the installer and sends you to sign in. Choose a homepage in **Workspace → Overview**.

Keep `var/site.json` private and backed up. It contains the database connection, generated secret, site URL and installed release. Do not edit the shipped `.env`. Use a private `.env.local` for overrides such as mail delivery. See [production configuration](../packages/cms/README.md#production) for mail, schedules and the optional AI moderation worker. Do not enable features that require a worker unless your host supplies one.

## Update an existing standalone site

Use this procedure only for sites installed from the standalone ZIP. A [Composer website](../website/README.md) ignores setup keys after installation and handles `/setup` like any other page. Composer installations follow their existing [update instructions](../packages/cms/README.md#production).

1. Pause scheduled jobs and workers. Upload a **new** random `var/setup.key` to put the site in maintenance mode. Check that the homepage reports maintenance. Wait for in-flight requests to finish.
2. Back up the entire installation and database together. Include the private files and any external database. A [content archive](backups.md) alone excludes accounts and secrets. Keep a restorable copy of the previous release.
3. Replace the shipped `bin/`, `config/`, `src/`, `vendor/` and `public/bundles/` directories completely to remove obsolete code. Overwrite the remaining files supplied by the ZIP, including hidden files. Never mirror-delete the installation root. **Preserve var/, plugins/ and .env.local.** Do not remove the key during transfer. Reset OPcache from the hosting panel after the upload if available. This is required if the host disables PHP file timestamp checks.
4. Visit `/setup` at the original HTTPS address. Enter the key and select **Update CMS89**. CMS89 checks the uploaded files, uses the saved database and secret, applies pending migrations and starts with a fresh release cache. It never asks you to create an administrator again.
5. Check login, pages, search and media before restarting any workers or scheduled jobs.

If the transfer is interrupted, keep the site in maintenance, finish replacing the files and retry. If installation stops after database setup begins, a retry uses the saved connection. On a migration failure, check the server logs before retrying. To roll back, restore the previous files **and matching database** together, then remove the maintenance key. Never open an older release against a newer database.
