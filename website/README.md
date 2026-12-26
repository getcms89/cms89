# CMS89 website

The `cms89/website` starter is under development. For current installation options, start at [getcms89/cms](https://github.com/getcms89/cms).

This starter installs the CMS core without optional plugins. Use PHP 8.4.1 or later, Composer 2.4 or later
and a PDO driver for SQLite, MySQL or PostgreSQL. Composer resolves the core from GitHub,
preferring stable 0.4 releases and falling back to dev-main while in beta.

For optional plugins, use Composer or follow the [ZIP installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation). The starter includes `symfony/intl` for Consent Manager.

## Test the starter locally

Contributors can test the unpublished starter from a clean development checkout.

```sh
composer create-project --repository='{"type":"path","url":"./website","options":{"symlink":false,"versions":{"cms89/website":"dev-main"}}}' cms89/website ../my-site dev-main
cd ../my-site
```

Once a stable starter is tagged and listed on Packagist, use
`composer create-project cms89/website my-site` instead.

## Finish installation once

Point the HTTPS document root at **public/**. Keep **var/** private and writable by the
application. Run Composer and CLI commands as the same account that runs PHP for the
website. The setup key, site configuration and SQLite database are private to that
account. On hosts with separate accounts, configure private shared access with default
ACLs before installation. Never make these files world-readable.

Use SQLite or provide an empty database. Choose one setup method.

- **Browser** — Open `/setup` and paste the random key that Composer created in
  `var/setup.key`. Keep the key out of URLs and logs.
- **Terminal** — Run `php bin/console cms89:setup` and answer the prompts.
  Enter the public origin including the scheme and any nonstandard port.

Both paths create the first administrator and remove the key. Sign in at `/login`.
The CLI refuses a second installation. The website ignores any replacement key and
uses normal routing for `/setup` (404 on a fresh site). Installing the core bundle
alone in an existing Symfony project adds no installer.

## Update with Composer

Back up the entire project and database together, including `var/site.json` (credentials
and secret), uploads and the SQLite file if used. Update the CMS and plugins together in staging. Test the result before deploying.

```sh
composer update 'cms89/*' --with-all-dependencies
```

New starter projects audit production dependencies after updates and before locked installs.
Deploy the tested lockfile to production. Keep the explicit audit even with `--no-scripts`. Updating `cms89/cms` does not add the starter’s audit scripts to an existing project.

```sh
composer audit --locked --no-dev &&
composer install --no-dev &&
php bin/console doctrine:migrations:migrate --no-interaction &&
php bin/console cache:clear --env=prod
```

Composer refreshes public assets automatically unless you disable scripts. With `--no-scripts`, run `php bin/console assets:install public` after installation.

Browser ZIP updates are for standalone installations only.
