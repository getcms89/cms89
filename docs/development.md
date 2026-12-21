# Development and module boundaries

## Module boundaries

- **Identity** owns visitor and staff accounts, roles, activation, password hashing, and authentication.
- **Blog** owns posts, excerpts, publication snapshots, its archive presentation, and post media/menu providers.
- **Comments** owns moderated comments on blog posts, their settings and the review inbox. It reads posts through
  Blog's PostReferences contract and shows its section below each post through PostDiscussion; Blog does not know
  comments exist.
- **Content** owns document validation, page drafts, persistence, publishing, and public rendering.
- **Editor** owns the editing HTTP interface and Svelte UI.
- **Media** owns reusable images, PDF documents, external video records, optional collections, private file storage, and usage-provider contracts.
- **Site** owns homepage selection, explicit nested navigation and extensible destination contracts.
- **Content Contracts** expose immutable editor views and the PageEditor interface.
  The Editor CMS adapter consumes public module contracts and Symfony, never
  Content entities or repositories. Its session adapter uses Identity's
  CurrentIdentity contract to keep upload recovery tied to the original account;
  the reusable JavaScript editor remains independent of CMS identity services.

Within Content, Domain is framework-independent PHP; Application implements use
cases/contracts; Infrastructure implements persistence; UI adapts forms and HTTP.
Doctrine XML mappings live in each module's Infrastructure directory. There are no
cross-module ORM relations. Deptrac enforces the PHP boundaries.

Contracts is a module's public API: put a class or interface there only when
another module or a plugin uses it. An interface that only the module itself
needs, because Application or UI code calls something Infrastructure implements,
is a port and lives in Application. Repository interfaces live in Domain. Code
that needs a single Application service type-hints the class; it gets an
interface only when tests must replace it, as with ThemeManager.

Content exposes DocumentFormat for document normalization, plain text, and image IDs.
Blog depends on that contract, so it uses the same safe document format without
importing Content entities or duplicating the schema. Blog maintains its own
transactional draft/published media index. No cross-module ORM relations are added.

The reusable frontend source is in [frontend/editor](../frontend/editor/README.md):
core schema/commands, Svelte components, scoped styles, and its public entry points.
Import index.js for the component or mountEditor; import headless.js for the document
engine and commands without a Svelte or stylesheet import. Imports never discover
DOM targets, make CMS requests, or save documents.

The CMS adapter lives in frontend/cms: PageEditor owns drafts, recovery, publication
and page settings; MediaLibrary uses its injected media-client; main.js is the only
entry that discovers Symfony-rendered mounting targets. Pages and media can therefore
share the reusable writing module without coupling it to routes or storage.

Schema validation is Content/Domain/Document.php; server rendering is
packages/cms/templates/document.html.twig. The library's styles/document.css is copied to
packages/cms/public/document.css during the build for matching editor/preview/site rendering.
Adding a block requires updating the schema, validator and renderer deliberately,
plus tests. Images use an injected source policy; the CMS keeps its strict local
media-library policy. Arbitrary embeds are not accepted.

## Checks

```sh
symfony composer check
```

Runs PHPUnit, Deptrac, PHPStan (level 6), Symfony code style, configuration/template
linting, container validation, and Doctrine schema validation. Run PHPStan alone with
`symfony composer analyse`. It warms the development container first.
`phpstan-baseline.neon` lists the existing level 6 findings, mostly missing array value
types. New code must pass without adding to it; remove entries as you fix them.
Run only the PHP tests with `symfony composer test`. It sets `XDEBUG_MODE=off`, which
about halves the run when Xdebug is installed; do the same when calling
`vendor/bin/phpunit` directly, and choose another mode only to debug or measure
coverage.
Functional tests share the disposable `var/data_test.db` database through
tests/Support/TestDatabase.php, which verifies its resolved project path before
resetting it. The test environment turns off SQLite's disk syncs and keeps its
journal in memory (tests/Support/UnsyncedSqliteMiddleware.php): the file is
written for every test, and waiting for the disk took about half of the run.
The first reset of a run rebuilds the schema from the current mappings; later
resets only empty those tables, which is about 100 times faster on SQLite and
10 times faster on PostgreSQL. MySQL clears mapped tables with foreign key checks suspended only on the test connection during reset. With a PostgreSQL or MySQL `DATABASE_URL`, the test environment uses
a database named after it with a `_test` suffix (create it once with
`php bin/console doctrine:database:create --env=test`), and TestDatabase refuses
any other name. Run PHP suites serially; separate PHP test processes must not reset
that same database concurrently. Migration, overlapping-writer and plugin tests use
isolated temporary SQLite databases. Each database-owning package has one initial
migration. Keep these baselines immutable. Add future changes in new migrations
and test on SQLite, PostgreSQL and MySQL. Check fresh installations and
preserve regression coverage for data transformations until all sites have run them.
Tests whose queries could behave differently on another database (search,
sorting, pagination, counts, time zones, backups) carry `#[Group('database')]`.
The PostgreSQL and MySQL jobs run only that group (`vendor/bin/phpunit --group database`);
tag a new test with it when it reads the shared test database that way.
Credential storage is also checked with PHP opcode caching enabled, protecting
immediate key replacement/removal even when timestamp validation is disabled.

Keep tests at the boundary they protect:

- HTTP tests exercise routes, forms, permissions, publication and rendered output.
- Service/domain tests cover independent rules, malformed input and state changes.
- Headless editor tests cover serialization and commands; mounted Svelte tests
  cover focus, selection, recovery and other browser interactions.
- The editor dependency check enforces the reusable-library boundary. CSS cascade
  checks protect concrete styling regressions; Happy DOM does not verify pixels.

Mounted Svelte suites reuse frontend/tests/helpers/svelte.js for compilation,
temporary bundles and DOM-global cleanup. Keep CMS workflow tests in the CMS
suites instead of duplicating them in the reusable editor's API suite. Prefer
named data-provider cases to manual exception loops or unconditional assertions.

## Develop the editor (Node only at build time)

```sh
npm ci
npm run check
npm test
npm run build
```

`npm run check` runs svelte-check, ESLint and Prettier's format check over the frontend sources,
the hand-written scripts and styles in `packages/*/public/`. Run `npm run format` to apply
Prettier. Svelte markup is formatted with strict whitespace so formatting never changes rendering.

The build outputs a shared entry point, stylesheet and on-demand JavaScript modules to `packages/cms/public/editor/`. Keep those
generated assets and `package-lock.json` in version control alongside source changes. The build strips
whitespace from its output, so source formatting does not change what browsers download.
`.gitattributes` marks the generated files so `git diff` and GitHub collapse them.
The build caps initial JavaScript at 50,000 gzip bytes for site navigation and 45,000 for site settings.
It measures the admin shell scripts, shared entry point, and each screen's widgets with their static imports.
When adding a widget that mounts on either screen at page load, add it to that screen in `vite.config.js`.
Templates link the bundle's public files with `asset('bundles/cms89cms/cms.css')`; `assets:install`
exposes them under `public/bundles/`, as symlinks in this repository. The URL carries a hash of the
file's content, so an edited stylesheet or script reaches browsers without a manual `?v=` bump.
No Vite server, Node
runtime, CDN, or frontend dependency installation is required to run/deploy the CMS.
Composer installation does not invoke npm.

The JS tests exercise dependency boundaries, two mounted editor instances, CMS integration, save serialization, in-flight edits, failed saves, conflicts,
table commands, nested block round-trips, and undoable block operations. HTTP tests
exercise rich block validation, safe rendering, preview, and draft/public snapshots.
Browser checks cover slash commands, rich editing, autosave, publishing, previews,
and recovery after closing/reopening a tab during a failed save.

## Development profiler

Symfony's profiler and debug toolbar are installed as development dependencies
through Flex. In dev, HTML responses display the toolbar and /_profiler lists
captured requests. JSON responses carry X-Debug-Token/X-Debug-Token-Link headers
instead of a visible toolbar. Production does not register WebProfilerBundle.
Test collection is disabled by default; HTTP tests can opt in with enableProfiler().

## Registering feature blocks

The reusable editor accepts per-instance customBlocks definitions; it imports no
Blog or CMS code. A definition supplies a stable name, defaults, typed fields,
label/search terms, a maximum instance count, and an optional DOM preview.
The CMS registers blog.posts in frontend/cms/blog-blocks.js. See the reusable
editor README for the embedding API and examples.

On the server, register a Content Contracts DynamicBlockType with the
app.document_block_type tag for settings normalization and a maximum instance
count. Register a DynamicBlockRenderer with app.document_block_renderer to return
a BlockPresentation containing a module-owned Twig template and view data.
Blog provides both registrations. Names and scalar settings are persisted in a
root-only dynamicBlock node; queried posts, example cards, templates, and HTML
are never persisted as block content.

Content’s document boundary validates the registered type, its settings, root
placement, and instance count, with at most ten dynamic nodes in a document.
The shared Twig renderer dispatches only registered server presentations.
Unknown blocks retain their data in the reusable editor; the server refuses
unregistered new saves and omits unavailable renderers. New feature blocks can
therefore be implemented by a module without adding Blog conditions to the
core editor or Content document validator. This is a developer extension API;
the admin does not accept executable code or arbitrary HTML blocks.

## Symfony maintenance

Keep the development app on patched releases of its Symfony minor. Check
`php bin/console about` for the installed version and support window at each
release. Schedule the next minor upgrade before that window closes, even if the
next long-term support release is still pending.

For the next LTS, test the root project, CMS and plugins together on an upgrade
branch. Check compatibility with `composer prohibits symfony/framework-bundle <version>`.
Update the root Symfony pins and Flex constraint together, review package
constraints and recipe changes, and refresh the lockfile. Run the full CI matrix
and test a fresh install and an upgrade from the previous release before tagging.

## Package releases

Pushes to main and version tags run the full CI suite. Only a successful push build can call the split workflow. Pull requests and manual CI runs never publish. The split workflow discovers manifests in `packages/*/composer.json`. Add the corresponding write deploy key before merging a package. For example, `contact-form` uses `SPLIT_KEY_CONTACT_FORM`. The workflow checks every split and performs a dry run of every push before enabling the publishing jobs. If a remote becomes unavailable during publication, fix access and rerun the workflow for the same commit or tag. Each split produces the same commit on retry. Git cannot make pushes to separate repositories atomic.

## Beta SQLite checkpoint

This one-time procedure is only for the two Composer-based SQLite sites that
previously installed all nine database packages. Fresh installs use the normal
migration command. Never use this procedure for ZIP-managed packages, whose
receipts include migration hashes, or for partial or divergent installations.

Rehearse steps 2–5 in isolation using a restored backup. For the actual switch,
start at step 1 with the running site. Never deploy the rehearsal copy.

1. Put the site in maintenance mode outside the application. Close editors,
   suspend scheduled jobs and automatic restarts, then stop **all web and worker
   containers**. Even a health check can publish scheduled content. Verify no
   process has the database open. Keep the site stopped through step 4.
2. Take a consistent SQLite backup including committed WAL changes. Preserve
   files, plugin configuration, secrets and the previous release. Verify the
   restore in isolation and keep the originals for rollback. On the restored
   copy, finish pending migrations using the previous release (`428015d`).
   Check the schema with all original packages registered. The checkpoint has
   56 executed versions and includes `backup_retired_versions`.
3. From this repository with Composer dependencies, PHP SQLite3 and PDO SQLite,
   run the following against the offline checkpoint. Use a new private path.

   ```sh
   php tools/adopt-sqlite-baselines.php /private/checkpoint.db /private/candidate.db
   ```

   The tool compares the sorted SQLite schema and migration IDs with a fresh
   install at the checkpoint. It changes only Doctrine metadata in the output
   copy. A mismatch or an existing output file stops the operation.
4. Require a successful exit. Discard any output from an interrupted run.
   Verify SQLite integrity, foreign keys, every application row and media file.
   Run `doctrine:migrations:status` with the new release against the candidate.
   Expect nine recorded versions and zero pending. With three plugins removed,
   six are available and three are unregistered. Keep their records and tables.
   Never run schema cleanup or mark all versions executed to force a match.
5. Switch the release and database together using a fresh path with the correct
   owner and permissions. Never mix SQLite journal, WAL or SHM files from
   different copies. Keep [request-time publishing](publishing.md) off during
   smoke tests. Rebuild the cache and start the web containers behind maintenance
   mode. Check the blog, sign-in, drafts, plugins and media.

If verification fails, stop the containers again, restore the previous release,
files and database together, rebuild its cache and verify the restored site.
Only after verification, restore the usual publishing and restart settings,
refresh the cache and resume workers, scheduled jobs and traffic.
