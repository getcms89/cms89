# CMS89 theme authoring — API 1

A theme owns its complete public presentation: page structure, post layout,
sidebars and which customizations it offers. The CMS supplies content and business
behavior through public data and rendered fragments. Theme installation and
operation need PHP only; authoring/build tools are optional.

## Site owner workflow

Open **Appearance**, choose a theme and select Customize. The controls belong to
that theme. After Hours combines a balanced photographic introduction with image grids
and compact lists, plus an optional oversized cover. Evergreen is a compact personal journal; Mosaic is a
magazine with sidebars on both sides. Themes define their own layout choices, topic
visibility and presentation controls. A fixed theme can expose no controls.

Save design stores draft preferences; Preview shows them against published
content. **Activate** or **Apply saved design** explicitly updates the live site.
Choose Preview page to inspect the homepage, a published page, the blog archive, or a recent published post. The
selection is retained while saving. Desktop, tablet and mobile choices set a real
preview viewport (1440, 820 and 390 pixels wide), fitted to the panel. The chosen
screen size is retained per theme. Open preview provides a full-size view.
Preview is Admin-only, request-local and
private/no-store; forms and embedded scripts are disabled.

Switching themes preserves content, menus, design preferences and sidebar arrangements for each theme.
The administration screens keep their own layout; sign-in, sign-up and the visitor account pages use the theme (see [Account pages](#account-pages)).
Only administrators can install/customize/apply/remove themes. Removing an
uploaded theme deletes its files; removing an included theme only hides it from
Appearance (it comes back with every CMS89 update otherwise), and **Add back**
under **Removed themes** restores it with its saved design. The live theme
cannot be removed.

## Included designs to explore

CMS89 includes three themes. They look different but show posts and pages the
same way: a back link, the category and date, the title, the excerpt, the
featured image, the text, its categories and tags, and comments. A site can
switch between them without rewriting anything. Preview them from Appearance
before choosing one.

| Theme | Layout | Editable regions |
| --- | --- | --- |
| After Hours | Balanced photo introduction, image grids and compact lists; optional oversized cover | Optional footer note |
| Evergreen | Compact personal journal with open story cards | Shared main sidebar |
| Mosaic | Magazine masthead with sidebars on both sides and three footer columns | Navigation rail; discovery rail; About, Explore and Note footer columns |

Mosaic shows its areas by default. Evergreen preserves its reading defaults
and offers an optional sidebar. Their default blocks are
editable examples, saved independently per theme after customization. They do not
create pages or posts or replace your content. Each package contains its complete
templates, CSS, defaults and an owner walkthrough in README.md.

For a quick tour:
- After Hours: edit the cover as ordinary sections/columns and compare its writing index with card-based feeds.
- Evergreen: compare the intimate journal layout with the other themes.
- Mosaic: assign the left and right sidebars independently, hide either region, and compare footer columns with a stacked footer.

The Appearance cards include schematic layout illustrations and the theme's
declared area labels. Use the live preview to see your actual content; its page
selector includes the homepage, published pages, the blog archive and posts.
Applying a theme is a separate action.

## Theme package

~~~text
my-theme/
  theme.json
  templates/layout.html.twig
  templates/post.html.twig
  parts/masthead.html.twig
  assets/theme.css
  assets/logo.png
  assets/heading.woff2
  translations/fr.json
  README.md
~~~

~~~json
{
  "apiVersion": 1,
  "id": "my-theme",
  "name": "My theme",
  "version": "1.0.0",
  "description": "An intentional reading design.",
  "author": "Your name",
  "templates": {"post": "templates/post.html.twig"},
  "styles": ["assets/theme.css"],
  "defaults": {
    "accent": "#235448",
    "background": "#faf9f6",
    "text": "#203c35",
    "muted": "#69756e",
    "font": "serif",
    "width": "comfortable",
    "radius": "soft",
    "postLayout": "reading",
    "showTopics": true,
    "sidebarHeading": "About this post"
  },
  "settings": {
    "accent": {
      "type": "color",
      "label": "Accent",
      "group": "Colors"
    },
    "postLayout": {
      "type": "select",
      "label": "Post layout",
      "group": "Posts",
      "options": {
        "reading": "Focused reading",
        "sidebar": "Article with details sidebar"
      }
    },
    "showTopics": {
      "type": "boolean",
      "label": "Show categories and tags",
      "group": "Posts"
    },
    "sidebarHeading": {
      "type": "text",
      "label": "Sidebar heading",
      "group": "Posts",
      "maxLength": 80
    }
  }
}
~~~

defaults owns the initial values; settings declares which ones users may change.
This example fixes its typography, background, reading width and corners. Only
accent and the three declared post options appear in Appearance. The postLayout
key has no core behavior: the author's post template implements those variants.

Use settings:{} for an entirely fixed design. Omitting settings supports older
packages by exposing only the seven original palette/font/width/radius controls.
The retired universal postTopicsPosition control is ignored at runtime. Existing
stored values are retained in the database, but cannot rearrange a theme.

The schema is theme.schema.json beside this guide. Associate theme.json with it
in your editor. IDs are lowercase letters/numbers/hyphens, start with a letter,
and have at most 40 characters. Versions use x.y.z. Styles declare one to six
existing CSS files under assets/. Slots are optional; an absent template uses
core fallback HTML. ZIPs may use a root manifest or one enclosing theme folder.

## Declared settings

The four setting types are color, select, boolean and text. Each definition has
a label and optional group/help. Select controls declare allowed value-to-label
options; text controls may set maxLength (default200, maximum200). Custom settings
require a value in defaults. Limits are 20 controls and 12 options per select.

Core values accent/background/text/muted remain six-digit hex colors. The font,
width and radius core keys keep their safe types; select options can be narrowed
to a subset of supported values. Other settings are custom values available to
the template; they never become executable PHP, routes or arbitrary CSS.

Fixed values always come from the theme. Submitted undeclared keys and invalid
values are rejected. Removed controls and obsolete saved choices are ignored or
fall back to the author's default without rewriting storage. Saving a partial
settings patch preserves the theme's other editable preferences.

Core CSS tokens are always resolved, including for fixed designs:

- --theme-accent, --theme-background, --theme-text, --theme-muted
- --theme-font-body, --theme-font-heading: serif or local system sans stacks
- --theme-content-width: comfortable800px or wide1100px
- --theme-radius: square0, soft8px or round18px

Use these tokens where the theme supports their controls. Authors can bundle
WOFF2 fonts and reference them in their own CSS.

## Public templates and layout ownership

Every slot receives settings, public scalar arrays and a slots mapping of trusted,
already-rendered HTML fragments. Print fragments directly; raw is unnecessary
and forbidden. Other text uses Twig auto-escaping. No application environment,
container, request, account object or ORM entity is exposed. Public requests use
published snapshots. Authorized editor previews render the editor's draft.

| Slot | Public data | Rendered fragments |
| --- | --- | --- |
| layout | site identity (see below) | brand, navigation, account, header, content, footer, contactLinks, accountLink, feedLink |
| page | page title/slug/display flags/date/homepage flag; urls.home | backLink, header, content |
| post | post title/url/excerpt/summary/display flags/date/categories/tags/readingMinutes; urls.home/blog | backLink, header, featuredImage, content, body, categories, tags, topics, comments |
| archive | archive title/kind/page/display flags; urls.home/blog | backLink, header, content |
| post-card | post title/url/excerpt/date/showDate/image/categories/tags/nullable readingMinutes; feed settings and position | image, date, title, excerpt, readMore, content |

The layout's optional contactLinks fragment renders the site's public email and
ordered social profiles with escaping and rel="me noopener". It is already
included in footer. A layout with its own footer should render
{{ slots.contactLinks|default('') }} once in its chosen contact area. Use the
fragment or the scalar site.socialLinks data; do not store profiles in theme
settings. Keep configured links accessible when optional widget regions are hidden.
Owners manage labels, profile URLs and order in **Site settings → Identity**.
The standalone Contact page also uses this shared profile list.

The footer includes an RSS subscription link. In a custom footer, render
{{ slots.feedLink|default('') }} once to offer the same link. The public layout
handles feed discovery independently of the theme.

To position the **Privacy settings** button, add `data-privacy-links` to a
visible row inside your site footer. The button appears when optional tools
are configured. If the row is hidden, the CMS uses the footer itself, or the
end of the page if the footer is unavailable.

The optional accountLink fragment is the footer's way in: **Sign in** for
visitors who are not signed in and **Workspace** for editors, or nothing for a
signed-in member. It is also already included in footer. A layout with its own
footer should render {{ slots.accountLink|default('') }} there, otherwise the site
owner has no visible link to the sign-in page when registration is closed (the
account fragment only offers Sign in and Join while registration is open).

site is available on every slot. Its name, tagline, contactEmail and socialLinks
belong to the site, independent of the selected theme. Optional logo, icon and
sharingImage contain {src,alt} with validated public URLs, or null; homeUrl is the
canonical root. socialLinks is a bounded ordered list of {label,url}. Check optional
images before reading their properties. A theme chooses how to present these values;
the provided brand/footer fragments already include the chosen logo/contact links.
Site settings apply directly; changing themes retains the identity.
 publishedAt dates are ISO8601 strings;
publishedDate is formatted for display in the site's language. On single posts, append
`{{ slots.updated|default('') }}` after the publication time for the localized update label.
The optional post.updatedAt and post.updatedDate contain the ISO timestamp and display text
when dates are visible and the update is on a different day. Category/tag data are lists of
{name,slug,url}. The legacy post.topicsPosition data field remains the constant
after-content for compatibility and does not control layout.

Post cards receive the normalized Blog posts block settings in feed, plus
feed.page (one-based), feed.index (zero-based within that page) and feed.isFirst.
The first item is the newest matching published post; it is not a separate query
or an extra item.

Post-card categories and tags are lists of {name,slug,url} from the published
post's taxonomy assignments. readingMinutes is a nullable integer. The standard
Blog posts renderer estimates it from the published document's Unicode word count
at 200 words/minute, rounded up with a minimum of one. Custom/older callers may
supply no estimate; check for null and omit unknown metadata. These values do not
expose drafts or change filtering, ordering or pagination.

~~~twig
{% set category = post.categories|default([])|first %}
{% if category %}<a href="{{ category.url }}">{{ category.name }}</a>{% endif %}
{% if post.readingMinutes|default(null) %}<span>{{ '%minutes% min read'|trans({'%minutes%': post.readingMinutes}) }}</span>{% endif %}
~~~

feed.cardLayout is theme (inherit the design) or equal (keep cards equal for this
block). Themes with a lead design should honor equal before choosing a lead;
use a default of theme for callers that predate this setting. Themes without a
lead design already satisfy the equal preference.

Themes can declare their own layout select in settings and choose a lead card with:

~~~twig
{% set lead = settings.blogGrid == 'lead'
    and feed.cardLayout|default('theme') != 'equal'
    and feed.layout == 'grid' and feed.page == 1 and feed.isFirst %}
<article class="blog-card{{ lead ? ' my-lead-card' : '' }}">
  {{ slots.image }}
  {{ slots.content }}
</article>
~~~

Use theme CSS to span the lead across columns only when the feed is wide enough.
Keep single-column feeds and later pages readable without changing pagination.

post.image is null when the feed hides images or the post has no featured image.
Otherwise it contains scalar src (1280px variant), srcset, alt and nullable
width/height. This lets a theme author a larger responsive image with appropriate
sizes instead of reusing the regular thumbnail fragment. Escape these values
normally; use a cropped frame and preserve the link's accessible post title.
The existing slots.image fragment remains the simplest choice for regular cards.

post.excerpt falls back to the start of the text when the writer left the
excerpt empty, which suits cards. post.summary is only the excerpt the writer
wrote ('' otherwise), so a template can show it under the title without
repeating the first paragraph. The included themes do this, put the first
category and the date above the title, wrap the text and its topics in
.post-main, and link to {{ site.homeUrl }}search/results from the header.

For posts, content is the article text. header is the default title/date group;
featuredImage is its responsive image. categories/tags are separate labeled
groups; topics combines them. comments owns comment display/forms/moderation
behavior. body is a basic reading composition for convenience, including image,
text and footer topics. The theme can use it or arrange individual fragments.

A complete sidebar is a template region. It can contain a publication date,
topics, navigation and a conversation link as in Evergreen, or different
module-provided regions. The core never turns the tags into a sidebar.

~~~twig
{% if settings.postLayout == 'sidebar' %}
  <div class="my-post-grid">
    <main>{{ slots.content }}</main>
    <aside aria-label="Post details">
      <h2>{{ settings.sidebarHeading }}</h2>
      {% if settings.showTopics %}{{ slots.topics }}{% endif %}
      <a href="{{ urls.blog }}">All posts</a>
    </aside>
  </div>
{% else %}
  {{ slots.content }}
  {% if settings.showTopics %}{{ slots.topics }}{% endif %}
{% endif %}
{{ slots.comments }}
~~~

The theme's CSS controls column widths, spacing and responsive stacking.
Respect post.showTitle/showDate when rebuilding headings/date placement. Empty
topics should not create empty labels. Reuse fragments to preserve image access,
links, native disclosures, CSRF, validation and publication rules.

A layout must render slots.content. Keep a main element id main for Skip to
content, visible focus, adequate contrast and mobile behavior. navigation is a
list without its nav wrapper. For signed-in visitors, the account slot contains
a native disclosure with the visitor's identity, member sections, authorized
workspace link and sign-out form. Render it once in the header where possible.
Keep the panel clear of clipping containers. The trigger inherits the header
colour. Style `.site-account-menu > summary` and `.site-account-panel` to
customize the dropdown. The panel uses the theme's surface and text tokens.

~~~twig
{{ slots.header }}
<main id="main" class="site-main">{{ slots.content }}</main>
{{ slots.footer }}
~~~

Include only literal same-package paths. Assets use a validated helper:

~~~twig
{% include 'parts/masthead.html.twig' %}
<img src="{{ theme_asset('assets/logo.png') }}" alt="{{ site.name }}">
~~~

CSS relative URLs work beside stylesheets. Packages live outside the web root.
Fingerprinted URLs serve approved assets with correct MIME/no-sniff and immutable
caching; templates/manifests are not downloadable.

## Translations

A site speaks English or French, chosen in **Site settings**. Everything the core
renders, fragments included, already follows that choice. For the words a theme
writes itself, write them in English and pass them through the trans filter:

~~~twig
<a href="{{ site.homeUrl }}search/results">{{ 'Search'|trans }}</a>
<a href="{{ post.url }}" aria-label="{{ 'Read %title%'|trans({'%title%': post.title}) }}">{{ 'Read more'|trans }}</a>
~~~

Then add one file per language other than English under translations/, named
after its two-letter code, that maps the English text to its translation:

~~~json
{
    "Search": "Rechercher",
    "Read %title%": "Lire « %title% »",
    "Read more": "Lire la suite"
}
~~~

Text without a translation in the site's language stays in English, so an
English site needs no file, and translations/en.json is refused. Placeholders
such as %title% are replaced by the values you pass, and the result is escaped
like any other text; a slot passed as a value keeps its HTML. A file holds at
most 500 texts of up to 500 characters each.

A text setting whose default you wrote in theme.json can follow the language the
same way: print it through the filter and give its default an entry.

~~~twig
{% if settings.sidebarHeading|trim %}<h2>{{ settings.sidebarHeading|trans }}</h2>{% endif %}
~~~

Until the administrator types their own heading, it shows your default in the
site's language; their own text has no entry, so it shows as typed.

The same files translate the ready-made blocks in your theme.json areas: a
title, placeholder or paragraph that has an entry is put in place in the site's
language. When an administrator later switches the site's language, every saved
block that came from your theme (same ID and type) has the text still worded as
you wrote it, in the old language, moved to the new one, wherever it now sits in
the block. Text the administrator wrote stays exactly as written. A translation
longer than the block allows is not used.

## Validation, packaging and deployment

~~~sh
php bin/console cms89:theme:validate themes/editorial
php bin/console cms89:theme:pack path/to/my-theme /tmp/my-theme.zip
~~~

Validation checks settings/defaults and sandbox policy before installation.
Packaging refuses existing output and requires a destination outside the source.
Upload the ZIP in Appearance, preview it, then apply it. Source-controlled folders
under themes/ are discovered as bundled themes and protected from UI removal;
uploading a newer version overrides one without editing those folders.

To update an uploaded theme, upload a ZIP with the same ID. It is validated
first, then replaces the installed version in place; nothing changes if
validation fails. Saved designs, theme areas and sidebars are keyed by theme ID,
so they carry over, and a live theme serves the new files at once (asset URLs
change with the package fingerprint). Any version number is accepted, so an
older ZIP rolls an update back. The success message says which way it went.

An included theme can be updated the same way, but only with a higher version
than the copy under themes/. The uploaded copy is used while it is newer:
**Use included version** deletes it (even while live, keeping preferences), and
a later CMS89 release whose bundled copy is the same or newer takes over again.
Removing an inactive uploaded theme clears that theme's preferences; content
remains. Bump package versions when publishing changed templates/settings.

ZIP limits:5MiB compressed,16MiB expanded,100files,2MiB/file,64KiB/template.
Supported files: UTF8 manifest/Twig/CSS/README/license text, JSON translations
under translations/, real PNG/JPEG/WebP/AVIF images (up to10000px/side), WOFF2.
Paths must be portable relative ASCII.
Traversal, hidden paths, symlinks, special/encrypted files, case collisions,
excessive compression and unsupported PHP/JS/SVG/HTML files are rejected.

Install themes from authors you trust: HTML/CSS remain author-supplied markup.
A dedicated strict Twig sandbox limits server capabilities; it is not an HTML
sanitizer. It has no application globals, raw filter, arbitrary functions,
dynamic includes or macros. Includes stay in-package without cycles and at most
eight levels; templates allow two nested loops with a runtime work budget.

Failed slots fall back to core HTML; preview gives administrators useful errors.
Missing/corrupt active packages use Evergreen. Settings use optimistic versions
and Symfony Lock. Back up var/themes_ENV with the database; theme/Twig caches
are disposable. Deploy bundled source-controlled themes with the application.

## Theme areas

Themes declare optional named areas and decide where to render each one. An area
can appear in a post, page, archive, or layout template. Nothing is injected
automatically. Themes without areas keep their complete fixed layout.

Evergreen declares one shared **Main sidebar**. Mosaic declares two
sidebar regions and three footer areas. A theme decides whether each area appears
on pages, posts, archives, or every public screen.

Administrators add, configure, remove, and drag blocks into order. Arrow buttons
also work without JavaScript. Custom content uses the normal rich editor and can
insert independent copies of saved patterns. **Appearance → Sidebars** manages
shared sidebar blocks, reusable arrangements and content-kind assignments, with
one publication action. Other areas, such as footers, are edited in **Theme areas**
and published with the saved design. Preview either workflow before publishing.

Area names and placements are entirely theme-owned: a theme can use the same area
in several templates, offer separate page/post areas, or declare footer columns.
The CMS does not tie areas to any particular content type, template, or side of
the page. It validates allowed block types and stores ordered content per theme.

Add this top-level manifest property:

~~~json
"areas": {
  "mainSidebar": {
    "label": "Main sidebar",
    "description": "Shared by pages, posts and blog archives.",
    "allowedBlocks": [
      "blog.recentPosts", "blog.search", "blog.categories", "content.custom"
    ],
    "maxBlocks": 6,
    "defaults": [
      {
        "id": "11111111111111111111111111111111",
        "type": "blog.recentPosts",
        "settings": {"title": "Recent posts", "count": 5}
      }
    ]
  }
}
~~~

Render it where the theme needs it:

~~~twig
{% if settings.postLayout == 'sidebar' %}
  <aside class="my-sidebar">{{ theme_area('mainSidebar') }}</aside>
{% endif %}
~~~

The function returns trusted, escaped module-rendered HTML. Theme templates cannot
execute arbitrary PHP or render arbitrary Twig files through this function.
Blocks are queried only when the template actually renders their area; unused
sidebars do not query posts. Style .theme-area, .sidebar-widget, and the
semantic module classes in the theme's own CSS.

Limits are eight areas, ten blocks per area, forty blocks per theme, and 500 KB
of total configuration. Area IDs use camelCase, start with a lowercase letter,
and contain at most forty alphanumeric characters. Default block IDs are unique
32-character lowercase hexadecimal strings across the whole theme; added block
IDs are generated by the CMS. A missing saved area takes its manifest defaults;
an explicitly empty area remains empty.

Available block settings:

| Type | Settings | Behavior |
| --- | --- | --- |
| blog.recentPosts | title, count (1–10) | Only published post titles and URLs |
| blog.search | title, placeholder | Public literal search of published titles, excerpts and text |
| blog.categories | title, showCounts | Categories used by published posts, with optional counts |
| content.custom | title, document | Static rich document up to 25 KB; no dynamic query blocks |

Titles and search placeholders accept up to eighty characters. Custom content
can reuse images from saved patterns; each placement retains its own formatting.
Saving a draft sidebar does not make its images public. Applying the theme updates
the indexed live media references; removing the last live reference makes the
file private again. The media library lists these uses under Theme area.

To rename an area without losing saved draft or live blocks, declare its previous
IDs in optional aliases, for example aliases: ["postSidebar"] on mainSidebar.
Canonical saved data takes precedence; otherwise the first saved alias is used.
An empty saved alias stays empty. Aliases must be unique across the whole theme
and cannot be another declared area. Reading old snapshots does not rewrite them;
a save or apply canonicalizes the area names.

Saved areas are independent per theme, and activation snapshots the design and
areas together. Switching themes retains the previous theme's saved arrangement.
Old packages that omit areas remain valid. Removed module types are omitted at
runtime; new packages must declare installed types and valid defaults.

### Shared sidebars and content-kind defaults

Sidebars are shared site structure. Manage them in **Appearance → Sidebars**:
choose the arrangement for Pages, Blog posts, Blog archives, and optionally the
Homepage, then publish sidebar changes from the same workspace. All published
content following a rule updates together; no content republishing is needed.
Theme authors decide which contexts and choices are available.

A theme declares configurable sidebar regions using area IDs already present in
areas. Region labels, allowed blocks, limits and defaults stay in areas; layout
templates and CSS decide placement.

~~~json
"sidebars": {
  "discoveryRail": {
    "allowNone": true,
    "allowVariations": true,
    "contexts": ["page", "post", "archive", "home"]
  },
  "navigationRail": {
    "allowNone": true,
    "allowVariations": true,
    "contexts": ["page", "post", "archive", "home"]
  }
}
~~~

Up to four sidebar regions can be declared within the existing eight-area limit.
Each region can permit a different set of contexts and choices. Contexts must be
a nonempty, unique subset of page/post/archive/home; missing contexts keep the
legacy page/archive/home behavior. Choices are enforced on the server.

Existing pageSidebar manifests remain valid and are adapted into one region.
Do not declare both pageSidebar and sidebars. For a theme upgrading from one
region, keep that region first in sidebars: it remains the primary projection
used by older templates and legacy flat content-kind assignments. Stable IDs and
area aliases preserve saved choices; declaration order does not set CSS position.

Evergreen retains its mainSidebar. Mosaic 1.4
demonstrates navigationRail on the left and discoveryRail on the right, with its
existing discoveryRail first for compatibility. After Hours remains a sidebar-free layout.

### Workflow and publication

The Sidebars workspace contains content-kind rules and reusable arrangements.
Each content-kind row has one choice per supported region. Single-region themes
keep a single picker. Choices are Theme layout, No sidebar, Default sidebar blocks,
or a named sidebar belonging to that region. Theme layout uses the author's
existing layout behavior; default blocks or a named sidebar explicitly enable the
region. The Homepage rule inherits its actual page/archive kind independently for
each region unless that region has its own homepage assignment.

Create a reusable sidebar, arrange its allowed blocks with the normal editor and
drag handles, choose its content kinds, and publish without leaving the workspace.
The default-sidebar editor focuses on that area rather than unrelated footer
regions. Each arrangement stays shared: an edit updates every inheriting use.

Saving blocks, names, removals, or assignments creates a draft. **Publish sidebar
changes** publishes all declared sidebar regions, their variations and assignments
for the active theme in one atomic operation. It preserves unrelated palette, typography, layout-setting and
footer drafts. For an inactive theme, preview changes first and activate that
theme explicitly through Design. Full theme activation still applies its whole
saved design, including sidebar work.

Assignments have independent draft/live snapshots per theme. Storage is keyed by
content kind then area ID, for example page → navigationRail → area. Values are
theme (author layout, or inherit content kind for home), none, area (default
blocks), or a stable 32-character variation ID. Legacy scalar assignments are read
as choices for the primary region; writes use the nested form. No SQL migration
is needed for this JSON normalization. Removing a variation resets its
draft content-kind assignments to theme; the previous live snapshot remains until
publication. Existing page exceptions using the removed arrangement fall back to
their current site default after publication.

### Optional page exceptions

Pages follow site defaults with sidebar=[]; that remains the saved representation
and does not dirty content when Appearance settings change. An advanced
**Override for this page** disclosure permits a published named sidebar or no
sidebar when the theme allows it. Multi-region themes show independent region
summaries and overrides. Reset one region, remove obsolete-region overrides, or
reset all to restore inheritance. Blocks remain shared arrangements.

Legacy flat page preferences retain their original shape. Multiple choices use
an areas envelope keyed by area ID; omitted entries inherit. Each value keeps its
mode/theme/area/variationId shape. The portable metadata is bounded to eight
entries, including temporarily unavailable old regions. Editing one region keeps
unchanged unavailable choices in others; revision recovery drops only unavailable
regions.

The resolution order is a valid explicit page exception, an explicit Homepage
rule, the actual content-kind rule, and finally the theme's authored layout.
Missing or incompatible page choices remain visible with a warning in the editor
and fall back to the current site default. Unrelated editing remains possible.
Revision recovery also falls back safely when a former arrangement is unavailable.

The page editor refreshes inherited defaults and available choices on return from
another tab or on manual refresh. It retains unsaved writing and local sidebar
choices on errors. Page-specific choices retain the page's normal draft/publish
lifecycle; site-wide assignment changes do not publish page drafts.

### Theme rendering and previews

Templates receive sidebarAreas, a safe map of selections keyed by area ID:

~~~twig
{% set navigation = sidebarAreas.navigationRail %}
{% if navigation.mode != 'none' %}
  {% set sidebar_html %}{{ theme_area('navigationRail') }}{% endset %}
  {% if sidebar_html|trim %}<aside aria-label="Navigation">{{ sidebar_html }}</aside>{% endif %}
{% endif %}
~~~

The mode is default, none, area or variation, with area and variationId scalar
fields. theme_area() resolves that region's arrangement; No sidebar returns empty
only for the chosen region. This example shows the region by default; a theme can\nalso use its own setting when the mode is default. Existing templates can keep\nusing pageSidebar, the
primary region's unchanged single-selection projection.

The theme owns column widths, position, responsive stacking and empty-column
collapse. Layout decisions stay in templates/CSS. Post templates must retain
metadata/topics in the main article when an optional metadata sidebar is hidden.
Header, essential navigation and footer structure remain owned by the theme.

Core initializes the root page's kind and homepage identity before rendering any
slots. Rendering post cards inside a feed does not change the surrounding page's
sidebar. Themes should not inspect requests or load entities themselves.

Authorized saved-theme previews use draft sidebar snapshots. An editor can preview
an unassigned arrangement with theme_preview=<theme-id> and
sidebar_preview=<variation-id> (or area for default blocks) and optionally
sidebar_area=<area-id>. Default-block previews use the requested region or the
primary region; named previews infer their owning region and reject a mismatched
explicit region. This temporary choice changes only that region in the preview,
can override its page exception for inspection, and leaves other selections and
saved assignments untouched. Invalid tokens and ordinary public
requests cannot force draft sidebar rendering. Links within a preview retain the
selected arrangement; exit and admin links do not.

Sidebar blocks and their media remain owned by Themes. Draft images stay private;
publication updates live media references atomically. Page choices never duplicate
image assets. All saves and publication use the existing optimistic version and
Symfony Lock.

Limits: twelve named sidebars per theme (names unique within each region), the declared area's per-arrangement block
limit, and 500 KB / 136 total blocks across areas and variations. Names are one to
eighty characters and unique ignoring case. Stable theme/area/variation IDs and
area aliases preserve references across names and URLs.

### Add a module block

Implement Themes Contracts SidebarBlockType and tag it app.sidebar_block_type.
Return a module-qualified name, label, defaults, strict normalization, editor
fields, and referenced media IDs. Supported editor field types are text, number,
boolean, select and document. The normalizer is the authority for allowed values;
field metadata only supplies the form.

Implement SidebarBlockRenderer with the same name and tag
app.sidebar_block_renderer. Its present(settings, context) method returns a
SidebarBlockPresentation containing a trusted module Twig template and parameters.
Query through the owning module's contracts/read model and use published snapshots.
Templates receive public scalar context from the current page; there is no global
request, ORM entity, or user object in the uploaded theme sandbox. Keep rendering
separate from type validation so package validation and admin forms never need to
query public content. A PHP module provides behavior; a theme only opts into its
types and controls placement and appearance.

## Preview targets from modules

Implement Themes Contracts ThemePreviewTargetProvider with tag
app.theme_preview_targets. Return ThemePreviewTarget(id,label,url) values with
unique IDs and local public URLs. The registry supplies Home and filters unsafe
destinations. Content adds up to ten published regular pages; Blog adds its archive
and ten recent published posts. The selected homepage is already represented by
Home and is omitted from other page choices. Draft titles/URLs stay private.

## References

- [Ghost custom settings](https://docs.ghost.org/themes/custom-settings) describes
  theme-authored choices presented to site owners.
- [WordPress theme settings](https://developer.wordpress.org/themes/global-settings-and-styles/settings/)
  describes author-provided design tools.
- [Twig Sandbox](https://twig.symfony.com/doc/3.x/sandbox.html) describes isolated
  template rendering with strict capabilities.

## Shared controls and featured images

The core styles give featured post headers a cropped frame capped at 420px
(260px on phones). Theme styles should target `.blog-featured-image>img` when
customizing that frame; inline document image blocks keep their own saved sizing,
alignment and transforms. Captions sit outside the crop.

Shared controls follow the local theme palette through `--control-bg`,
`--control-fg`, `--control-border`, `--control-focus` and `--control-radius`.
Set these tokens on the theme shell or a region with a distinct palette, rather
than resetting every input. Declare the region's `color-scheme` when it changes
between light and dark so native popups and date controls match too.

## Account pages

Sign in, Create an account, the password-reset and verification-email screens,
**My account** and **My comments** render inside the layout's content slot. Their
core styles read the theme's palette: `--ink`, `--muted`, `--line`, `--white` for
card surfaces, `--sage` for hover, `--danger` for field errors, the `--control-*`
tokens above, and `--account-radius` for card corners (it falls back to
`--control-radius`). A dark theme needs nothing else.

To restyle them, target `.account-panel` (the single card on sign-in and similar
screens), `.account-page` (My account and My comments), `.account-form`,
`.account-actions`, `.account-links`, `.account-sections` and `.account-comment`.
The core rules sit in `:where()`, so any ordinary theme selector wins.

## File and video document blocks

Public content fragments include PDF download cards and YouTube/Vimeo video
blocks. The shared document stylesheet provides responsive defaults that follow
the surrounding theme colors. Theme CSS can customize .content-file,
.media-file-card, .content-video, .video-frame and their captions. Keep video
frames responsive and PDF link names readable, including in sidebars and footers.

These are content blocks rather than arbitrary uploaded-theme scripts. Their
links, provider URLs, rendering and media permissions are validated by the CMS.
Private previews show static video cards. The editor keeps lightweight
placeholders while writing; the media library offers explicit video playback.


## Page composer styling

Composer content is portable between themes. The shared document stylesheet
provides structure and an accessible responsive fallback. Theme CSS can style:

- .composer-section with data-tone=default/subtle/accent,
  data-width=content/wide and data-spacing=compact/normal/spacious;
- .composer-section-inner, .composer-columns with data-layout=two/three/left-wide/right-wide,
  and .composer-column;
- .composer-button and its anchor with data-variant=primary/secondary;
- .composer-link-card, .composer-link-card-title and .composer-link-card-description;
- .composer-embed with data-provider=google-calendar/helloasso/openstreetmap/mailchimp.

The default styling follows the theme's existing ink, muted, green, paper, sage,
line, theme-radius and font variables. Optional composer-content-width,
composer-gap, composer-surface, composer-accent-surface, composer-card-surface and
composer-button-ink custom properties override individual treatments (prefix each
with two hyphens). A wide section uses the containing theme layout's width.
Avoid fixed column widths: shared columns stack below 640px of available space.

Embeds are provider URLs validated by the application. Themes receive already
rendered content as before and do not need provider credentials. Frame contents
belong to their provider; style the surrounding section and frame instead.

## Post reading tools

Post and post-preview slots.content and slots.body include an optional table of
contents, the document, and series navigation. Existing themes get these without
changes. A theme that wants custom placement can instead use slots.document,
slots.tableOfContents and slots.seriesNavigation. Render one approach only to
avoid duplicating the tools. They are already escaped HTML fragments. Style
.post-toc, .post-series and .series-list using theme tokens; do not fetch private
editor metadata. Series pages use the archive template.
