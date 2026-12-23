# AI comment moderation

[Download cms89-ai-moderation.zip and its SHA-256 checksum](https://github.com/getcms89/ai-moderation/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

A CMS89 plugin API 1 Symfony bundle for comment classification using
OpenAI, Anthropic or Mistral through Symfony AI.

## Configure

Choose the provider and model, save the API key and turn on AI in **Extensions → AI
settings**: CMS89 keeps them for every AI feature, and this plugin has no provider or
key of its own. Then enable **AI comment moderation** in **Plugins** and open its
settings to set the rules and processing mode. **Flagged comments** offers two actions.

- **Keep current status and flag for review** (default): published comments remain
  visible, and pending comments remain hidden.
- **Move to Pending for review**: flagged published comments become Pending and
  are hidden until a moderator approves them. Pending comments stay Pending.

Human moderation decisions are preserved. Changes apply to future checks; run a
fresh check explicitly to reassess an existing comment with a changed policy.
With background processing and immediate publication, content can be visible
until its assessment finishes.

Comments settings are independent of the plugin: require administrator approval
(default) or publish immediately. AI reviews has Needs review, Failed checks and
All checks views. Moderators can approve, move to Pending, mark spam or trash
directly in the queue. These decisions also close the AI review while preserving
its explanation. Keep published confirms a visible comment without hiding it.
The plugin's own automatic hold keeps the flag open for a human decision.

Provider details, Retry check and Mark reviewed are under Details. Mark reviewed
closes only the AI review; it does not approve a Pending comment. All checks
retains completed reviews and checks for spam, trashed or deleted comments.
These unavailable comments do not appear in Needs review or its attention badges.

The model receives site rules and comment text, never private account fields.
Comment text is untrusted input, no tools are enabled, and structured responses
are validated in PHP. Invalid, refused, truncated or failed checks do not become
clear assessments. Provider requests can take up to 45 seconds with Mistral Large
(`mistral-large-latest` or `mistral-large-4`) and up to 25 seconds with other
models. The site is limited to 1,000 review attempts per hour.

## Processing modes

Choose **Run checks** in the plugin settings:

- **During the request (no worker)** is the default for new sites. It saves the
  comment first, then checks it before sending the HTTP response. No worker or
  scheduled task is needed. Submission and manual retry requests wait for the
  provider to respond or time out. Provider failures remain visible in AI reviews
  and can be retried manually; there are no automatic retries in this mode.
- **In the background (worker)** returns comment submission promptly. A PHP worker
  processes the durable database queue, with two automatic retries and a failed
  transport. Sites that saved their settings before this choice existed keep it.

In request mode, an interrupted PHP request can leave an assessment queued or
checking. Retry it in AI reviews. When changing modes, retry an existing assessment
to schedule a fresh check with the new settings. Background jobs already stored in
the queue are preserved; their outdated generation/settings prevent stale actions.
Request processing requires an HTTP request; command-line callers should use
background processing.

For background mode, run a supervised PHP worker:

~~~sh
php bin/console messenger:consume ai_moderation --time-limit=3600 --memory-limit=128M
~~~

Apply migrations before enabling. In background mode, an assessment and its job
are written in the same comment transaction. Request mode runs only after the
comment transaction has committed, on the main kernel.response event after the
session is saved. Provider calls never run inside database transactions. Locks,
attempt generations and persisted versions prevent duplicate checks and late
results from overriding human actions or newer settings. A failed check never
changes the configured publication policy or becomes an approval.

## Credential storage

API keys are saved in AI settings, in CMS89's encrypted vault at
`var/ai-keys/<environment>`; see the administration guide. The plugin reads the
key through `Cms89\Cms\Ai\Contracts\AiSettings` only when it calls the provider,
and never stores or shows it. Provider calls use a private, untraced HTTP client.
OpenAI requests set store=false; this does not alter the provider's separate
retention policies.

Disabling AI comment moderation stops new automatic comment checks. Turning AI off
in AI settings, or changing its provider or model, stops all server-side AI checks
and invalidates their in-flight results.
Keys, settings, comments and assessments are preserved. Re-enable and explicitly
retry skipped or failed checks as needed.

## Integration

The bundle implements PluginBundle/PluginProvider and listens to public
CommentSubmitted events. Event listeners schedule work without making provider
calls. Checks run after commit in either mode. CommentModeration supplies safe
snapshots and version-checked hold actions. CommentReviewActions exposes native
human moderation
without importing Blog entities or services into the plugin. Review decisions
check both assessment and comment versions in one transaction, and stay in the
current queue after submission. Public author/post context is loaded in batches;
private account fields are excluded. CommentReviewProvider contributes data-only
review summaries; Blog never imports plugin classes. All provider libraries and
storage belong to this package. The plugin's assessment migration remains installed
while disabled.

Tests use Symfony HTTP mocks, HTTP requests and isolated SQLite databases. A real
provider/key is not required to verify lifecycle, queue rollback, classification
contracts, credential masking or concurrency behavior.

The ReviewQueue service supplies both actionable list views and attention counts,
using CommentReviewAvailability rather than joining another module's private
tables. Candidate IDs are streamed and checked in batches of 500; no complete
comment documents or account details are loaded just to count them.

## About this repository

This plugin is part of [CMS89](https://github.com/getcms89/cms89), free software under the GNU General Public License v3.0 or later. It is developed in the CMS89 monorepo, in `packages/ai-moderation`; this repository is a read-only copy for Composer, so send issues and pull requests to the monorepo.
