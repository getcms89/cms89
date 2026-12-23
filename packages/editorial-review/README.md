# Editorial review

[Download cms89-editorial-review.zip and its SHA-256 checksum](https://github.com/getcms89/editorial-review/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Enable **Editorial review** under **Extensions → Plugins**. It uses the provider,
model and API key saved in **Extensions → AI settings** and has no settings of its
own. The plugin starts disabled.

In the page or blog post editor, choose **Review draft**. CMS89 saves pending edits, then sends the saved title, body text and, for posts, excerpt to the configured provider. Reviews can take up to 60 seconds with Mistral Large (`mistral-large-latest` or `mistral-large-4`) and up to 25 seconds with other models. Each suggestion quotes the draft, describes the issue and offers a change or a question. The editor decides what to change.

The latest successful review is stored with the saved version. Requesting the same review again reuses it when the text and AI settings still match. Editing the draft makes earlier feedback out of date. Failed or incomplete checks can be retried. Saving, publishing and scheduling work independently of review and provider availability.

Disabling the plugin hides the editor action and stops new reviews. It preserves saved feedback. Deleting a page or post removes its feedback. Apply the Doctrine migration when deploying the package.

## About this repository

This plugin is part of [CMS89](https://github.com/getcms89/cms89), free software under the GNU General Public License v3.0 or later. It is developed in the CMS89 monorepo, in `packages/editorial-review`; this repository is a read-only copy for Composer, so send issues and pull requests to the monorepo.
