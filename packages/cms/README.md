# CMS89

## Install CMS89

- **Shared hosting or FTP** — Download **cms89.zip** and **cms89.zip.sha256** from [Releases](https://github.com/getcms89/cms/releases). Follow the [web installer and browser update guide](docs/standalone.md). The ZIP includes dependencies and bundled plugins.
- **Symfony with Composer** — Follow the [bundle instructions](#install-the-bundle) below. Manage updates with Composer. The separate `cms89/website` starter with browser and CLI setup is still in development.

GitHub's automatic source archives contain only the bundle. Choose a release with the **cms89.zip** asset for a complete site.

## Symfony bundle

`cms89/cms` is a content management system packaged as a Symfony bundle. Editors write pages and posts in a block editor with autosave, revisions and scheduled publishing, and manage media, navigation, themes and comments. AI editors can connect over MCP, and optional plugins add features such as contact forms, events or classifieds.

The CMS owns the whole site: it serves `/`, `/blog` (or wherever the Blog page is moved), `/search`, `/login`, `/account` and `/admin`. Install it in a new Symfony app.

CMS89 is free software under the GNU General Public License v3.0 or later. It is developed in the [CMS89 monorepo](https://github.com/getcms89/cms89). The [core repository](https://github.com/getcms89/cms) hosts the Composer package and standalone releases.

## Requirements

- PHP 8.4 with the ctype, dom, exif, fileinfo, gd, iconv, mbstring and zip extensions, plus the PDO driver for your database.
- Symfony 8.2.
- SQLite, PostgreSQL or MySQL.

## Install the bundle

During beta, Composer can fetch packages directly from their GitHub repositories. The commands below allow the development branch until a compatible 0.4 release is available. The bundle alone does not add a `/setup` installer.

1. Create the app and require the bundle. Symfony Flex registers `Cms89CmsBundle` and the bundles it depends on.

   ```sh
   symfony new my-site --version=8.2
   cd my-site
   composer config repositories.cms89 vcs https://github.com/getcms89/cms
   composer require "cms89/cms:^0.4 || dev-main"
   ```

2. Import the CMS routes at the end of `config/routes.yaml`. The CMS ends with the site's page routes, so it must come after your own routes.

   ```yaml
   cms89:
       resource: '@Cms89CmsBundle/config/routes.php'
   ```

3. Replace `config/packages/security.yaml`. The CMS brings its own user provider, sign-in form and roles (editor, administrator).

   ```yaml
   security:
       password_hashers:
           Cms89\Cms\Identity\Infrastructure\Security\SecurityUser: auto
       role_hierarchy:
           ROLE_ADMIN: [ROLE_EDITOR]
           ROLE_EDITOR: [ROLE_USER]
       providers:
           cms_users:
               id: Cms89\Cms\Identity\Infrastructure\Security\UserProvider
       firewalls:
           dev:
               pattern: ^/(_profiler(/|$)|(_wdt|assets|build)/)
               security: false
           mcp:
               pattern: ^/mcp(?:/|$)
               stateless: true
               provider: cms_users
               access_token:
                   token_handler: Cms89\Cms\Mcp\Infrastructure\Security\ConnectionTokens
                   failure_handler: Cms89\Cms\Mcp\Infrastructure\Security\BearerChallenge
               entry_point: Cms89\Cms\Mcp\Infrastructure\Security\BearerChallenge
           main:
               lazy: true
               provider: cms_users
               login_throttling:
                   max_attempts: 5
                   interval: '1 minute'
               form_login:
                   login_path: cms89_login
                   check_path: cms89_login
                   enable_csrf: true
                   default_target_path: admin_home
                   success_handler: Cms89\Cms\Identity\Infrastructure\Security\LoginSuccessHandler
               remember_me:
                   secret: '%kernel.secret%'
                   name: CMS89REMEMBERME
                   lifetime: 2592000
                   secure: auto
                   httponly: true
                   samesite: lax
                   signature_properties: [password, version]
               logout:
                   path: cms89_logout
                   target: cms89_home
                   enable_csrf: true
       access_control:
           - { path: '^/mcp(?:/|$)', roles: ROLE_EDITOR }
           - { path: '^/account(?:/|$)', roles: ROLE_USER }
           - { path: '^/admin/comments(?:/|$)', roles: ROLE_ADMIN }
           - { path: '^/admin/users(?:/|$)', roles: ROLE_ADMIN }
           - { path: '^/admin/site(?:/|$)', roles: ROLE_ADMIN }
           - { path: '^/admin(?:/|$)', roles: ROLE_EDITOR }
   ```

   The `mcp` firewall lets AI assistants connect at `/mcp` by signing in as an editor. It must come before `main`.

4. Delete `config/packages/mcp.yaml`. The MCP bundle's recipe creates a `default` server that exposes every MCP tool at `/mcp` without signing in. CMS89 declares its own server, `cms`, at the same address. Keep `config/routes/mcp.yaml`, which serves it.

5. Point `DATABASE_URL` at your database in `.env.local`, for example SQLite:

   ```sh
   DATABASE_URL="sqlite:///%kernel.project_dir%/var/data_dev.db"
   ```

6. Create the tables and the first administrator. The command asks for a password.

   ```sh
   php bin/console doctrine:migrations:migrate --no-interaction
   php bin/console cms89:admin:create you@example.com
   symfony serve -d
   ```

Sign in at `/login`. **Workspace → Overview** walks you through choosing a homepage.

## Plugins

The standalone ZIP already includes the bundled plugins. For sites with uploads enabled, the package links below open plugin releases. Follow the [ZIP installation guide](src/Plugins/README.md#zip-installation).

To install through Composer, choose a package below. Require one, run its migrations, then enable it under **Extensions → Plugins**:

```sh
composer config repositories.contact-form vcs https://github.com/getcms89/contact-form
composer require "cms89/contact-form:^0.4 || dev-main"
php bin/console doctrine:migrations:migrate --no-interaction
```

| Package | What it adds |
| --- | --- |
| [`cms89/ai-moderation`](https://github.com/getcms89/ai-moderation/releases) | Background AI comment moderation |
| [`cms89/analytics`](https://github.com/getcms89/analytics/releases) | Private content reports, consent-based visitors and sessions, engagement and on-demand AI insights |
| [`cms89/consent`](https://github.com/getcms89/consent/releases) | Consent Manager for optional scripts, visitor preferences and regional policies |
| [`cms89/captcha`](https://github.com/getcms89/captcha/releases) | Cloudflare Turnstile for public forms |
| [`cms89/classifieds`](https://github.com/getcms89/classifieds/releases) | A moderated, expiring community classifieds board |
| [`cms89/contact-form`](https://github.com/getcms89/contact-form/releases) | A contact form with a private administrator inbox |
| [`cms89/custom-scripts`](https://github.com/getcms89/custom-scripts/releases) | Access-controlled JavaScript for public pages with consent and revision history |
| [`cms89/integrations`](https://github.com/getcms89/integrations/releases) | Google Analytics, Matomo and Plausible with shared consent controls |
| [`cms89/directory`](https://github.com/getcms89/directory/releases) | A searchable, mapped and owner-managed directory |
| [`cms89/editorial-review`](https://github.com/getcms89/editorial-review/releases) | Editorial feedback on saved pages and posts |
| [`cms89/events`](https://github.com/getcms89/events/releases) | An event calendar with moderated submissions |

Install and enable [Consent Manager](https://github.com/getcms89/consent)
to run optional scripts. Essential scripts and independent Basic page counts
work without it.

To write your own, see the [plugin guide](src/Plugins/README.md).

### Removing a plugin

For an administrator-installed ZIP, follow [Updates and removal](src/Plugins/README.md#updates-and-removal).
For a Composer package, use the steps below.

1. Disable it under **Extensions → Plugins**. If other plugins depend on it, disable those first.
2. Delete its blocks wherever you placed them. Visitors never see a removed plugin's blocks, but a page or post that still holds one can't be saved.
3. Remove the package, then run the migrations:

   ```sh
   composer remove cms89/events
   php bin/console doctrine:migrations:migrate --no-interaction
   ```

Flex removes the bundle from `config/bundles.php`, and Composer clears the cache. The plugin's tables and data stay in the database, so requiring the package again brings everything back. Until then, the migrate command warns that the plugin's executed migrations are "not registered" and carries on. That warning is expected.

## Production

**Standalone sites** get `APP_SECRET` and `DEFAULT_URI` from `var/site.json` during setup. Keep that file private and use [browser updates](docs/standalone.md#update-a-standalone-site-in-the-browser). The manual secret, URL and Composer steps below apply to custom Symfony apps.

- Set a unique `APP_SECRET` in the secrets vault or local environment before starting production. The development placeholder stops production boot. Rotating the secret invalidates existing signed previews and remember-me cookies. Plan to issue new links and have users sign in again.
- Set `DEFAULT_URI` to the public site URL, including its scheme and any nonstandard port. Production requests must match that origin. If you serve aliases, configure Symfony's `framework.trusted_hosts` with an explicit allowlist. OAuth and MCP require the canonical origin even then. Behind a reverse proxy, trust only its actual addresses and configure the forwarded headers it sets.
- Configure a shared Symfony Lock store on all web and worker hosts in a multi-server deployment. Local file locks coordinate only processes using the same filesystem.
- Keep `var/` on durable storage: it holds uploads, installed themes, plugin secrets and backups.
- A new site sends no email: `MAILER_DSN` starts as `null://null`, and the sender defaults to the placeholder `CMS89 <no-reply@example.test>`. Before opening registration, use **Site settings → Configure email** to test and save SMTP settings, or set `MAILER_DSN` and `MAILER_FROM` in `.env.local` (see [Members and account emails](https://github.com/getcms89/cms89/blob/main/docs/administration.md#members-and-account-emails)).
- Scheduled posts and pages go live during normal site visits. For exact timing on a quiet site, also run `php bin/console cms89:publish-due --env=prod` every minute from cron (see [Publishing](https://github.com/getcms89/cms89/blob/main/docs/publishing.md)).
- If you use the AI moderation plugin, keep a worker running: `php bin/console messenger:consume ai_moderation --time-limit=3600`.
- Before updating, back up the full database, files, configuration, secrets and current release. Test the restore. A CMS content archive includes supported public plugin content and excludes accounts, credentials and private plugin data.
- **Composer sites only** — Use Composer 2.4 or later. Update the CMS and plugins together in staging. Test the result before deploying. Keep the tables and migration records of removed plugins.

  ```sh
  composer update 'cms89/*' --with-all-dependencies
  ```

  Deploy the tested lockfile to production. Keep the explicit audit even with `--no-scripts`. Updating `cms89/cms` does not add the starter’s audit scripts to an existing project.

  ```sh
  composer audit --locked --no-dev &&
  composer install --no-dev &&
  php bin/console doctrine:migrations:migrate --no-interaction &&
  php bin/console cache:clear --env=prod
  ```

## Connect an AI editor

Open **Extensions → AI connections** and paste the address it shows (your site followed by `/mcp`) into your assistant, for example as a custom connector in Claude. The assistant opens your site, you sign in and choose what it may do, and it connects. The site must use HTTPS for that, and Claude also needs it to be public. Apps that can't sign in can use a token from the same page instead. See [connecting AI assistants](https://github.com/getcms89/cms89/blob/main/docs/mcp.md) for details and the [MCP editing guide](docs/mcp-editor-guide.md) for what AI editors may do.
