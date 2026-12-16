# Writing and editing

## Publication dates

Blog posts keep their original publication date and position in the feed. A revision
published on a later day adds an **Updated** date to the article. Saving drafts leaves
the public dates alone. Hiding the publication date also hides the update and the
article's date metadata.

For a typo, select **Minor correction** under Post settings before choosing **Update
live post**. This applies once, in the current editor tab. Scheduled publications and
publishing from the post list use the usual date rules. The editor preview reflects
the checkbox. Shared preview links show the saved draft as a regular update.

## Writing and publishing

- Paragraphs, headings, bullet/numbered lists, quotes, code blocks, and dividers.
- Tables with header cells and local row/column handles and insert/delete controls.
- Callouts with info, tip, warning, and success styles and content-preserving conversions.
- Nested checklists with persisted completion states; public checkboxes are read-only.
- Bold, italic, underline, strike, inline code, superscript/subscript, and validated links.
- Text colors, highlight palettes, and clear formatting.
- Find/replace with match case, Unicode word matching, match navigation, and undoable replacement.
- Uploaded image blocks with alternative text, captions, presets, drag sizing, rotation, flips, and alignment.
- Slash commands, selection formatting, undo/redo, and keyboard shortcuts.
- Drag-and-drop blocks, block conversions, duplicate/delete, and undoable table cell merging.
- Document outline, focus mode, word count, and read time.
- Serialized autosaves after a short pause; Ctrl/Command+S also saves explicitly.
- Browser-local recovery and JSON download when a save fails.
- Authenticated, server-rendered desktop/mobile preview using the public theme.

For comparison tables, open **Column actions** above any column. Under
**First column for readers**, leave **Automatic** selected or choose **Pin
when possible** to keep dates or names visible when readers scroll sideways.
Use **Scroll with the table** when the first column contains ordinary data.
Very wide cells and merged cells can prevent pinning on small screens.

For charts and other detailed images, **Image details** lets you choose
**Open a larger view** or **Keep the image in place**. The choice applies
only to that image block. Other uses of the same file and gallery settings
stay unchanged.

Saving changes **only the draft**. Publish/Update live page copies the draft's
title, URL, display preferences, and structured document into the public snapshot. The previous URL and
published content remain live while you edit, including after changing the draft
URL. Publishing switches to the new URL and preserves previous links with an automatic redirect to the latest published address.
Unpublish removes the public snapshot while keeping the draft.

Use **Save draft** in the editor toolbar to save immediately. The toolbar shows
whether the draft is saved or the live version is up to date. **View live** opens
the published page or post. When there are newer changes in the draft, look for
that link under **More**.

The toolbar stays visible while you write. Scroll **Settings** separately
from the document, or switch to **Outline** to jump to a heading. On phones,
open **Settings & outline** at the bottom of the editor. Closing the panel
returns you to the same part of the text. **More → Keyboard shortcuts** lists
the writing shortcuts.

The editor's back link returns to the same library search, status and results
page, or to the Overview or Scheduled list you came from. It saves pending
changes before returning. If the save fails, your work stays in the editor so
you can retry. Revision history keeps the same return link after comparisons
and restores.

To publish later, open the arrow next to **Publish** and choose **Schedule for
later**, then pick a date and time in the site's timezone. At that time the latest
saved draft goes live, so you can keep editing until then. The toolbar shows when
it is scheduled; select that to change the time or cancel. In the Pages and Posts
lists, **Manage schedule** opens the same panel. **Publish now** asks for
confirmation before publishing the current draft and cancelling the schedule.
**Share a preview link**, in the same menu, creates a read-only link to a saved
draft for people without an account.

When the Editorial review plugin is enabled, **Review draft** beside **Preview**
saves pending edits and requests feedback on that version. Each suggestion quotes
a passage and explains the proposed change. **Find passage** selects matching
text, including quotes across paragraphs. A quoted caption or label selects the
relevant block. Later edits mark the feedback out of date.
You can publish or schedule a page or post even if you skip the review or the
provider is unavailable.

The document format is versioned JSON. The server validates allowed nodes, marks,
nesting, size, and link protocols; Twig renders text with escaping. Preview runs
inside a sandboxed iframe and is never a public preview link.

The sticky top toolbar contains text styles, inline formatting, color/highlight palettes,
links, undo/redo, and Find and replace. Superscript/subscript and clear formatting are
under More text formatting in both the toolbar and selected-text popup. Ctrl/Command+F opens page-content search while writing;
Enter/Shift+Enter moves between matches. Search skips captions, alternative text,
and the page title. Replace all is a single undo step and preserves the first
character's formatting. Searches are literal, and more than 5,000 matches require
a more specific query before replacing.
Editor surfaces share action definitions, names, and behavior but serve different tasks:

- The two-row top toolbar groups text formatting, headings, lists/quotes/callouts,
  alignment, image/table/divider insertion, special characters, search, and settings.
- Selecting text opens only inline formatting: bold/italic/underline/strike/code,
  links, text color/highlights, plus More text formatting for super/subscript,
  clearing styles, and case changes. No insertion, page, table, or alignment actions.
- Typing /, Ctrl/Command+/, and the block plus open only block types: text,
  headings, lists, checklist, image, table, callout, quote, code block, and divider.
  Type /h4, /image, or /callout to narrow the list. Inline /bold and /highlight
  are deliberately absent; those belong to the toolbar or text selection.
- Block settings, conversions, duplication/deletion, and table row/column/cell
  operations stay beside their relevant blocks. Publish/Unpublish stay explicit.

Special characters and emoji have a separate toolbar picker (Omega). Case conversion
uses selected text or the current text block, preserving inline formatting. Alignment
supports paragraphs/headings in lists, callouts, and table cells. The block/symbol
pickers remember and map the original cursor/selection when their search fields take
focus. Cancelling a link or image dialog leaves uncommitted slash text intact.

Block controls appear beside each block on hover or keyboard focus. The plus button
adds a block below and opens the same list used by `/`; the grip opens settings for
that block, including Turn into, duplicate, delete, and callout style. Touch layouts keep
the handles visible. Actions target the hovered block independently of the text cursor.

Drag the six-dot grip to reorder a whole block, including a table or nested list.
A blue insertion line shows the destination; the page scrolls near the viewport
edges. Escape cancels and Undo restores the previous order. With the grip focused,
press Space to pick up, Up/Down to choose a position, and Space/Enter to drop.
Screen readers receive position announcements. Clicking the grip still opens settings.
Turn into converts text, headings, lists, quotes, and callouts while preserving
inline formatting. Conversions that would flatten complex nested content are unavailable.

Type /table, /callout, /checklist, or /image while writing. A table's bottom and right
edge controls append rows and columns. Hover a cell to reveal its row handle at the
left and column handle above; these select the entire row/column and open local
insert, heading, and delete actions. Drag a column border to adjust its width;
the resize guide appears only during the drag. Widths persist in drafts, previews,
and published pages. Tab/Shift+Tab moves between table cells. Block and table
operations can be undone. Controls are editor UI and never enter stored documents.
Tables scroll within the page on narrow screens; the schema accepts rectangular
grids, including pasted cell spans, up to 100 rows, 20 columns, and 1,000 grid cells.
Each cell also has a small local menu (or right-click the cell) for merging selected
cells, merging with the cell to the right/below, and splitting merged cells. Merges
retain all cell text and saved column widths. Splitting keeps the combined text in
the first resulting cell. These actions support Undo and persist through publication.

Use /image or the block plus menu to upload a JPEG, PNG, or WebP (up to 2 MB
and 20 megapixels). The image settings dialog
adds alternative text, a caption, and a display size. Click its block grip and
Image details to edit those values or replace the file. Images move and duplicate
like other blocks. Inserting from inside a list or table adds a root image after
that entire block. External image URLs, SVG, arbitrary HTML, and arbitrary embed providers are not accepted. YouTube and Vimeo use the dedicated Video block.

Select or hover an image to reveal placement controls. Drag its side handles to
resize without changing the aspect ratio; Escape cancels the gesture. Focus a
resize handle and use Left/Right for 1% steps, Shift+Left/Right for 10%, or
Home/End for 10%/100%. The image toolbar rotates left/right in 90-degree steps,
flips horizontally/vertically, and resets adjustments. Each committed gesture is
one Undo step. Image details offers a width slider and exact percentage plus
orientation/alignment controls with a live preview. Presets clear custom width;
Reset adjustments restores full content width and the original orientation.

Adjustments apply to this placement only. The shared library original and other
uses keep their images. Captions stay upright. Widths are responsive percentages
(10–100%); rotation swaps the frame ratio correctly. Intrinsic dimensions are
captured when adjusting a legacy image; images need known dimensions for 90/270
degree turns. Draft saves, previews, publication, and clipboard markup retain
these settings. This version does not crop or resample/export image files.

Uploads are saved in the reusable site media library before insertion. **All media**
is the default in the Media workspace; image, PDF, and video pickers narrow the
library to the relevant type. Search display names and original filenames, switch
between a remembered grid or list, and sort by date, name or file size. Filter by
media type, **Unused**, **History only**, **Used in live content**, or **Archived**. Editor pickers also offer
**Used in this page/post** for saved draft and live uses. An image in a saved
gallery counts as used even if that gallery has not been published.

Choose a collection before uploading, or keep **No collection**. Choosing or
dropping files starts the upload immediately. If an active file matches,
**Reuse existing** keeps the original name, collection and metadata. Choose
**Save separate copy** to keep an independent library entry for the same file.
You can upload up to twenty files in one batch. Each file has its own result. Retry
continues unfinished uploads without duplicating successes, including a response
lost after the server saved a file. Stop interrupts the current request and pauses
the queue. Results stay visible: review an uploaded file or continue to its details
before inserting it. The continuation action resets usage/sort filters so new
uploads are visible. Choosing a replacement batch, closing, or leaving with
unfinished uploads requires an explicit choice; saved files always remain in the
library. **Collections** are optional virtual organization: create or rename one from the library, move an
asset there afterward, or upload while explicitly browsing that collection.
Moving an asset never changes its URL or existing placements. Existing folders
remain the same collections; no assets are moved during the upgrade.

Use **/file** for a PDF download card (up to 10 MB), with a readable link title and
file size. Use **/video** to paste a YouTube or Vimeo link, or paste a supported
video URL on an empty paragraph to open the same media dialog. Saving a video
link creates one reusable library entry; tracking links and alternative provider
URL forms normalize to the same record. Vimeo unlisted hashes are retained.
Other providers and arbitrary iframe HTML are rejected. Remote links are parsed
locally; the server does not fetch remote embed HTML or require provider API keys.

The editor uses lightweight video placeholders. In the library, **Preview video**
loads only the selected player. Public pages use responsive, lazy-loaded provider
players without autoplay. A provider's own embedding/privacy settings still apply.
File and video blocks support the same insertion menus, hover settings, drag
reordering, duplication, clipboard, Undo, preview, and publication as other blocks.
PDF link titles and video titles/captions belong to each placement.

Collections and media are shared among this site's editors and administrators.
This is a single-site application; future private-library policies can use the
existing scope boundary. The Media module owns assets, storage, and usage-provider
contracts independently of Content and Blog. Pages, posts, patterns, and custom
theme-area content participate in usage tracking and publication visibility.
Featured and social-image pickers remain image-only.

Binary files are outside the web root: images in var/images_<environment>, PDFs
in var/files_<environment>, and metadata in media_assets/media_folders. Back up
both directories with the database. External videos store their canonical URL
and provider, not a downloaded copy. Existing image URLs and metadata are retained.
The idempotent legacy-image importer remains available:
php8.4 bin/console cms89:media:import-existing

Uploaded files stay private until a live page, post, or theme area references them.
Public access remains while any published use exists, then is revoked after the
last use is unpublished or replaced. PDF responses use attachment filenames,
the PDF MIME type, nosniff, and no-store, matching the image publication rules.
Saving a pattern or content draft does not make its files public. Replacing one
placement does not change other uses, and no destructive overwrite/delete action
is exposed. Unused files remain available in the library.

The project's php.ini gives Symfony CLI uploads 10 MB per file and 12 MB per
request; production PHP/FPM and the web server must allow those sizes too.
Image validation remains 2 MB and 20 megapixels. The additive media migration
keeps existing records, collections, URLs, and references; apply migrations before
serving the updated application.

Each editor save and publication request carries its expected version. Fallback
forms and page-list actions also reject stale versions. Concurrent
changes return 409 instead of overwriting newer work. Conflicts stop autosave and
offer a local copy/reload path. Browser recovery is per account and content item.
Choose **Restore local draft** to review your browser copy with autosave paused.
**Review saved version** lets you compare it with the server's copy and return
to your local edits. **Save recovered draft** saves your choice and resumes autosave.
On shared devices, use separate browser profiles for private content. Unsupported
storage and failed saves are shown explicitly; keep the tab open or download a copy.

Existing plain-text pages are converted to paragraph documents when read. The
snapshot migration backfills already-published titles, URLs, and text. The development
database backup made before this change is `var/data_dev.before-block-editor.db`.

## Media workspace and image placement

Open **Media** in the admin sidebar to browse images, PDFs, and video links,
upload without creating a page, organize optional collections, and see saved uses.
The manager and editor picker share the same library UI and APIs.

Select a file to edit its library name and default alternative text/caption.
Names help organize the library; original filenames and URLs stay unchanged.
Defaults apply to new insertions, while existing page/post/gallery text remains
independent. Details show saved usages and whether the file is currently public.
Copying a private file link does not make it public.

In **Files**, choose **Select files** for bulk collection changes, archive/restore, or
**Create gallery** from up to twenty selected images. **Select visible** selects
only the items currently loaded. Archive hides files from new choices and keeps
their existing embeds, URLs and metadata intact; switch to **Archived** to restore
them. **Unused** lists files eligible for permanent deletion. **History only**
keeps files needed by previous revisions or active shared previews out of this
list. Check for links shared outside CMS89 before deleting files. Concurrent library
changes return a conflict instead of overwriting another editor's work.

Select or hover an editor image for left/center/right alignment controls.
Alignment is visible when the image is narrower than the content area. Choose
**Add caption**, or click an existing caption, to edit it below the image. Save
the caption, click outside to apply, or use Ctrl/Command+Enter; Escape cancels.
Caption changes support Undo. Captions, alternative text, size, and alignment
belong to each placement, so reusing an image keeps each page's context independent.

## Emoji while writing

Type a colon in page content to open native emoji suggestions. Continue with a
shortcode or keyword such as :smile, :thumbsup, :rocket or :party. Use Up/Down
and Enter/Tab, or click a suggestion. Escape keeps the typed text. Completing
an exact shortcode such as :rocket: also inserts its emoji; Undo restores the
literal shortcode. Inline formatting is preserved. The completion works inside
headings, lists, callouts and table cells, and stays inactive in code and links.

Emoji are saved as normal Unicode text, so previews and published pages need no
emoji service, image assets, or JavaScript. The native appearance depends on the
reader's operating system/font. Names, aliases and keywords are bundled from
the MIT-licensed Emoji Mart dataset; the data's license is retained in
frontend/editor/core/emoji-data.js. To refresh the committed compact catalog after
updating the development dependency, run:
node frontend/editor/core/generate-emoji-data.mjs

## Page title and date display

In the block editor, open **Page settings → Display**. **Show page title** and
**Show publication date** are independent per-page choices, including the homepage.
Turning both off removes the generated article header completely. The internal
title remains available for finding the page, menu destination labels, and the
browser tab; name a homepage “Home” even when its title is hidden.

The switches follow the same draft/publish workflow as content, including
autosave, local recovery, preview, and conflict protection. Save a draft and
**Publish / Update live page** to apply them publicly. Existing page titles/date
visibility are preserved by the migration; the selected homepage keeps its
previously hidden date. The plain-text fallback exposes the same choices.

## Blog

Open **Posts → Write a post** to use the same rich editor as pages. Posts support
autosave, local recovery, preview, reusable media, title/date display preferences,
an optional excerpt (up to 500 characters), approved public comments, and explicit publication. Leaving the
excerpt empty generates a short summary from the published body. Page and post
recovery keys are separate. Draft changes to titles, URLs, excerpts, documents,
and display settings stay private until **Publish / Update live post**.

The public archive is **/blog**, with 10 live posts per page, newest publication
first. Individual posts use **/blog/{slug}**. Change the Blog page's URL to move
all of them (see below). Empty archives have a neutral holding
state. Public views are server-rendered and do not load the editor bundle.
Publishing preserves the original publication date; unpublishing removes the post
from the archive, its URL, and menu destinations. Deleting requires confirmation,
CSRF protection, and the current version. Stale changes return 409.

In **Homepage & menu**, add the **Blog** destination to your menu, or choose a specific
post. The blog is not inserted into the menu automatically. Existing homepage and
page menu choices stay intact. Post slugs have their own namespace below the
Blog page's address.

Media shares the site library and optional collections. **Used in this post** filters
the picker to saved post usages; the Media manager links usages back to pages or
posts. Image access follows published references across both modules, so removing
one reference keeps an image public when another published page/post still uses it.

Regular **Users** sign in to the public homepage when sign-in began from a protected
admin URL. Signing in from a post’s comment section returns to that public post. They can sign out from the public header and cannot
enter the workspace, edit posts/pages, or browse unpublished media. Staff retain
their workspace sign-in flow. Administrators can create accounts, or enable verified public registration in
**Site settings**. Categories, tags and RSS are available for the blog.

## RSS subscriptions

The site feed at `/feed.xml` lists the 20 most recent published posts, newest
first. Readers can use **Subscribe via RSS** on the blog or choose **Copy feed URL**
and paste the address into a reader. The RSS link in the footer always opens
the site feed. No account is needed.

Each category and tag archive offers its own subscription, for example
`/blog/category/news/feed.xml` or `/blog/tag/energy/feed.xml`. These URLs follow
the blog address. Changing the address leaves the site feed at `/feed.xml`.

Items contain the published title, excerpt, article link, publication date,
site name as creator and a thumbnail when there is a featured image. Edits keep
the same item ID, even when the article address changes. Unpublishing removes
the item from the feed. Caches may serve the previous version for up to one
minute, and a reader may keep copies it already downloaded.

The public layout advertises the feeds automatically. Custom themes can use
`{{ slots.feedLink }}` in a custom footer or render the complete `{{ slots.footer }}`.

## Editable Blog page and homepage

The migration creates a published **Blog** page with the archive’s existing
introduction and hidden publication date. Find it in **Pages**, or use
**Posts → Edit blog page**. It is a real Content page: use the shared editor for
text, images, tables, and other rich blocks above the automatically paginated
post list. Saving changes the draft; **Publish / Update live page** changes the
public archive. Preview combines unsaved introductory content with live posts.

Choose this page under **Homepage & menu → Homepage** and save navigation to make the
blog appear at /. Pagination then uses /?page=2; /blog?page=2 temporarily
redirects to it with no-store. Post URLs stay /blog/{slug}. Existing legacy Blog
menu targets and real page references resolve to the same canonical location;
new destination choices offer the actual page once. While no homepage is chosen
at all, / already shows the published blog page once it has a published post,
with the same pagination, and /blog keeps its own address.

The page’s address is the blog’s address. Change its URL, for example to
**journal**, and publish: the archive moves to /journal, and posts, categories,
tags, series and search follow (/journal/{slug}, /journal/category/{slug}, and so
on). Old links redirect to the new address, and another page can take the old one.
The blog cannot move to an address another part of the site starts with, such as
/search. The page cannot be deleted accidentally.
You can unpublish it: its address becomes unavailable, its menu targets disappear,
and if it was the homepage, the site address shows a short welcome instead. Individual
published posts remain available at the same address; a new URL saved meanwhile takes
effect when you publish the page again. Hiding the title/date or publishing an empty
introduction is supported. All document blocks keep their position on paginated archive pages.

Content owns a nullable, immutable routeKey on feature pages and exposes only
published page snapshots across modules. A tagged PagePresentationProvider in
Blog renders the archive for blog.index; Content’s generic public controller
knows no Blog classes. Other modules can provide their own feature-page
presentation. The migration preserves ordinary pages and homepage/menu settings.
Downgrading retains edited page content; upgrading recognizes that Blog page
instead of creating a duplicate.

## Page composer

Use the existing page editor's Insert menu or slash commands to add Section,
Columns, Button, Link card and Embed. Content remains in the document and uses
the same autosave, recovery, patterns, preview and publication workflow.

- **Section:** group content, choose the theme's default/subtle/accent background,
  content/wide width and compact/normal/spacious spacing. Wide uses the space
  provided by the theme rather than forcing content outside its page frame.
- **Columns:** two equal, three equal, wide left or wide right. Columns stack on
  narrow screens and in narrow content areas. Reducing three columns to two
  keeps the removed column's content. Stack content removes the column layout
  while retaining its blocks; Ungroup section retains the section's content.
- **Button:** editable label, destination, primary/secondary style and alignment.
- **Link card:** an editable title, short description and destination.
- **Embed:** paste a Google Calendar embed URL, HelloAsso campaign/widget URL,
  OpenStreetMap export/embed URL or Mailchimp hosted signup link. You can also
  paste the provider’s iframe code; the editor extracts its URL and discards HTML. Unconfigured embeds remain private editor placeholders and are
  omitted on public pages. Editor Preview shows the provider and source link;
  published pages show the frame. Mailchimp uses its hosted signup page.
- **Blog posts:** several independent selections can coexist. Keep at most one
  paginated feed; fixed selections keep showing their latest matching posts when
  visitors navigate the paginated feed.

Open local block settings to adjust a block. Add content inside a section/column
and use its usual slash menu. Images, files, videos and galleries keep their media
library workflow inside columns; select media and use its local Details action.
Sections retain the existing page block drag handle.

Themes own colors, typography, page width, backgrounds and card/button treatment.
The composer stores semantic choices rather than arbitrary CSS, HTML or scripts.
Sections can contain columns; columns contain ordinary blocks. Containers do not
nest recursively.

## Blog posts block and featured images

The Blog post list is now a real **Blog posts** block in the page document. The
upgrade appends that block to both the existing draft and published Blog page,
retaining its content, draft privacy, list layout, and ten-post pagination. The
page version changes so a stale editor cannot silently overwrite the migration.

In a page, type **/blog** or use the Insert menu, select **Blog posts**, and move
it with the normal block grip. Put headings, images, calls to action, or other
blocks above and below it, including inside sections and columns. A page supports
up to ten feeds, with pagination enabled on at most one. Additional feeds start
with pagination off and retain independent category/tag filters and card layouts.
Deleting it removes the post list; a fixed list is no longer appended by the
template. Pages containing just the feed can also be published.

Select the block to configure **Grid / List**, two or three columns, 1–24 posts
to show, pagination, and image, excerpt, and publication-date visibility. New blocks default
to a three-column grid with nine posts. Pagination is on by default. Turn off
**Show pagination** for a latest-posts section: it shows only the selected number
of newest matching posts, with no page navigation. These settings belong to each
block, so a homepage can show a short selection while the Blog page stays paginated. Layout changes participate in Undo,
autosave, recovery, preview, and the normal draft/publication workflow.
The editor’s sample cards illustrate the layout; page Preview renders live
published posts. Public pages resolve the live query on the server and load no
editor framework. Ordinary pages can use the same block, including as a homepage.

Themes can offer their own card designs without changing the saved feed.
Some themes make the newest post larger, as a lead story. Each Blog posts block
offers **Card layout: Theme default / Equal cards**; choose Equal cards to keep
that block's cards the same size while another page uses the theme's lead
layout. This overrides only that block, without changing the theme default.

Enable **Show category tabs on the paginated feed** to let visitors switch among
categories in the same page. This setting applies to the paginated feed when
it has no fixed category. Tabs show categories with published posts that also
match the feed's tag filter. Use **All categories tab label** to supply a site-specific
label. Category and page are kept in the address, so links can be shared and still
work with JavaScript disabled.
Automatic category and tag archives continue to use the theme default.

Posts now have **Featured image** in Post settings. Choose/upload from the same
media library, enter alternative text, change the image, or remove it. The image
is separate from the body and supplies the article header and listing thumbnail.
An image block above the feed can serve as the Blog page’s own cover/header.
Featured-image choices are versioned draft/live snapshots: saved replacements
stay private until publication, and media visibility follows all live page/post
references rather than one placement.

Blog cards and headers request actual responsive 320/640/1280 WebP variants,
with lazy loading for cards and reserved image dimensions. Variants preserve
aspect ratio, avoid upscaling, retain transparency, and normalize JPEG EXIF
orientation. Very tall images are bounded to 4,096 pixels in height. The service
resizes before rotation to keep temporary image memory bounded. Valid images GD
cannot decode, such as animated WebP, fall back to the already-authorized original.
Originals stay unchanged. PHP GD and EXIF extensions are runtime requirements, declared in
Composer; no Node runtime or external image service is needed.

Derived files live outside the web root under var/image_variants_ENV. They are
rebuildable caches, written atomically under a Symfony Lock. Every variant
request rechecks the original asset’s current publication/editor permission
before serving a cached result, with private/no-store response policy. Clearing
a featured image does not remove public access if another live placement uses it.

## Revision history

**History** in each saved page/post editor lists the latest 50 snapshots. Compare
two versions or compare one against the current draft, including content, layout,
display settings, featured image, taxonomy and search/sharing metadata. Restoration
uses the current version check and creates a draft; published content stays live
until an editor publishes the restored version. Stale restores return a conflict.

Snapshots are recorded in the same transaction as content and media-reference
updates. The migration seeds an initial snapshot for existing pages and posts.
The independent History module discovers content adapters through a registry.
Content and Blog depend only on its recording contract.

## Categories, tags and filtered feeds

Use the **Categories** and **Tags** tabs in **Posts** to maintain site-wide terms, then assign them in post
settings. Terms use stable IDs; category/tag archives show published post
assignments only. Renames retain assignments. Used terms cannot be removed until
their draft/live assignments are cleared.

The **Blog posts** block can filter by a category, a tag, or both. Its layout and
other controls continue to work in pages and on the homepage. Assignments are
drafted independently of the live post and are published with it.

## Search and social sharing

Page and post settings include **Search & sharing**: search title/description,
social title/description/image and a noindex choice. Empty fields use the title,
summary and, for posts, featured image. Preview uses the unsaved settings;
public metadata uses only the live snapshot.

Public HTML includes canonical, Open Graph and Twitter metadata. The XML sitemap
at /sitemap.xml contains published, indexable content and canonical homepage
addresses; draft edits do not change its publication timestamp. A noindex choice
removes content from the sitemap and adds robots metadata. It does not restrict
access. Social images use the shared media library and follow draft/live access
rules.

## Reusable patterns

Use a block's hover grip and **Save as pattern**, or open **Patterns** in the
toolbar or slash menu and choose **Save selected blocks**. Selection saves whole
root blocks, preserving tables, lists and inline formatting. Search the library
and insert a pattern at the cursor; slash insertion is a single undoable action.

Patterns are shared among site editors. Each insertion creates an independent
copy. To revise a pattern, select the updated blocks and choose **Save selected
blocks**, then **Replace a saved pattern**. Confirm the updated blocks for future
insertions. To rename, preview or remove patterns, choose **Manage patterns** in
the editor's Patterns dialog. Custom block limits still apply, so a pattern cannot add
a second paginated feed or exceed the page’s block limits.

The Patterns module persists normalized document JSON and private media usage.
A pattern alone never grants public access to an image. The reusable editor
receives optional host callbacks; fetching, CSRF and the library dialog live in
the CMS adapter. Public pages continue to render on the server without editor JS.
