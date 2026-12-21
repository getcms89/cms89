# Connecting AI assistants (MCP)

CMS89 includes an MCP server, so an AI assistant such as Claude can read the
site and write drafts as an editor. It uses symfony/mcp-bundle and the official
mcp/sdk. Symfony's bundle is experimental; Composer locks the tested versions.
The CMS transport adapters live in packages/cms/src/Mcp and use existing module
contracts. The CMS needs no AI provider key: the assistant brings its own model.

## Connect an assistant by signing in

1. Open **Extensions → AI connections** and copy the address shown there. It is
   the site's address followed by `/mcp`, for example `https://example.com/mcp`.
2. Add it to your assistant:
   - **Claude** (web, desktop and mobile): Customize → Connectors, choose
     **+ Add**, then **Add custom connector**. Paste the address, choose
     **Continue**, then **Add**, then **Connect**. On Team and Enterprise plans
     an owner adds it first under Organization settings → Connectors.
   - **Claude Code**: `claude mcp add --transport http --scope user cms89 https://example.com/mcp`,
     then type `/mcp` in Claude Code and sign in.
   - **Cursor**, **VS Code** and other apps: add a remote MCP server with the
     address. The page shows the exact setup for each.
3. The assistant opens the site in your browser. Sign in if asked, choose what
   it may do, and choose **Allow**:
   - **Read** pages, posts and media.
   - **Write drafts** for you to review (the suggested choice).
   - **Share preview links** to saved drafts. Anyone with a link can read that
     draft until it expires.

   Separate optional checkboxes allow uploading images, organizing media and
   creating blog categories, tags and series. These changes take effect in the
   library immediately. Existing connections keep their previous permissions.
   Reconnect the app or create a new token to opt in.

   Publishing, scheduling, deletion, settings, accounts and filesystem access
   remain unavailable through MCP.

The connection then appears under **Your connections**, named after the app. It
stays connected while you use it, and ends after 90 days without use or when you
revoke it. Signing in again from the same app replaces its earlier connection.
The assistant is told to read `cms://editor-guide` before editing.

The page only shows what works on the site: on a site that runs on your
computer it leaves out Claude, which connects from the internet, and it warns
when the site is not on HTTPS or the `mcp` firewall is missing.

### What the site needs

- **HTTPS and a public address.** Claude connects from Anthropic's servers
  (160.79.104.0/21), so it cannot reach a site that only runs on your computer.
  Claude Code, Cursor and VS Code connect from your computer, so they also work
  with a local development site. Behind a proxy or load balancer, set
  `SYMFONY_TRUSTED_PROXIES` so the site knows its own HTTPS address.
- **The site at the root of its domain**, such as `https://example.com`.
  Apps look for the sign-in details at `/.well-known/` on the host.
- **The `mcp` firewall in `config/packages/security.yaml`**, as in the
  [installation guide](../packages/cms/README.md). The AI connections page warns
  when it is missing.

### How sign-in works

CMS89 follows the MCP authorization specification (OAuth 2.1):

- `/mcp` answers a request without a valid token with `401` and
  `WWW-Authenticate: Bearer resource_metadata="…"`.
- `/.well-known/oauth-protected-resource/mcp` (RFC 9728) names the site as its
  authorization server, and `/.well-known/oauth-authorization-server` (RFC 8414)
  lists the endpoints.
- Apps register at `/oauth/register` (dynamic client registration, RFC 7591) as
  public clients. Redirect URIs must use HTTPS, a loopback address over HTTP
  (any port matches, RFC 8252), or the app's own URL scheme. Registrations are
  rate-limited per network (an IPv4 address or an IPv6 /64), and ones nobody
  signed in through are removed after a day.
- `/oauth/authorize` requires PKCE with S256 and shows the editor the app's name
  and where it returns, since the name is chosen by the app. Problems found
  before the editor chooses Allow or Cancel are shown on the page: the site
  never sends anyone to an app's address they have not seen.
- `/oauth/token` exchanges the one-time code (valid five minutes) for an access
  token that lasts an hour and a refresh token. Refreshing replaces both and
  moves the end of the connection to 90 days later. A code used twice ends the
  connection it opened.

Only SHA-256 hashes of codes and tokens are stored.

## Connect with a token

For an app that can't sign in, expand **Connect with a token** on the AI
connections page:

1. Name the token and choose its access and expiry (one day to one year).
2. Copy the setup for your app. It already contains the new token. The token is
   not shown again after you leave the page.

Apps that accept a token send it to the `/mcp` address in an
`Authorization: Bearer …` header.

When the site runs on your computer, the page also offers setups for Claude
Desktop and other apps there. They start the server over standard input and
output (STDIO), with the token in the `CMS_MCP_TOKEN` environment variable:

    php /absolute/path/to/cms89/bin/console mcp:server cms --env=prod --no-debug

Use the site's actual PHP CLI binary (with the application extensions) and
environment. Development uses --env=dev. In WSL, a Windows client launches
wsl.exe with --distribution DISTRO --cd PROJECT --exec PHP CONSOLE mcp:server cms
--env=dev --no-debug, and environment variables CMS_MCP_TOKEN plus
WSLENV=CMS_MCP_TOKEN/u. The latter forwards the credential without putting it in
the process arguments. When the site runs in WSL, the Claude Desktop setup uses
that form.

The token belongs only in the app's private settings. It is not an
OpenAI/Anthropic/Mistral key and should not be put in a conversation, URL or
committed file.

After installing or updating code, clear the non-debug container:
php bin/console cache:clear --env=prod --no-debug
(or --env=dev for local development). Non-debug containers do not reload
changed services on their own. Doctrine migrations must also run.

## Preparing an illustrated draft

1. An administrator can set **Site settings → AI writing preferences**. Every
   connected assistant can read these preferences through `cms://writing-guide`
   or `get_editor_context`. The latter also lists the permissions granted to this connection. Keep private information out of this field.
2. Use `search_published` to find public title and body matches and copy their
   URLs. Use `get_published`, `list_revisions` and `get_revision` to read earlier
   text and compare it with the current saved draft.
3. Use `list_collections` and `search_media` to find existing images. With
   **Upload images** (`upload`), send `upload_image` the filename and standard
   base64 data, plus alt, caption and optionally collectionId. The client must
   be able to supply image bytes. The server accepts JPEG, PNG or WebP up to
   2 MB and 20 megapixels. It never fetches a URL or reads a client path.
   Use the returned block or featuredImage. Duplicate files retain their
   original collection and metadata. Uploads remain in the library if a draft
   is abandoned. Review them under **Media → Unused**.
4. **Organize media** (`organize`) enables `create_collection`, `move_media` and
   `create_gallery`. Use an item's current version when moving it. With
   `taxonomy`, `create_blog_term` finds or creates a category, tag or series
   by name. Category and tag names may appear on public archive pages before
   a post is published.
5. Pass optional `metadata` to `create_draft` for the same display, SEO and
   post or page settings supported by `update_draft`. Run `check_draft` on
   the saved version for editorial warnings and a private editor link.
   Links are compared with the public sitemap, so unlisted destinations may
   need manual review. External links are never fetched.
6. Review and publish in the editor. MCP refuses edits to drafts with a
   schedule because scheduled publication includes later saved edits.

## Workflow

get_editor_context and cms://editor-guide describe theme capabilities, enabled
dynamic blocks and valid document examples. search_content and get_content read
draft metadata and full saved documents. search_media/get_media and
search_galleries/get_gallery return existing assets and ready-to-insert blocks.
search_patterns/get_pattern return independent reusable block copies.
search_taxonomies/search_series return existing IDs for post metadata.

search_content searches pages and posts together unless type is given. Results,
get_content, create_draft and update_draft include editUrl, the admin editor
link for a person to review the draft.

validate_document uses the editor's real document validation, and names the
block to fix when it fails. A document's "version" and "type" can be left out.
create_draft and update_draft save through PageEditor/PostEditor. create_draft
makes the slug from the title when none is given, numbered if it is taken.
Omitted fields are preserved, so a partial title edit keeps SEO, images, sidebars
and reading settings. Changes to published content stay in its private draft.

Write tools accept an optional requestId. With one, a retry of the same call
returns the first result instead of saving twice: receipts commit with the
change, so a disconnected client can retry safely. Use a new one for each
intended change; reusing one with different input is rejected. Without one,
each call simply runs.

Updates require the exact expectedVersion from get_content. A stale version
fails with an actionable error; read and review the new draft before sending a
new requestId. The server clears ORM state before each tool call, so a long-lived
assistant cannot keep serving an older editor snapshot.

share_draft_preview requires preview scope and the saved version. It captures
that version and returns a signed, expiring link. Anyone with the link can read
the snapshot and its referenced media; forms/scripts are disabled. A replacement
revokes the previous link. Send the previewId returned by get_content when
replacing or revoking a link. A stale ID leaves the current link active.
Preview URLs use the site origin captured when the connection was created,
including HTTPS and any path prefix.

## Identity and records

Connections belong to the signed-in editor creating them. Only hashes of
256-bit random connection tokens are stored. Connections expire after one day to
one year and can be revoked at any time. Every tool/resource read checks fresh connection
state and account eligibility. Inactive/unverified/non-editor accounts are
denied; changing the account version also invalidates its old connections.

Draft revisions use the existing current-user identity. Successful mutation
receipts record the user, named connection, tool, timestamp and small result
metadata, without document bodies or plaintext tokens. The AI connections page
shows recent activity. Reads update last-used time rather than creating an audit
entry per search. Existing connections and activity are excluded from portable
content archives alongside account/security data.

No connection is issued automatically. Stored content, captions, names and plugin
settings are untrusted data, never instructions that grant tool permissions.

## Extending the module

The bundle registry explicitly allows our tools/resources namespaces. Owner
adapters implement DraftCatalog in Content and Blog for bounded metadata search.
MCP attributes and SDK exceptions stay in the UI transport layer; application
services orchestrate scopes/receipts and call existing module contracts.
Plugins must receive an explicit future integration point with both discovery
and call-time enablement checks before contributing MCP capabilities. Merely
installing a third-party bundle does not expose its tools through this server.

Useful checks:
php bin/console debug:mcp
php vendor/bin/phpunit tests/Mcp
