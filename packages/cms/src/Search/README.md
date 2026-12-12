# Site-wide search

The public search screen is /search/results. Its GET parameters are q (a literal
phrase up to 100 characters), type (all or a registered type), and page. Pages and
blog posts supply published read models. Draft edits and unpublished former
snapshots never participate. Results are noindex; a content noindex preference
does not restrict public access or internal discovery.

Owners can add Search the site from Navigation's destinations, or place the
site.search block in a theme area that allows it. Existing blog.search blocks
and /blog/search/results keep their post-only behavior. Bundled theme defaults
now use site.search, while saved placements stay unchanged.

Title matches come first, followed by most recent publication and stable type/id
ties. Ten results appear on each page. The result window is capped at 1,000 pages;
larger result sets invite a more specific query or content filter. Providers
select only scalar public metadata and a short excerpt, not document JSON.

Results use a published page description or post excerpt for title matches and
when the summary contains the query. Otherwise the snippet follows the matching
paragraph, omitting unrelated blocks such as neighbouring image descriptions.
Published plain text includes alternative text, so a direct match inside that
text remains searchable. Excerpts are capped at 240 characters. The template
highlights literal matches in titles and excerpts while escaping every segment.

## Additional searchable modules

Implement Contracts/SearchProvider and tag the service app.search_provider.
Declare a unique type and readable filter label. Return SearchBatch(items,total)
for the first requested limit, ordered by score/date/id descending. Use title
match score 1, body/excerpt-only score 0, UTC Y-m-d H:i:s dates and canonical local
URLs. Respect live publication rules in the owning module. The registry merges
providers, applies a consistent result window, and renders escaped text.

The Search module does not load Content or Blog entities, own their schemas, or
perform cross-module ORM joins. Each module's Infrastructure/Search provider
owns its DBAL snapshot query. SQLite matching folds Unicode and normalizes
whitespace consistently; SQL wildcards in user queries remain literal.

Tests cover service calls and in-memory provider queries independently, plus
HTTP results, filters, pagination, all themes, shared theme blocks, menu targets,
malformed inputs and the old blog-only search route.
