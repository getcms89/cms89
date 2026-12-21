# CMS89 plugin API 4

Plugins are Symfony bundles installed through Composer or a trusted CMS89 ZIP. Installing supplies code, routes,
schema and assets; enabling switches the feature on. Bundles remain registered
while disabled, so saved documents and plugin data remain readable.

[Contact form](https://github.com/getcms89/cms89/tree/main/packages/contact-form) is the working example.

## User workflow

1. Open **Extensions → Plugins** and enable **Contact form**.
2. Open **Settings** to change the button label or the confirmation message.
3. Create a page, such as Contact, type **/contact** in it and insert **Contact
   form**, then publish the page normally. Editor Preview forms cannot submit messages.
4. Read received messages in the administrator-only **Inbox**.

The form only exists as a block: the page around it holds its heading and
introduction, and visitors come back to that page after sending. Submissions are
saved in the private inbox; the plugin does not send email or require SMTP.

Disabling removes the block from insertion menus and stops its public form.
Existing blocks stay stored, with an unavailable notice in the editor. The rest
of each document can still be edited and saved; public rendering omits disabled
blocks. Settings and received messages remain accessible to administrators.
Re-enabling restores the feature with its prior configuration.

New plugins start disabled. The list explains unsupported API versions and
missing/disabled dependencies. Disable enabled dependents before their required
plugin. For ZIP packages see [Updates and removal](#updates-and-removal).
For Composer packages see [Removing a plugin](../../README.md#removing-a-plugin).

## Dependency checks

CMS89 checks every registered plugin, including disabled ones. Dependencies in
PluginDefinition::requires and direct composer.json requirements on other
plugin packages must form an acyclic graph. A missing CMS dependency blocks
activation. Shared dependencies are allowed. The check rejects duplicate plugin
IDs and packages installed through both ZIP and Composer. It also checks each
installed ZIP's requirements and conflicts against the new package versions.

ZIP installation and updates check the proposed graph before running migrations.
This repository also runs php bin/console cms89:plugins:check after Composer
refreshes the cache. Other hosts and deployments using --no-scripts should
refresh the Symfony cache and run that command before switching traffic.
The Doctrine migrate and execute commands repeat the check. A cycle prints
its path and stops the command. Composer has already written the packages at
that stage, so fix the declarations or restore the previous release before
deploying. Use a corrected ZIP update to break an existing ZIP cycle.

## ZIP installation

The development app supports ZIP uploads in **Extensions → Plugins**. Production
defaults to Composer only. To opt in, set `CMS89_PLUGIN_UPLOADS=1` in the server
environment or `.env.local` and sign in as an administrator. A remember-me
cookie alone is insufficient. Set the flag to 0 to prevent ZIP installs, updates and removals without
disabling installed bundles. Only enable this for administrators trusted to
deploy PHP. A disabled plugin still loads PHP on every boot.

For a separate Symfony 8.2 host using the CMS package, follow
[the development kernel](../../../../src/Kernel.php). Implement
`Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginHost` and replace MicroKernelTrait
with ZipPluginKernelTrait from the same namespace. Preserve its cache suffix
if customizing the cache path. Composer-only hosts need no kernel change.

Keep the project-level `plugins/` directory private, writable and persistent across
releases. The web user needs write access to the Symfony cache and to
`public/bundles/` for assets, and permission to run the matching PHP CLI via
Symfony Process. Use the same environment, database and installed packages
for web and CLI. Restart long-running workers after installation.

### Building an archive

Keep the same composer.json and source as the Composer release. Add a
plugin.json alongside composer.json when building the ZIP.

~~~json
{
    "id": "hello",
    "version": "1.0.0",
    "bundle": "Acme\\Hello\\HelloBundle"
}
~~~

The bundle class lives in src/HelloBundle.php. Use one PSR-4 prefix in
composer.json and declare every runtime requirement, including the plugin API.

~~~json
{
    "name": "acme/hello",
    "type": "symfony-bundle",
    "require": {"php": ">=8.4", "cms89/plugin-api": "^4.0"},
    "autoload": {"psr-4": {"Acme\\Hello\\": "src/"}}
}
~~~

Each ZIP must register exactly one plugin. Use the same ID in pluginId() and
PluginDefinition and the same package name
in PluginDefinition and composer.json. Include the provider, service wiring,
routes, templates and public assets as for a Composer release. Register Doctrine
migrations in a dedicated namespace with one PHP file per migration directly
under migrations/. CMS89 rejects a ZIP before running migrations if Doctrine
registers a migration elsewhere in the archive, including src/Migrations/ or
a nested folder. CMS89 only runs pending migrations from this plugin and
checks that Doctrine recorded each version before publishing. For a database
that needs no changes, return normally from up(). Calling skipIf() leaves the
version unrecorded and stops publication.

Pack the files at the archive root or inside one enclosing folder. Omit
vendor/, dotfiles and links. Use ASCII letters, digits, hyphens, underscores
and dots in names. Put static assets in public/. Limits are 10 MB uploaded,
1,500 entries, 10 MB per file and 40 MB expanded, subject to server upload
limits. Dependencies must already be available. The installer checks declared
versions and conflicts without running Composer or package scripts.

### Updates and removal

Choose **Update from ZIP** next to a ZIP plugin. Keep the same plugin ID,
Composer package and bundle class. Increase the numeric major.minor.patch
version and include the previous migration files unchanged. Put schema changes
in new migrations. Keep changes compatible with the previous release because
requests can still use it during migration. The installer checks reverse
dependencies, boots the proposed release, applies new migrations and checks
activation readiness before switching the registry and public assets.

Remove blocks from documents, uninstall dependent plugins, disable the plugin
and select **Uninstall**. CMS89 boots the remaining set before unregistering the
code and removing public assets. It retains settings, credentials, tables, migration
history and a private record of the package identity and migration hashes in
plugins/. Reinstall the same or a newer version to restore the plugin disabled.
Keep the whole private directory including hidden files in backups. Restart
long-running workers after any release change. Composer packages remain under
deployment control.

Each publication gets its own Symfony cache, including removal of the final
ZIP plugin. Old private source directories stay in place for in-flight requests.
Run php bin/console cms89:plugins:cleanup to list retired revisions. Pause plugin
changes, drain requests and restart workers, then run the same command with
--drained to remove those sources. Purge inactive cache and build directories
separately, keeping the current generation for each environment.

### Recovery

Back up the database and plugins/ before any change. CMS89 boots the candidate
using a separate cache, checks the bundle and provider, and publishes
plugins/installed.json only on success. A failure leaves the previous registry
active. Static assets are staged before migration. If publication stops after
the public files are in place, a repacked ZIP can reuse them when the private
receipt matches the public marker and all asset paths and contents match.

Activation checks run after the schema is ready. If installation fails after
a migration commits, resolve the cause and upload a corrected ZIP. Keep the
same plugin ID, package and bundle.
CMS89 verifies each committed migration filename, class and file hash
against a private receipt in plugins/ and skips those versions. New migrations
are allowed. For older receipts containing only an archive digest, first retry
the original ZIP once to upgrade the receipt. Keep the installation records until
the retry succeeds. A partially executed non-transactional migration or
side effects from plugin PHP may still require restoring the database.
If a plugin later prevents startup, restore the previous registry (or move
installed.json aside to boot with Composer bundles only), restore matching
files and data, and restart workers. Never install a second copy through Composer.

## Upgrading from plugin API 3

Plugin API 4 replaces the comment form extension with protections that guard
every public form. Nothing else changes.

1. Require **cms89/plugin-api:^4.0** and pass `apiVersion: 4` to
   PluginDefinition.
2. If the plugin adds a check to the comment form, make it a
   [public form protection](#public-forms):

| Plugin API 3 | Plugin API 4 |
| --- | --- |
| `Cms89\Cms\Comments\Contracts\CommentFormExtension`, tagged `comments.form_extension` | `Cms89\Cms\Forms\Contracts\PublicFormProtection`, tagged automatically |
| `buildForm($builder)` adds fields to the comment form | `buildForm($group, $form)` adds them to the protection group of every public form |
| `validate($form)` adds an error to the form | `verify($group, $form)` returns the refusal, or null |
| Runs after the comment rate limits and duplicate check | Runs once the form's own fields are valid, before them |

3. If the plugin has a form anyone can send, set its `public_form` option to the
   form's purpose and render `form.protection` above the submit button. Remove a
   hand-made honeypot field: the CMS adds one to every public form.

## Upgrading from plugin API 2

Plugin API 3 ships the CMS as the **cms89/cms** Composer package, so the core
namespace and the shared templates move. Behaviour, events, service tags and
data are unchanged.

1. Require **cms89/plugin-api:^3.0** and pass `apiVersion: 3` to
   PluginDefinition.
2. Replace `version: '…'` in PluginDefinition with `package: 'vendor/name'`,
   your Composer package name. The plugin list shows the version Composer
   installed, so drop `"version"` from composer.json and tag releases instead.
3. Rename what the plugin uses:

| Plugin API 2 | Plugin API 3 |
| --- | --- |
| Core classes in `App\`, such as `App\Plugins\Contracts\PluginBundle` | the same names in `Cms89\Cms\`: `Cms89\Cms\Plugins\Contracts\PluginBundle` |
| Shared templates without a namespace: `'base.html.twig'`, `'admin/plugin_workspace.html.twig'`, `'_icons.html.twig'`, … | the same names under `@cms/`: `'@cms/admin/plugin_workspace.html.twig'` |
| Core assets such as `asset('plugin-admin.css')` | `asset('bundles/cms89cms/plugin-admin.css')` |
| Routes `app_login`, `app_logout`, `app_home` | `cms89_login`, `cms89_logout`, `cms89_home` |
| `App\Plugins\Contracts\AiUsageProvider`, `AiUsageDefinition` | `Cms89\Cms\Ai\Contracts\AiUsageProvider`, `AiUsageDefinition` |
| A provider, model or API key in the plugin's own settings or vault | read them from `Cms89\Cms\Ai\Contracts\AiSettings` (see [AI providers](#ai-providers)) |

## Upgrading from plugin API 1

Plugin API 2 moves comments out of Blog into their own Comments module. The
classes, methods and events are unchanged; only their namespaces and two
service tags are new. Comment data stays in the same tables.

1. Require **cms89/plugin-api:^2.0** and pass `apiVersion: 2` to
   PluginDefinition. A definition without it counts as API 1: the plugin is
   listed with the reason and cannot be enabled.
2. Rename what the plugin uses:

| Plugin API 1 | Plugin API 2 |
| --- | --- |
| `App\Blog\Contracts\` CommentFormExtension, CommentModeration, CommentReviewActions, CommentReviewAvailability, CommentReviewProvider, CommentReviewQueueProvider, CommentReviewSummary, CommentSnapshot | the same names in `App\Comments\Contracts\` |
| `App\Blog\Contracts\Event\` CommentSubmitted, CommentModerated, CommentReviewConfirmed | the same names in `App\Comments\Contracts\Event\` |
| Service tag `blog.comment_form_extension` | `comments.form_extension` |
| Service tag `app.comment_review_queue_provider` | `comments.review_queue_provider` |

## Deployment and package structure

Install/update with Composer and let Symfony Flex register the bundle. Apply
reviewed migrations and install assets before enabling:

~~~sh
composer install
php bin/console cms89:plugins:check
php bin/console doctrine:migrations:migrate --no-interaction
php bin/console assets:install public
php bin/console cache:clear
~~~

The bundled plugins are published as their own packages, such as
**cms89/contact-form**. In the CMS89 repository they come from the Composer path
repository that discovers packages/* directories.

Use type **symfony-bundle**, require **cms89/plugin-api:^4.0**, and use PSR-4
autoloading and a normal AbstractBundle. The CMS provides that Composer API
capability, so incompatible hosts are rejected before installation.
Import autowired/autoconfigured services in loadExtension. The bundle implements
Cms89\Cms\Plugins\Contracts\PluginBundle and returns its stable pluginId(). The host
imports its config/routes.php, which imports controllers with attribute routes.

Keep owned Doctrine mappings and migrations in the bundle; Contact form registers
XML mappings and its own migration namespace. Namespace routes, tables and assets.
Put public forms in blocks, with routes below the page that holds them (such as
/{pageSlug}/contact), rather than claiming page slugs of their own.

Bundled plugins use the same layers as the core modules, and Deptrac checks them
(`deptrac.yaml`, the Plugin* layers):

- **Domain** holds entities, value objects and repository interfaces, with no
  Doctrine or Symfony code beyond Validator constraints. Doctrine maps the
  entities from `config/doctrine/*.orm.xml`, under a mapping named after the
  bundle (`$this->getName()`) so hosts that keep Doctrine's `auto_mapping: true`
  do not map those files a second time.
- **Application** holds use cases, and the ports that Infrastructure implements
  (`AiReviewer`, `PhotoStorage`, Directory's `UnitOfWork`).
- **Infrastructure** implements them with Doctrine, the filesystem or a mailer,
  and registers the implementation with `#[AsAlias(TheInterface::class)]`. It
  turns Doctrine's lock and constraint errors into the plugin's own exceptions,
  such as `ListingConflict`, so controllers never catch Doctrine exceptions.
- **UI** holds controllers, form types and block renderers. It uses Application
  and Domain, never Infrastructure.
- The `*Plugin` class holds identifiers every layer shares: the plugin ID and
  the names of its editor blocks.

Any layer may use the core modules' Contracts and another plugin's Contracts.

The CMS runs on PHP only. Existing declarative editor controls need no Node
process or editor rebuild. PHP plugins are trusted application code; the theme
Twig sandbox does not sandbox their PHP.

## Definition and settings

Implement PluginProvider, tagged **cms89.plugin**. Its definition() returns a
PluginDefinition with a unique stable ID, name, Composer package, description
and `apiVersion: 4`. Use `requires` to list required plugin IDs and `stylesheets`
to list installed relative CSS paths. If you provide a `settingsRoute`, its URL
must work without parameters. The ZIP installer checks this link before migrations.

normalizeSettings() supplies defaults and validates the complete settings object.
Since plugin API 4.6, `PublicationOperations::withContentLock()` lets plugins
check a draft and store related data under the lock shared with content deletion.
Run external requests before taking this lock.

Since plugin API 4.5, `PluginDefinition::initialSettings` supplies optional
defaults when a plugin has no stored state. The first state change saves those
defaults unless an explicit configuration replaces them. Normalization still
receives the saved array, even if empty, on upgrades and reactivation.
Keep it deterministic and free of side effects: installed plugin validators remain
available while disabled. Use PluginManager instead of state-table access:

~~~php
$plugin = $plugins->get('contact-form');
$plugins->configure('contact-form', $plugin->version, $settings);
~~~

Use `$plugins->isEnabled($id)` before running a feature and before applying
delayed results. The `enabled` field in PluginView reports the saved activation
choice, which is retained when a dependency cycle blocks execution.

Changes use expected versions and reject stale edits with PluginConflict.
Enable/disable checks API compatibility and dependencies. Settings changes do not
publish page content.

## Messages shown to users

Throw Cms89\Cms\Shared\Error\UserFacingError when a message is written
for the editor, member or visitor, such as a validation or conflict explanation.
The CMS shows only those messages. Any other exception, including a plain
\DomainException from a library, is logged and replaced with a generic error, so its
text never reaches the page. UserFacingError extends \DomainException, so existing
catch blocks keep working.

## Editor blocks and availability

| Contract in Cms89\Cms\Content\Contracts | Service tag | Responsibility |
| --- | --- | --- |
| DynamicBlockType | app.document_block_type | Stored settings validation and instance limits |
| DynamicBlockRenderer | app.document_block_renderer | Server template and data |
| EditorBlockProvider | app.editor_block_provider | Labels, defaults and editor controls |

Mark the type and editor provider with PluginContribution::pluginId(). Central
rendering checks the owning type's plugin; the editor catalog omits disabled
providers. Type validation stays installed while disabled, preserving documents.

Editor definitions are data, not executable scripts. They declare a namespaced
name such as contact.form, label, description, glyph, keywords, defaults,
maxInstances and fields. Fields support select, number, checkbox, text and
textarea; text settings allow up to 500 characters. The editor handles insertion,
settings, undo and unavailable-block preservation. Generic blocks show a hint;
server Preview displays their actual content.

Central PluginContribution gating currently covers dynamic rendering and the
editor catalog. Other integrations, controllers, listeners and application
services must explicitly check availability:

~~~php
if (!$plugins->isEnabled('contact-form')) {
    throw new NotFoundHttpException();
}
~~~

Check public handlers and write use cases. Keep private settings/data management
available to authorized administrators while disabled. Use Symfony Security,
Form, Validator and CSRF for normal authorization and input validation.

## Administration review queues

Implement Cms89\Cms\Admin\Contracts\AttentionProvider and tag the service with
cms89.admin_attention. Return data-only AttentionItem values with a stable ID,
label, count and route. Optional navigationRoute and pluginId attach the count
to the corresponding sidebar link and plugin card:

~~~php
#[AutoconfigureTag('cms89.admin_attention')]
final readonly class InboxAttention implements AttentionProvider
{
    public function items(): array
    {
        return [new AttentionItem(
            'example.unread', 'Unread messages', 3, 'admin_example_inbox',
            ['status' => 'unread'], 'Read new messages.',
            'admin_example_settings', 'example',
        )];
    }
}
~~~

Use a real aggregate query for the count; never load message bodies or complete
documents just to count them. The host queries providers only for administrators,
once per HTTP request. The header, Overview, sidebar and Plugins screen reuse
that snapshot. Counts refresh on navigation. The header counts nonempty queues.

For comment moderation tools, contribute to the existing Comments inbox instead
of adding another AttentionProvider. Implement
Cms89\Cms\Comments\Contracts\CommentReviewQueueProvider, tag it with
comments.review_queue_provider, and yield the IDs of comments with unresolved
concerns. The host combines those IDs with pending comments, counts each comment
once, and excludes Spam, Trash and missing comments. Saved concerns can remain
available while the plugin is disabled. Use CommentReviewProvider summaries to
show the concern and a link to optional check details in the comment row.

Providers may expose saved actionable history while disabled; explain that state
in the description and stop new work normally. Return only unresolved tasks and
link directly to their filtered queue. A broken provider is isolated and shows
an unavailable-count notice rather than an incorrect all-clear message.

## Lifecycle events

See the [public event catalog](EVENTS.md) for supported events, immutable payloads,
transaction timing and version guarantees. Subscribe with Symfony attributes.
The [AI moderation plugin](https://github.com/getcms89/cms89/tree/main/packages/ai-moderation) is a working
example of durable event-driven background work and public Comments review contracts.

## Signed-in account data

Use Cms89\Cms\Identity\Contracts\CurrentIdentity for the current account ID, unique
username, name and private email. Each method returns null for a guest. Keep the
plugin independent of Identity's entities and security implementation.

Contact form preloads the account's username/email and disables those Symfony Form
fields for signed-in users. Submitted replacements are ignored on the server;
guests keep editable identity fields. Rendered forms must remain private to the
requesting user and must not enter a shared HTML cache.

For owner-managed features, store the scalar account ID. The
`Cms89\Cms\Identity\Contracts\ActiveAccounts` contract resolves an active, verified
account by email for staff assignment and looks up a current delivery address
by ID for private mail relay. Authorization stays with the plugin. Never expose
delivery addresses on public listings.

Register a **My account** section by implementing
`Cms89\Cms\Identity\Contracts\MemberNavigationProvider` and tagging the provider
`app.member_navigation`. Return a list of links with a localized `label`, a
`route` that needs no parameters and an optional `icon` from the CMS icon set.
Return an empty list when disabled or unavailable to the current member.
Enforce authorization again on the destination.

Extend `@cms/public_base.html.twig` and set `{% set account_section = 'events_mine' %}`
at the top level, replacing `events_mine` with the section route. Use the same
route on member edit screens to keep the section active. The layout renders
the shared navigation and loads account styles. Leave the variable unset
on public listings and workspace screens. The plugin owns the forms and data.

To have a member page speak the language chosen in **Site settings**, as the
CMS's sign-in and account pages do, mark its controller or action with
`#[Cms89\Cms\Site\Contracts\InSiteLanguage]`. While it runs, form labels and help
texts (through the form's `translation_domain`), validation messages and `|trans`
without a locale all use that language. Pages with a language of their own, such
as a Classifieds board, keep passing their language explicitly. The CMS's own
public pages (blog, pages, search and comments) run the same way. Write the dates
of public templates with `|site_date`, or `|site_date(time = true)` to add the
hour, so they read "December 9, 2026" or "9 décembre 2026" as the site's
language wants.

## Presentation and verification

Provide semantic markup and scoped default styles using theme tokens such as
--ink, --muted, --paper, --green and --theme-radius. Themes can override styling
without changing stored settings. Standalone screens should use the theme page
presentation, as Contact form does.

Bundle assets live in public/ and assets:install exposes them under
public/bundles/<bundle-name>/. Declare those relative CSS paths in stylesheets.
Public pages load enabled plugin styles; administrator screens retain plugin
styles while disabled so settings/inboxes stay usable. Asset URLs carry a hash
of the file's content, so browsers fetch changed files after an update.

When a plugin stores references to CMS media in its own records, implement
`Cms89\Cms\Backups\Contracts\RetainedMediaAssets` and tag it
`app.backup_retained_media`. Return the referenced asset IDs even while the
plugin is disabled. A content archive restore keeps the metadata of those
assets if the archive lacks it. This contract does not add plugin tables to
content archives.

Test actual routes and service contracts: activation/dependencies, version
conflicts, permissions, invalid input and disabled public writes. For content
plugins, publish a document, disable the plugin, edit/save that document, then
re-enable it and verify the block returns. Contact form and editor tests cover
this lifecycle, including persisted settings and submissions.

## Public forms

A form anyone can send sets the `public_form` option to its purpose: lowercase
letters, digits and underscores, 32 at most.

~~~php
public function configureOptions(OptionsResolver $resolver): void
{
    $resolver->setDefaults(['public_form' => 'contact']);
}
~~~

The CMS then adds an unmapped `protection` group after the form's fields.
Render it above the submit button; `form_rest()` and `form_widget(form)` render
it too:

~~~twig
{{ form_row(form.protection) }}
~~~

The form must be the one that is submitted, not a field of another form, and
cannot have a field of its own named `protection`. A disabled form, such as an
editor preview, gets an empty group.

The CMS marks comments (`comment`), account sign-up (`register`), and password
reset and verification email requests (`password_reset`, `verification_email`).
Contact form (`contact`) and Classifieds (`classifieds_contact`) mark theirs.
Sign-in is never a public form, so no protection can lock anyone out.

Every public form gets the CMS's honeypot: a field hidden from people, which
automated senders fill in. A filled-in field refuses the submission with a
message, and the form comes back with what was written and the field empty.

To guard every public form, implement
`Cms89\Cms\Forms\Contracts\PublicFormProtection`. It is tagged
`cms89.public_form_protection` automatically.

- `buildForm($group, $form)` adds the protection's fields to the group, or
  nothing while the plugin is disabled. `$form->purpose` names the form and
  `$form->language` is its language: translate labels yourself. That is the
  site's language, unless the form sets `public_form_language`, as Classifieds
  does with its board's own.
- `verify($group, $form)` runs once the form's own fields are valid. Return the
  refusal in `$form->language`, or null. The first refusal is shown above the
  form and skips the protections after it. It runs even when `buildForm` added
  nothing, so check `$group->has()` before reading a field. Errors of the
  fields you add, such as a constraint on a hidden token, are shown with the
  form's own.
- Protections run highest priority first; set it with
  `#[AsTaggedItem(priority: …)]`. The honeypot is 1000. Keep remote calls below
  local checks, and limit them yourself with a Symfony rate limiter: protections
  run before the forms' own limits, such as the comment rate limits and
  duplicate check, so they also see submissions those would refuse.

Key a per-visitor rate limiter, in a protection or a plugin's own controller, by
`Cms89\Cms\Forms\Contracts\ClientNetwork`, not by the client's IP address:

~~~php
$limit = $limiter->create(ClientNetwork::of($request))->consume();
~~~

It returns the IPv4 address Symfony resolves behind trusted proxies, or its
IPv6 /64, since one IPv6 host usually holds a whole /64 and could otherwise get
a fresh quota from each address in it. `ClientNetwork::ofAddress($ip)` does the
same for an address you already have. Requests without a usable address share
the `ClientNetwork::UNKNOWN` key.

The optional CAPTCHA package is the working example. It passes the form's
purpose as the Turnstile action, so a token solved on one form is refused by
every other, limits failed verifications per network, and keeps what visitors
wrote when verification fails.

A PluginProvider may also implement PluginActivationCheck. Its enableProblem
method returns a friendly setup reason or null. The manager surfaces that reason
and prevents enabling incomplete integrations or removing their required
configuration while active. Disabled plugins remain configurable and retain data.
Runtime integrations must handle external failures themselves; an active CAPTCHA
fails closed if its secret becomes unavailable, until repaired or disabled.

## Editorial draft reviews

Editor's DraftReviewProvider and Publishing's ReviewDrafts support draft reviews.
The [Editorial review package](https://github.com/getcms89/cms89/tree/main/packages/editorial-review) contributes an optional
review URL to the page and post editor. ReviewDrafts reads saved editorial text and
its version. Publishing and scheduling run independently of this integration.

Plugins can keep provider keys in an environment-specific encrypted vault through
Cms89\Cms\Plugins\Contracts\PluginSecrets. Use a stable plugin ID and an uppercase secret
name. Store only public configuration in PluginManager settings.

## AI providers

Administrators save one provider, model and set of API keys in **Extensions → AI
settings**. Plugins don't ask for their own: they inject
`Cms89\Cms\Ai\Contracts\AiSettings`.

```php
$configuration = $this->ai->configuration(); // no provider call, no key
if (!$configuration->ready()) {
    // AI is off, or no provider, model or key is saved: say so and stop.
}
$key = $this->ai->key($configuration); // throws AiSettingsChanged if the settings changed since
$reply = $client->ask($configuration->provider, $configuration->model, $key, $text);
```

- `AiConfiguration` carries `enabled`, `provider` (a key of
  `AiConfiguration::PROVIDERS`), `model` and `keySaved`. `ready()` combines them.
- Store `revision()` with results you keep, and compare it later: it changes when an
  administrator turns AI off, picks another provider or model, or replaces a key.
  Before applying a slow provider answer, read `configuration()` again and drop the
  answer if the provider or model changed.
- Read the key only right before the call, never store it, and keep it out of logs
  and error messages.

To appear in the list on the AI settings page, implement
`Cms89\Cms\Ai\Contracts\AiUsageProvider` and tag the service `app.plugin_ai_usage`.
`AiUsageDefinition` names the plugin, says what it uses AI for, and can link to the
plugin's settings route.

## Public scripts and consent (API 4.4)

A registered plugin provider can implement PublicScriptProvider and yield
PublicScript objects from its normalized settings. Provide a locally installed
bundle JavaScript asset and string options, or trusted JavaScript source.
Read asset options as JSON from document.currentScript.dataset.options.
Positions are head, body start (body), or footer. A path restricts the script
to the exact request path relative to the application, excluding the query.

Core loads scripts for anonymous public pages, posts and blog archives.
Staff, member, login and preview pages do not load these scripts. Essential
scripts run immediately. Analytics, functional and marketing categories
follow the active Consent Manager policy. The CMS omits optional scripts if
the manager is missing or disabled, or their category is blocked. CMS89 scopes saved category permissions to the
application base path and a digest of optional script definitions. Editing those
definitions prompts again. A delayed optional asset should check
`window.cms89Privacy?.allows(document.currentScript.dataset.category)` before
starting and listen for `cms89:withdraw` on the document to stop collection.
The non-modal banner offers a direct choice for a single optional category.
With several categories, visitors can allow or decline the optional tools, or choose
**Customize** to save individual permissions. Closing the banner does not
change consent. The **Privacy settings** control in the footer reopens it.
Essential scripts and Basic page counts run independently of optional permissions.
If a browser cannot save a choice, the banner displays a warning and allows a retry.
New grants apply across open tabs without reloading. When a tab detects a conflicting save
from another tab, it keeps only the permissions both choices allow.
Revoking a permission reloads only pages that started scripts in that
category. This does not erase provider data or previously set cookies.
Purge any external HTML cache when changing scripts or permissions.

API 4.4 separates the consent provider from script providers. Only one consent
provider can be enabled at a time. If conflicting states are restored from a
backup, optional tools stay blocked until an administrator disables the extra
provider. A ConsentProvider supplies the allowed categories, its Twig fragments
and an `automatic` flag for the current request. Set this flag when tools can
start without an explicit decision. Analytics marks the collection URL on these
pages so a later switch to opt-in stops both views and engagement from old tabs
until the page is refreshed. PublicScript accepts an
optional ScriptDisclosure for translated descriptions and a short summary. Use
the existing `marketing` category for advertising scripts. A provider requesting a
browser identifier supplies a positive maximum lifetime in days. After explicit
permission, read it with `window.cms89Privacy.visitor(category)`. The shortest
applicable lifetime wins. Keep changes to what a script collects in its options
so the permission digest changes. Presentation text alone does not reset consent.
