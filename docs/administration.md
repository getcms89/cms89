# Site administration

To install or update the whole CMS on a standalone site, follow the [standalone guide](../packages/cms/docs/standalone.md). The plugin and theme upload screens each accept only their own package type.

## Analytics

Enable [Analytics](../packages/analytics) in **Extensions → Plugins**. Administrators
can open **Extensions → Plugins → Analytics**, use the seven-day summary on **Overview**, or
select **Views** beside a page or post. The report compares the selected dates
with the preceding period. Select a title to see its reading activity, traffic
sources, update history and the pages visitors viewed next.

Review the [privacy checklist and sample notices](../packages/analytics/PRIVACY.md)
before enabling independent page counts. **Hybrid** is the default on first
activation. It counts visible pages and posts, including reloads, even if visitors
decline optional reports. Only an explicit opt-in adds reading activity, traffic
sources and sessions. Unique visitors estimate consenting browsers using a
random ID for up to 90 days. Earlier page views cannot be linked retroactively.

Upgrades preserve the current mode. Use **Collection settings** to switch modes.
For totals alone choose **Basic**. To wait for permission for every view, choose
**Basic · follow Consent Manager** and set the Analytics policy to opt-in.
Link your privacy policy to `#cms89-page-counts` on a public page so visitors
can stop or resume CMS89 Analytics independently of optional integrations.

Schedule `bin/console cms89:analytics:prune` daily to remove old visitor records
and apply the chosen retention window for totals. Disabling Analytics stops new
collection and keeps retained totals. Purge any external HTML cache after changes.
AI suggestions require a configured provider and permission on each request.

## Accounts and sessions

The administrator command prompts for a hidden password and confirmation. Password
whitespace is preserved; terminals that cannot hide input are rejected. Sign-in
is limited to five failed attempts per username/IP per minute, with an additional
IP-wide limit.
Visit `/login`, then `/admin/pages`. Create page opens the block editor.
Page editing requires JavaScript. Existing plain-text pages open in the block editor.

SQLite is the development default. Database files, sessions, and local backups
live under `var/` and are ignored by Git. No default account is seeded.

PostgreSQL and MySQL 8 also work. Set `DATABASE_URL`, including `serverVersion`,
in `.env.local` before the first `doctrine:migrations:migrate`. Fresh installations run one baseline
per package that owns tables on all three engines. CI covers SQLite, PostgreSQL 17
and MySQL 8.4. Moving a site between database engines is not automated.

Sign-ins use a CMS89-specific browser-session cookie and native file storage in
`var/sessions/<environment>/`, outside the disposable cache and the shared system
session directory. Idle session data is retained for eight hours, with PHP's
native cleanup enabled for this directory. Cookie security remains HTTPS-aware,
HttpOnly and SameSite=Lax; ordinary cache rebuilds do not affect session files.

The optional, unchecked "Remember me" checkbox adds a separate signed cookie for
30 days, restoring sign-in after a browser restart or session expiry. It is
HTTPS-aware, HttpOnly and SameSite=Lax. Signing out clears it in that browser.
Account changes (including passwords, permissions and profile updates) invalidate
previous remember-me cookies using the existing account version, without a new
token table. Leaving the checkbox unchecked keeps sign-in session-only.

Use a unique production APP_SECRET and production database URL through environment
variables or Symfony secrets. The committed secret is a local development default.

## Plugins

Open **Extensions → Plugins** to see which installed plugins are enabled.
Search by name, description or plugin identifier, or choose **Enabled** or
**Disabled**. The counts follow your search. **Settings** opens the plugin's
configuration even while it is disabled. If a plugin needs credentials or
another plugin, its row explains what to set up before enabling it.
When you open built-in settings from Plugins, the Plugins breadcrumb returns you
to the same search and status filter. You can save settings, visit the Contact
form inbox, and return to the plugin you were setting up.

The standalone installation already includes all [official plugins](https://github.com/getcms89/cms#plugins).
To add a new plugin, sign in as an administrator and choose **Install from ZIP**.
Select a [CMS89 plugin archive](../packages/cms/src/Plugins/README.md#zip-installation),
confirm that you trust its source and click **Install plugin**. Confirm installs,
updates and removals in the same browser within ten minutes. PHP runs during
installation and can access the application and database. Review the installed
version and any requirements before selecting **Enable**.

For a plugin marked **ZIP**, choose **Update from ZIP** on its row. Back up
the site first, then select a newer release of the same plugin and confirm its
source. The update keeps the settings and the enabled or disabled status. If
an update stops after a database migration, retry with a corrected release
of the same plugin that preserves all applied migration files. If CMS89 reports
a circular dependency, the plugin author must break the displayed cycle.

To uninstall, remove any blocks from pages and posts first so those documents
remain editable. Disable the plugin, select **Uninstall**, and confirm. Remove
dependent plugins first, even if they are disabled. CMS89 unregisters the plugin
and removes its public files. The operator can [clean up old private files](../packages/cms/src/Plugins/README.md#updates-and-removal)
after existing requests finish. Settings, credentials and database records stay on the server.
Install the same or a newer release from ZIP to restore a disabled plugin with
its previous settings. Manage Composer plugins through Composer.

If the option is hidden, check CMS89_PLUGIN_UPLOADS on the server and sign in
again with your password. Composer installation and plugin activation remain
available when ZIP management is off.

Enable **Contact form**, then create a page, such as Contact, and type **/contact**
in the editor to insert its block. Write the heading and introduction in the page
itself; the plugin settings hold the button label and confirmation message. Visitors
return to the page after sending. Messages
are saved in an administrator-only inbox without requiring SMTP. Signed-in users'
username and email are prefilled from their account and cannot be changed in the form
or replaced through a forged submission. Guests enter their own details.

**Directory** supplies searchable categories, an optional map and editable directory records. Administrators assign entries to verified accounts, and assignees can edit their own entries from their member account.

**Classifieds** supplies listings, moderation and private replies. Verified members submit and manage their own listings. The public listing lifetime starts at its first approval. Configure the mail transport for replies and account verification.

Disabling preserves settings, submissions and existing document blocks. Public
forms stop accepting messages, while administrators retain the settings and
inbox. Re-enabling restores the feature. Packages remain installed; there is no
uninstall or data-deletion UI.

See [Plugin API and workflow](../packages/cms/src/Plugins/README.md) for deployment, developer
contracts, theme styling and lifecycle rules.

## Public events and AI comment moderation

Public lifecycle events cover page/post publication, unpublication and deletion,
media creation and collection moves, account creation/update/verification, and
comment submission/moderation. Events contain immutable IDs and public metadata;
they run after a successful flush inside the owning transaction. Use them to
enqueue background work, then perform external calls after commit. See the
[event catalog and listener examples](../packages/cms/src/Plugins/EVENTS.md).

**Comments → Comment settings** chooses administrator approval (the default) or
immediate publication. This setting works independently of plugins.

Choose the provider and model, and save the API key, in **Extensions → AI settings**
(see [AI settings](#ai-settings)). Enable AI comment moderation in **Plugins**, then
select its rules and processing mode. Checks send the comment text and moderation
rules to that provider. Account emails and private account fields stay in CMS89.

The default action only flags concerns. **Hold flagged comments** can return a
published comment to Pending. With background processing, immediate publication
can expose a comment before its check finishes. Pending comments are never
automatically approved. Provider failures remain visible as failed checks and
can be retried by an administrator.

**Run checks** offers two modes:

- **During the request (no worker)** is the default and works on hosting without
  workers or scheduled tasks. It saves the comment first, then checks it before
  returning the HTTP response. Submission and manual retries wait up to 45 seconds
  for Mistral Large (`mistral-large-latest` or `mistral-large-4`) and up to 25
  seconds for other models. Failures keep the saved comment and assessment; retry
  manually from AI reviews. An interrupted request may leave a queued or checking
  assessment that can be retried there too.
- **In the background (worker)** returns submission promptly; a PHP worker
  processes the database queue and retries failed provider calls twice. Sites
  that saved their settings before this choice existed keep it.

Changing modes affects fresh checks. Retry an existing assessment to use the new
mode; queued background messages remain safe and cannot apply outdated results.

Review states and reasons appear beside comments, with a dedicated **AI reviews**
queue for flagged, failed and other assessments. Dismissing a flag does not
publish a held comment. Newer human decisions, dismissals, settings changes and
plugin disable operations prevent stale jobs from applying automatic actions.
Disabling preserves settings, keys, comments and assessment history.

For background processing, run the PHP worker alongside the web application:

~~~sh
symfony console messenger:consume ai_moderation --time-limit=3600 --memory-limit=128M
~~~

For production, supervise this command and restart workers after deployment.
A scheduled short worker is also supported using --time-limit=60. If checks stay queued
or in progress for more than 15 minutes, the admin overview shows **Stalled comment
checks** with a link to the queued reviews. The Doctrine
queue shares the comment transaction, so a failed submission cannot leave an AI
job for a comment that was rolled back. Queue tables are created through the
application migration, never on the first public request. Request processing runs
after the transaction commits and the session is saved; it performs no provider
calls inside transactional event listeners and needs no queue worker.

## AI settings

**Extensions → AI settings** holds the one provider, model and set of API keys that
every AI feature uses: comment moderation, classifieds and events advice, and
editorial review. Plugins keep only their own workflow settings, such as moderation
rules, and each still has to be enabled in **Plugins**. Only administrators can open
the page.

1. Under **API keys**, choose a provider and save its key. Keys can be saved for
   several providers; only the chosen one is used.
2. Under **Provider and model**, choose the provider and one of the models its key
   can use. **Refresh models** asks the provider for that list; CMS89 keeps it for up
   to five minutes. Save with **Save AI settings**.
3. **Test connection** sends a short sample to the saved provider and model.

Turning off **Use AI features** stops every AI feature at once, keeps the keys and
the choice, and makes checks already in progress discard their results. Changing
the provider or model has the same effect on checks in progress. The page lists
each plugin that uses AI with its status: ready, waiting for a provider, AI off,
API key needed, or plugin disabled.

API keys use Symfony's encrypted SodiumVault in `var/ai-keys/<environment>`,
outside public assets and the database, with 0700/0600 permissions. They are never
shown again, never stored in plugin settings and not part of CMS89 backups: back up
`var/ai-keys` separately and keep its permissions. Key changes and outbound provider
calls are excluded from profiler traces. No real API key is included in the
repository.

## Editorial review

Enable **Editorial review** in **Extensions → Plugins** to show **Review
draft** in the page and post editors. Editors request each review explicitly.
The provider receives the saved title, document text and the post excerpt when
present. Reviews can take up to 60 seconds with Mistral Large
(`mistral-large-latest` or `mistral-large-4`) and up to 25 seconds with other
models. Feedback stays in the editor workspace.

## Directory owners and events

Enter an owner's email on a directory entry to link an active, verified account.
Use **Invite an owner** when the address needs an invitation. The owner has
seven days to claim the entry after verifying that address. An administrator
can revoke a pending invitation from that entry.

Owners edit their business through **My account → My directory entries**. They
can format its description, update practical information and photos, and
preview it. If the business is published, the owner can propose an event from
the calendar. A moderator reviews submissions and later edits before they
appear publicly. Administrators select event images from the shared media
library. Owners can upload a cover from their submission form.

## Homepage and navigation

After publishing a page, administrators can choose **Add to site menu** in its
editor. **Homepage & menu** opens with the page selected. Choose **Add destination**,
adjust its label or position, and save navigation to show the new link to
visitors. If the page is already in the menu, the shortcut points to its
existing item. **Back to page editor** returns to the same editing context.

Open **Homepage & menu** in the admin sidebar to choose a published homepage and
edit the primary menu. Until a homepage is chosen, the site address shows the
published Blog page once it has a published post, or a short welcome with the
site name before that. Administrators see a reminder there and can start from
**Choose homepage** on Overview. The editor also offers **Use as
homepage** on a published page when the site needs one. The link preselects
the page in Homepage & menu. **Save navigation** applies it to the public site.
Visitors see the published version at the site address.

Menu structure is independent of page hierarchy. Add page references, custom
HTTP(S)/local/section links, and headings that open submenus. Change labels,
drag to reorder or use the arrows, and select a parent for up to three levels.
Choose **Show only in breadcrumbs** to keep a page in the navigation hierarchy
without adding a link to the primary menu.
The menu is limited to 100 items. **Save navigation** applies the homepage and
menu together, using an expected version to prevent concurrent overwrites.
Unsaved edits stay in the screen on errors and can be downloaded after a conflict.

Page references use stable IDs. Draft title/slug edits do not affect live links;
publishing updates the resolved URL. The selected homepage links to the site
root. Its existing slug temporarily redirects there with no-store, so changing
the homepage never leaves a permanent browser redirect behind. Unpublished or
deleted destinations and their submenu branches are hidden; empty headings are
hidden too. Keeping a page in the library does not add it to the menu.

The Site module owns versioned settings, menu validation and target-provider
contracts, with no cross-module ORM relations. Content supplies a tagged
NavigationTargetProvider. The Blog provider supplies its archive and post destinations to the same picker
without changing the menu schema. Only
published pages can be selected as the homepage in this version.

Public navigation is server-rendered. Native disclosure controls support keyboard
and touch submenus even when JavaScript is disabled. A small standalone enhancement
loads only when a public menu has submenus, adding outside-click/Escape dismissal,
focus handling and sibling-panel closing. It loads no editor framework. A parent
page remains accessible through its submenu's Overview link. Deeper levels expand
inside the same panel. The builder's Svelte code stays in the admin bundle.

## User management

Administrators can open **Users** in the sidebar to add accounts and edit an
username, name, email address, role, password, or active status. New accounts default to User (a regular visitor).
Passwords must match, contain at least 12 characters, and fit within 72 bytes.
Leave both password fields blank on edit to keep the existing password.

- **User:** sign in to the public site; no admin or private media access.
- **Editor:** manage and publish pages and posts, upload and organize shared media.
- **Administrator:** editor permissions plus homepage/navigation and users.

Deactivating an account stops sign-ins and revokes its sessions, while retaining
its pages and media. Changing an account's email, role, password, or status also
invalidates its existing sessions on their next request. Updating your own
account asks you to sign in again. Self-deactivation and removing your own
Administrator role are blocked. Versioned account edits reject stale submissions;
a Symfony Lock serializes permission updates and refreshes the acting administrator
to prevent overlapping admins from removing each other's final access.

Administrators can create accounts with an initial password, and optionally open
verified registration in **Site settings**. Password reset is available;
invitation emails and finer permissions remain future features. The default lock store is local to this single-host app;
configure a shared Symfony Lock store before deploying multiple application hosts.

## Comments and moderation

Signed-in Users, Editors, and Administrators can comment on published posts.
Comments use plain text (1–5,000 characters) and the account's unique public
username. The prefilled identity field cannot be edited, and forged names or
author IDs cannot override the signed-in account. Existing comments display the
account's current username, including after a rename; comment text and moderation
history are preserved. Account emails are never used as public names. Anonymous readers are offered
a sign-in link that returns them to the post’s comment section.

New comments start **Pending** by default, including staff comments.
Administrators can choose immediate publication in **Comments → Comment settings**.
Confirmation text reflects the selected policy. On a published post, authors see
their own Pending comments with an **Awaiting approval** label; other readers
cannot see them. This private list includes the 20 most recent pending comments
on that post, with a link to **My comments** for older entries. Spam and Trash
remain absent from the post, including for their author. Account-specific
discussion responses are private, no-store and vary by Cookie.

Only approved comments contribute to the public count and its 20-comment
pagination. Submissions use Symfony Form/CSRF and built-in comment protection.
Administrators configure it in **Comments → Comment settings**. Defaults are a
10-second gap after a saved comment, 5 attempts per minute and 30 per hour per
account, 60 per minute and 300 per hour per shared network (an IPv4 address or
an IPv6 /64), and a 10-minute window
for identical text from the same account on the same post. Repeated attempts
count toward quotas. A submission refused by the hidden anti-spam field or by
CAPTCHA is turned away before them, so it neither counts nor starts the
saved-comment gap. Rejected submissions preserve text and return HTTP429 with
the actual retry delay. Core limits run before persistence and AI moderation,
including when plugins are disabled.

Install the included **CAPTCHA** plugin through Composer (already installed in
this checkout), then open **Plugins → CAPTCHA → Settings**. Save a Cloudflare
Turnstile site key, allowed hostnames and secret. The secret is encrypted in a
Symfony vault under var/plugin-secrets, never stored in plugin settings or sent
to the browser. **Test saved configuration** verifies the saved widget without
sending any form. Enable the plugin from Plugins after setup;
incomplete settings cannot be enabled. Disabling keeps settings and secrets.
While enabled, it checks every public form: comments, account sign-up,
password reset and verification email requests, contact forms and classified
replies. Sign-in is never checked, so nobody is locked out. Missing or expired
verification and provider outages reject the submission and keep its text for
retry. A network whose verification fails 30 times in 10 minutes waits before
trying again; checks that pass don't count. Browser challenges contact Cloudflare; server verification sends only
the token and secret, not form or account data.
Use [Cloudflare's setup guide](https://developers.cloudflare.com/turnstile/get-started/)
for keys and hostnames. Public widget scripts load only on protected forms;
the admin test page loads one only when explicitly opened.

Administrators open **Comments → Needs review** for one paginated inbox.
A comment appears once whether it is pending, AI-flagged, or has a failed check.
Published comments with unresolved concerns appear here too; Spam and Trash do
not. All comments and publication-status filters remain available. Approve, return to Pending, mark as Spam,
move to Trash, or restore to Pending. Changes require CSRF and the expected
comment version; stale moderation returns a conflict instead of overwriting
another review. Editors and regular Users cannot moderate. Reviewers can open
the author account and published post from the queue.

Unpublishing or deleting a post removes its comments from public view. Comments
remain in the moderation queue for review, including comments on deleted posts.
No email notification, nested replies, or permanent comment deletion is added.
The blog_posts and blog_comments tables reference IDs rather than cross-module
ORM associations.

Design references: [Ghost’s custom content plus post list](https://ghost.org/tutorials/custom-homepage/)
and [WordPress’s comment moderation model](https://wordpress.org/documentation/article/comments-in-wordpress/).

## Members and account emails

Accounts have a unique public **Username**, separate from their name and private
email. Choose it during registration or admin account creation, and edit it in
**My account** or **Users**. Usernames are case-insensitive, saved in lowercase,
and accept 3–40 letters, numbers, underscores or hyphens, starting with a letter
or number. They identify comments; contact forms use the account's username and email.
Signing in still uses an email address.

Choose a preferred username in **My account**. Changing it invalidates current
sessions and remembered logins. Sign in again afterward.

Administrators can open public registration in **Site settings → Visitor accounts**.
It starts closed. Public signups always receive the User role and must verify their email
before signing in or commenting.
In the public header, open **My account** (the person icon on phones) to
access your account sections or **Sign out**. Editors and administrators also
have a **Workspace** shortcut. **Profile** lets you
edit your username and display name. **My comments** shows your private history
and moderation status. Enabled plugins add sections for your classified ads,
directory entries and events when available.

Under **Security**, enter your current password to change your password or
request an email change. Keep the same browser session and enter the codes
from both inboxes within 15 minutes. A new request replaces the previous codes
and gives you three fresh confirmation attempts. Requests for new codes remain
limited to three per account in 15 minutes.
Your current address remains active until you confirm both codes. If you have
lost access to the old inbox, contact the site administrator.

Verification links expire after 24 hours; reset links after one hour. Tokens are
random, stored as hashes, single-use and invalidated when account details change.
Password reset and resend requests use generic responses and rate limits.
Password changes require the current password. Saving profile changes signs out existing sessions.
Public names are separate from private email addresses.

Before opening registration, choose **Site settings → Configure email**.
Enter the SMTP hostname, port (465 for TLS or 587 for required STARTTLS),
username, password and sender address. Type the password as supplied by the
provider. The sender name is optional.

**Send test email** sends to your signed-in administrator address using the
form values without saving. Check your inbox, re-enter any new password and
choose **Save SMTP settings**. A blank password keeps the existing one only
for the same server, port and username.

The override applies to CMS89 account emails, directory invitations and
classifieds replies. Update the Directory and Classifieds plugins alongside
the CMS if installed separately. PHP Sodium encrypts SMTP settings under
`var/plugin-secrets/<environment>/cms89-mail/`. Keep this directory and its
private key outside the web root and include it in private server backups.
Content archives exclude these settings.

**Remove SMTP settings** deletes the override. Symfony Mailer then uses the
server configuration. The default `MAILER_DSN=null://null` disables email.
To configure the environment instead, set these values in the private
`.env.local` file.

    MAILER_DSN=smtp://your-provider
    MAILER_FROM="Your site <accounts@your-domain.example>"
    DEFAULT_URI=https://your-domain.example

Use your provider's authenticated DSN and URL-encode its credentials. Do not put
real credentials in the committed .env. Account email links use DEFAULT_URI,
never an untrusted request Host header. Configure your deployment's environment
values for production. The account settings screen indicates disabled delivery.

See the [OVHcloud MX Plan example for shared hosting](../packages/cms/docs/standalone.md#ovhcloud-mx-plan-on-shared-hosting).

## Themes and Appearance

**Appearance** shows the live theme first. Select **Preview** on another theme
to see it with your published content. The preview banner links directly to
**Customize** for that theme. Choose a published page or post in the customizer,
then use **View this page live** to open that same content on the public site.
**Save design** saves a private version.
Choose **Activate theme** to switch the public site to a different theme, or
**Apply saved design** to publish changes to the current theme.
Switching themes preserves content, navigation and preferences.

**Upload or update a theme** installs a CMS89 theme ZIP for preview. Uploading
the ZIP of a theme that is already installed updates it in place: your design
choices, theme areas and sidebars are kept, and if it is the live theme the
website uses the new files at once. This also works for the themes included
with CMS89 when the upload has a newer version number; **Use included version**
on its card goes back to the copy that came with CMS89, and a later CMS89
release that includes a newer copy takes over by itself. No Git push or
redeploy is needed. After Hours, Evergreen and Mosaic are included with CMS89.

**Remove** on a theme card takes away a theme you don't want, after you confirm
its name. An uploaded theme is deleted with its saved design. An included theme
is only hidden, because it comes with CMS89: it moves to **Removed themes** at the
bottom of Appearance, where **Add back** returns it with its saved design. The
live theme can't be removed; activate another one first.

Public layouts/styles are separate from workspace, login and account screens.
Themes provide body slots and static assets; the core retains metadata, queries,
publication rules, forms and permissions. After Hours demonstrates a photographic
cover with an editable section/column layout and a compact writing index, using
bundled local fonts. Its optional footer note is its only shared area. No Node runtime is required. Uploads
use the CMS89 API1 format, a dedicated strict Twig Sandbox and validated immutable
packages outside the web root.

See themes/README.md for the authoring API, cms89:theme:validate/cms89:theme:pack commands,
trust boundary, file limits, preview behavior, backups and replacement workflow.

### Tags while writing

Post settings now provide a Tags input: type to search existing tags, choose a
suggestion, or select Create tag to add and select one immediately. Enter accepts
the highlighted suggestion; arrow keys and Escape navigate/dismiss the list.
Selected tags appear as removable chips. Removing a chip changes the draft's
assignment; it does not delete the tag from the shared library.

New tags are reusable site-wide. Names are normalized and reused case-insensitively,
with safe generated slugs and serialized creation to avoid duplicate names.
The normal draft/live boundary still controls when a post's tag assignments
become public. Categories and tags together remain limited to 50 per post.

### Theme-owned layouts and customization

Themes declare their user-facing controls in theme.json. Appearance renders only
those controls, with author-defined choices and validation. Evergreen starts with a quiet reading layout and offers optional sidebar
variants with post details and navigation. Custom settings can be color, select,
boolean or bounded text. Fixed values are enforced on the server.

The retired global tag-position choice no longer rearranges templates. Existing
preferences remain stored; unsupported values are ignored safely. Labels and
spacing for categories/tags remain, while the theme owns their organization.
Use **Save design** to refresh the preview. See themes/README.md for
the manifest schema, region contract and authoring examples.

## Theme areas

Themes provide regions for shared site structure. Open Appearance → Sidebars to
manage the sidebar's default blocks, reusable arrangements and content-kind rules.
Pages, posts and archives follow those rules automatically. Other regions, such
as footer columns or a closing note, remain under Theme areas.

Themes choose area names, available block types, limits, placement and supported
contexts. Authors can reuse an area across templates or provide distinct footer
regions. Area aliases preserve saved content when a region is renamed.

Each theme retains its own draft and published arrangements. Custom content uses
the shared rich editor and saved patterns. Preview first, then publish sidebar
changes directly from the workspace; unrelated design and footer drafts remain
private. Use **Apply saved design** for broader changes to the live theme.

The blocks a theme puts in place, and the text a new block starts with, are in
the site's public language. When you switch the language in **Site settings**,
ready-made text still worded as it came, whether the theme placed the block or
you added it, moves to the new language, in drafts, variations and live sidebars
alike; text you wrote yourself stays as you wrote it, even if it happens to be in
the other language.

PHP modules register types through SidebarBlockType and SidebarBlockRenderer,
without coupling theme packages to module internals. A type's `defaults()`
should return its ready-made text in the site's language; `SiteIdentityProvider::language()`
gives it cheaply. A type that also implements `SidebarLanguageDefaults` gives that
text in any language through `defaultsIn()`, so its blocks follow a later switch.
See themes/README.md
and themes/theme.schema.json for the manifest and extension contracts.

## Explore different designs

Open Appearance to compare the three included themes. After Hours is a dark
journal with a photographic introduction; Evergreen is a quiet personal journal
with an optional sidebar; Mosaic is a magazine with a discovery rail and three
footer columns. They look different, but they show posts and pages the same way:
a back link, the category and date, the title, the excerpt, the featured image,
the text, its categories and tags, and comments. Each has a search link in its
header. Write a few posts and pages, then preview each theme to choose.

Choose Customize, switch the preview between pages and posts, and inspect Theme
areas to edit each region's blocks. Each theme exposes its own useful layout
controls. Previewing leaves the live theme unchanged until you apply a design.
See themes/README.md for the overview and each theme's README.md for a walkthrough.

## Polished theme controls and previews

Every included theme styles rich documents, featured images and captions,
navigation, forms, search, comments, pagination and custom area content. Their own controls expose palette, reading typeface/width, corners
and post-topic visibility where appropriate. Existing theme settings and block
arrangements remain compatible.

Appearance previews now let you compare desktop, tablet and mobile widths.
A desktop preview keeps its desktop layout even when the admin panel is narrow.
Use **Open full-size preview** to inspect the selected page in a new tab.

## Shared sidebars, automatic defaults and page exceptions

Open **Appearance → Sidebars** on the active theme. Choose which sidebar appears
on Pages, Blog posts, Blog archives, and the Homepage where supported by the
theme. A theme can offer multiple regions; each region has its own picker for
the normal theme layout, no sidebar, default blocks, or a reusable named sidebar.
The Homepage inherits its actual page/blog kind independently for each region.

Create a reusable sidebar, arrange its allowed blocks, select where it appears,
and **Publish sidebar changes** without leaving the editor. Existing published
pages following that rule update immediately; their private content drafts are
not published. You do not need to activate the theme again or visit each page.
The default-block editor is focused on the sidebar rather than unrelated regions.

Preview an arrangement even before it is assigned. Saved-theme previews are
administrator-only and keep the selected arrangement while navigating public
pages; they never change the live site. Inactive themes must be activated
explicitly in Design before sidebar publication is available.

The page editor shows the inherited sidebar first. **Override for this page** is
an optional advanced choice for an exceptional page; reset it to follow site
defaults again. Existing explicit choices keep working. Their changes use normal
page publication, while shared sidebar updates have their own publication step.

Themes decide the supported contexts, region, allowed blocks and choices.
Evergreen and Mosaic support shared sidebar defaults.
After Hours deliberately keeps a sidebar-free layout. Missing arrangements or a changed
theme fall back to the current site default, with a warning in the page editor.

Publishing sidebars preserves unrelated color, typography, layout-setting and
footer drafts. Theme activation still applies the entire saved design. Removing
a shared sidebar resets its draft content-kind rules to the theme layout; the old
live arrangement remains until sidebar changes are published.

Mosaic 1.4 demonstrates a navigation/topics sidebar on the left and discovery
sidebar on the right. On wide screens they surround the article; smaller screens
move the supporting regions below the content. Hiding either region removes its
column, and hiding both leaves the main content without sidebar columns. Footer
regions retain their own configuration.

Multi-region themes use the same Sidebars workspace and one Publish action.
Creation asks which region the arrangement belongs to only when there is a choice.
The page editor can override or reset each region independently. Existing
single-sidebar themes, flat page choices and saved arrangements continue to work;
the authoring API and compatibility rules are in themes/README.md.

## Site identity, search, redirects and galleries

Open **Site settings** to set the public name, optional tagline, logo, site icon,
default sharing image, contact email and up to eight labeled social links.
Images come from the shared library. Save applies the identity across themes
without changing navigation or theme settings; switching themes retains it.
A page/post sharing image, or a post's featured image, takes precedence over the
site fallback. Selected site images become public until their last live use is
removed. The admin product name remains CMS89.

The same screen sets the **Public website language**, English or French. Every
page visitors see follows it: navigation, blog pages, post lists, search, the
comment section and its form, account pages and emails, dates and the included
themes' own words. The workspace stays in English. The wording lives in
translation files under packages/cms/translations (and translations/ in each
theme), so changing the language changes the whole public site at once.

**Search the site** is available as a navigation destination and a theme-area
block. It searches published page/post snapshots together; filters narrow results
by type. Matching titles rank before body matches, followed by publication date
and stable identifiers. Queries are literal, support Unicode case matching on
SQLite, and return short excerpts around the match. The result page has useful
empty states, ordinary GET filters/pagination, and noindex metadata. Existing
blog-only search URLs and saved blog.search blocks remain supported. Modules can
contribute providers through Search Contracts; see packages/cms/src/Search/README.md.

Changing a draft URL leaves its live address alone. Publishing remembers former
addresses, which redirect directly to the current published page/post without
chains. Unpublished/deleted targets return 404. Old aliases track the current
homepage when appropriate. A reused URL belongs to its new content, and reverting
to an old slug does not create a loop. Redirects preserve query parameters and
use 301 with no-store so future URL reuse remains possible. URL ownership is
updated in the same transaction as publication, including optimistic conflicts.

On desktop, **Compact navigation** switches the sidebar to icons. Your browser
remembers the choice. In **Posts**, filter the editable versions by category,
tag or series when those choices exist. The menu beside a post or page groups
actions such as unpublishing or deleting the item.

Open **Media** to browse the files shared across the site. **Add media** accepts
images and PDFs. **Add video link** accepts YouTube and Vimeo URLs. Choose a file
to edit its library name, default text or collection, see where it is used, or
copy its URL. The inspector shows whether visitors can open the file.
**Filters** includes usage and archive status. Filtered views and individual
files can be bookmarked. Use **Previous file** and **Next file** in the inspector
to review the current results. When you follow a page or post link under
**Used in**, **Media** in the editor returns to that file and its filters.
Files and Galleries remember their searches as you switch between them.
The library shortcuts show totals for the whole library. **No collection** means
unfiled. **Unused** means no saved use was found. **History only** covers files
retained for revisions or unexpired shared previews. The storage total counts
each original once, including archived originals, and excludes generated sizes.
The selection total adds the sizes of the selected entries. Shared originals
can therefore take up less disk space than this total.

**Archive media** hides a file from new selections and keeps existing content
working; you can restore it later. **Delete permanently** removes a file from
the library and the server, after a confirmation. It is only available for files
that nothing uses, drafts included, so remove the file from its pages, posts and
galleries first, or archive it instead. To clean up several files, filter by
**Usage: Unused**, choose **Select files**, then **Delete selected…**. To delete
a collection, open it and choose **Delete collection**; its files stay in the
library with no collection. During upload, choose the destination collection
before adding files. When CMS89 recognizes the same file, you can reuse
the existing entry or save a separate copy.

From any admin screen, **Search workspace** (Ctrl+K or ⌘K) offers shortcuts
to unused media and files without a collection. It finds active media
by file name, library name, alternative text or caption, plus saved galleries
and patterns by name. Administrators can also find installed plugins and themes
and jump straight to pending comments, a new user, or a backup task.

Open **Media → Galleries** to create a named gallery, choose existing images or
upload new ones, arrange them, and add alternative text/captions. A gallery can
reuse images from any collection without copying the files. Collections organize
files; galleries arrange images for display. Galleries support up to twenty
images, 2/3/4-column grids, manual slideshows and optional lightboxes.

Use **/gallery** or Gallery in the editor toolbar to choose a saved gallery,
create one, or insert an independent copy. Existing page-only galleries keep
working and can be saved to the gallery library without reselecting images.
The editor commits insertion, replacement or detachment as one Undo step.

Saving a shared gallery explicitly updates every linked use; the editor shows
where it is used, including live placements. This is a separate library save,
not a page draft change or an Undo action. Its editor preview refreshes without
dirtying the page. Adding a gallery placement to a page/post/theme still follows
that content's normal publication flow. Independent copies stay unchanged when
the original gallery changes.

Archiving removes a gallery from new selections while preserving its existing
embeds and settings; restore makes it selectable again. Gallery writes use
expected versions. Conflicting edits stay in the form with reload/download
options. Image visibility follows current gallery membership and the publication
state of its referring content, so new images work after a shared update and
removed images do not remain exposed by stale placement previews.

Public galleries use responsive thumbnail variants and lazily load images.
Linked images still work without JavaScript. Slideshows use explicit controls
without autoplay; the optional lightbox supports keyboard navigation, Escape,
slide announcements and focus restoration. The gallery script loads only when
the final public layout contains an interactive gallery, including theme areas.
Private previews remain static inside their existing sandbox.

### Workspace review queues

The public site's **Workspace** link opens the Overview at **/admin**.
**Continue editing** shows the six most recent edits across pages and posts.
Choose **Drafts** to see drafts, then select the page or post total beneath the
list to open the full filtered library. Each item under **Scheduled** opens
its publication settings.

On a phone, **Menu** opens the workspace navigation. The account control at the
bottom of the navigation contains **My account** and **Sign out**.

Administrators can open
**Needs review** from any admin screen to reach the unified Comments inbox and
unread contact messages. Pending approval, AI flags and failed checks contribute
to one unique comment count and one Comments entry. Sidebar badges link to those
same queues; the AI plugin keeps its own check history and settings. Editors keep content shortcuts without private moderation
or inbox counts.

AI moderation settings start with an explicit flagged-comment policy: keep the
current status and flag, or move flagged comments to Pending. Human moderation
resolves the AI task while keeping its saved explanation; automatic holds keep
the flag open for review. Unread contact messages can be filtered and marked read.
See [plugin review contributions](../packages/cms/src/Plugins/README.md#administration-review-queues)
to add another queue.

### Compact workspace and comment feedback

The workspace uses compact spacing across lists, forms, settings, appearance,
media and editor panels. Desktop controls use a compact density, with larger
targets on touch devices.

The editor remembers whether settings are shown or hidden across pages and
posts in the current browser. Focus mode is temporary and does not change that
preference. The workspace header's **Dark mode** switch remembers its light/dark
choice independently of the public site theme; before a choice is saved it
follows the system appearance. Browser storage being blocked does not prevent
editing or switching the current screen's appearance.

Contact submissions add an unread **Contact messages** item to Needs review,
a contact-plugin sidebar badge, and an Overview card. Opening a message keeps
the notification until an administrator explicitly marks it read. Message
contents and counts remain private to administrators.

The Comments inbox provides direct moderation decisions, including Keep
published for a published comment with an unresolved concern. Decisions retain
the current filter and page; removing the last row returns to a valid page.
The plugin's detailed review screens exclude spam, trashed and deleted comments
from active checks; All checks preserves their history. Author, post and publication status stay visible,
with provider details and secondary actions in a disclosure.

Signed-in authors can see their own pending comments beneath a published post,
clearly labeled Awaiting approval. Other visitors see approved comments. Private
pending feedback stays separate from the public comment count and pagination.
