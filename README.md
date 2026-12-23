# CMS89

CMS89 is a modular content management system for Symfony 8.2. Editors write pages and posts in a Svelte and Tiptap block editor with autosave, revision history, scheduled publishing and a shared media library. Sites get themes, comments, search and an MCP server for AI editors, and optional plugins add features such as contact forms, events or classifieds. The compiled frontend is committed, so hosting needs PHP only.

CMS89 is free software under the [GNU General Public License v3.0 or later](LICENSE).

## Looking to install CMS89?

Start at **[getcms89/cms](https://github.com/getcms89/cms)** for both the standalone installer and the Symfony bundle. For shared hosting, download **cms89.zip** and **cms89.zip.sha256** from [core releases](https://github.com/getcms89/cms/releases). Find individual ZIPs in the [plugin list](https://github.com/getcms89/cms#plugins).

This repository, **getcms89/cms89**, is for development, tests and contributions. The root app runs all packages together for development. The [Composer website starter](website/README.md) is under development and has no separate release yet.

## Packages

Each folder under `packages/` is a Composer package, published as its own read-only repository:

| Package | Folder | What it is |
| --- | --- | --- |
| `cms89/cms` | [packages/cms](packages/cms) | The CMS as a Symfony bundle |
| `cms89/ai-moderation` | [packages/ai-moderation](packages/ai-moderation) | Background AI comment moderation |
| `cms89/analytics` | [packages/analytics](packages/analytics) | Private content reports, consent-based visitors and sessions, engagement and on-demand AI insights |
| `cms89/consent` | [packages/consent](packages/consent) | Visitor choices, optional script categories and regional policies |
| `cms89/captcha` | [packages/captcha](packages/captcha) | Cloudflare Turnstile for public forms |
| `cms89/classifieds` | [packages/classifieds](packages/classifieds) | A moderated, expiring community classifieds board |
| `cms89/contact-form` | [packages/contact-form](packages/contact-form) | A contact form with a private administrator inbox |
| `cms89/custom-scripts` | [packages/custom-scripts](packages/custom-scripts) | Access-controlled JavaScript for public pages with consent and revision history |
| `cms89/integrations` | [packages/integrations](packages/integrations) | Google Analytics, Matomo and Plausible with shared consent controls |
| `cms89/directory` | [packages/directory](packages/directory) | A searchable, mapped and owner-managed directory |
| `cms89/editorial-review` | [packages/editorial-review](packages/editorial-review) | Editorial feedback on saved pages and posts |
| `cms89/events` | [packages/events](packages/events) | An event calendar with moderated submissions |

## Run the development app

The repository root is a small Symfony app that installs the packages from `packages/` and holds the tests. Install Composer, the Symfony CLI, and the PHP version in `.php-version` with the extensions that `packages/cms/composer.json` requires. The Symfony CLI selects that PHP version for the commands below.

```sh
symfony composer install
symfony console doctrine:migrations:migrate --no-interaction
symfony console cms89:admin:create you@example.com
symfony serve -d
```

Sign in at `/login`, then open `/admin/pages`. The administrator command prompts for a password.
Local `dev` and `prod` share `var/data_dev.db`. Tests use `var/data_test.db`.
Configure a separate `DATABASE_URL` on deployed servers. Sessions, uploads and backups live under `var/`.

## Development

Run the PHP checks against a migrated development database.

```sh
symfony composer check
```

Use Node 20.20 or later to work on the frontend. Commit the generated files under `packages/cms/public/editor/` and `packages/cms/public/document.css` with their sources.

```sh
npm ci
npm run check
npm test
npm run build
```

The frontend CI job also runs the [consent lifecycle checks](docs/consent-testing.md)
in Chromium and verifies that a clean build matches the shipped frontend files.

## Guides

- [Writing, the block editor, media, and revisions](docs/writing.md)
- [Site administration, accounts, navigation, and moderation](docs/administration.md)
- [Scheduling and shared previews](docs/publishing.md) · [Content archives and restore](docs/backups.md) · [Post series](docs/series.md)
- [Theme development](packages/cms/themes/README.md) · [Plugin development](packages/cms/src/Plugins/README.md) · [Public events](packages/cms/src/Plugins/EVENTS.md)
- [Module boundaries and testing](docs/development.md) · [Reusable editor API](frontend/editor/README.md)
- [Connecting AI assistants (MCP)](docs/mcp.md) · [MCP editing guide](packages/cms/docs/mcp-editor-guide.md)
