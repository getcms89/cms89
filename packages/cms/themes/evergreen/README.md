# Evergreen

A personal journal: a compact identity and navigation, warm paper, quiet reading pages, and open story cards. Grid feeds keep equal cards; list feeds place compact thumbnails beside the writing.

## Layout and shared content

Manage reusable sidebar arrangements and their site-wide assignments in
**Appearance > Site sidebars**. Set a default for pages, posts and blog archives;
the homepage can have its own assignment. Most pages simply follow these rules.
Editing a shared arrangement updates every location that uses it.

Save edits to preview them, then **Publish sidebar changes**. This publishes the
sidebar blocks and assignments without activating another theme, applying
unrelated design drafts, or publishing page content. The workspace stays open.

Choose **Theme layout** to retain this theme's authored layout settings. An
explicit default-area or named-sidebar assignment enables that sidebar even when
the fallback layout is content only. **No sidebar** hides it. The theme still
decides placement, allowed block types and limits.

For a rare exception, expand **Override for this page** in the page editor.
That choice publishes with the page; **Reset to site default** returns it to the
shared rules. Sidebar content remains shared and is edited in Appearance.

Main sidebar accepts recent posts, search, categories and custom rich content.
Post details and discussion remain part of the post template; choosing No sidebar
moves date and topics into the article instead of hiding them.

## Components from everyday sections

Nothing here needs a special block or setting. Evergreen recognises patterns
written with the normal section, column and text tools, and leaves anything else
as written:

- **Introduction.** A page's first **Accent** section with columns becomes an open
  welcome on a soft green wash: the text beside its photo. An unsized photo gets
  a cropped 4:3 frame; a sized photo alone in its column becomes a round portrait
  in a thin green ring, shown first on phones. Two equal columns lean toward the
  text, on whichever side the photo sits; other column layouts keep their own
  proportions.
- **Label.** A first paragraph holding only **Gray** text becomes a small pill
  with a leaf, such as "Experience" or "01". Center or right-align the paragraph
  and the pill moves with it.
- **Headline marker.** A colored phrase inside a heading gets a soft highlighter
  stroke beneath it.
- **Cards.** A **Three equal columns** row of text (no images, galleries, videos or
  embeds) becomes three white cards.
- **Skill tile.** A paragraph that starts with bold text, then a line break
  (Shift+Enter), then **Gray** text becomes a small tile: "**Backend**" over "Go,
  PHP, PostgreSQL".
- **Timeline.** A **Wide right column** row whose left column holds only **Gray**
  paragraphs (the dates, then optionally a place) is one stop on a timeline: the
  dates in a chip with a calendar icon, the place beside a pin, and the story in
  a white card on a line, with leaf bullets and a last **Gray** paragraph shown as
  a footer with a tag icon. The first stop after a heading gets a filled dot.
  Divider lines between stops are hidden. Long dates wrap inside their column,
  and on narrow screens the dates sit above each card.
- **Call to action.** When the last section of a page has the **Subtle** or
  **Accent** tone and contains a button, it becomes a deep green band with white
  text and buttons. A pale accent is deepened so the white text stays readable,
  and cards, tiles or timeline stops placed in the band take its colors.
- **Buttons.** Buttons placed one after another share a row, and a button to
  another site shows a small arrow (links to this site's own pages do not, even
  written as a full address).

## Menu and footer

On phones the navigation folds behind a labelled **Menu** button. Every page
ends on a footer band with the site name and tagline, the contact email and
social links from **Settings > Site identity** as buttons, **Back to top**, and
the sign-in link. Breadcrumbs replace the separate back link wherever they are
shown.

## Useful design controls

The palette, reading typeface, content width and corner treatment belong to this
theme. Post settings also control categories/tags and the conversation shortcut.
Title and publication-date visibility remain page/post settings.

The theme styles rich headings and marks, lists, checklists, quotes, code,
callouts, tables, image captions, search, pagination, comments and nested menus.
Featured headers use a cropped frame, capped at 420px on larger screens and
260px on phones, so readers reach the article quickly. Inline image alignment,
size, rotation, flipping and captions stay attached to their placements. List/grid
layouts and column settings remain controlled by each Blog posts block.

Menus and columns adapt to narrow screens, keyboard focus stays visible, and
touch controls keep generous targets. Authored text colors and highlights remain
part of the content.

## Authoring

This is a standalone CMS89 theme API 1 package. Its manifest declares its
templates, settings, areas and sidebar contexts; CSS contains the
presentation. Copy the folder, choose a different id/name, and use cms89:theme:pack to
produce an uploadable ZIP. See themes/README.md in the application for contracts.

