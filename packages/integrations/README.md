# CMS89 Integrations

[Download cms89-integrations.zip and its SHA-256 checksum](https://github.com/getcms89/integrations/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Install with Flex alongside CMS89 plugin API 1.
Install Symfony bundle assets. Configure **Extensions → Integrations**, enable
each desired service, and enable the plugin in **Plugins**. Purge cached HTML
whenever you change these settings.

- [Google Analytics](https://developers.google.com/tag-platform/gtagjs) takes a GA4 measurement ID.
- [Matomo](https://developer.matomo.org/guides/tracking-javascript-guide) takes a site ID and HTTPS installation URL. Pin that exact base URL in
  the server environment as CMS89_MATOMO_URL before enabling it. This server
  supplies executable JavaScript. Only authorize a trusted installation.
- [Plausible](https://plausible.io/docs/plausible-script) takes the HTTPS script URL from the cloud installation snippet,
  for example https://plausible.io/js/pa-EXAMPLE.js.

Each integration follows the site's Analytics policy by default. Install and enable `cms89/consent` to run optional scripts. The default policy
waits for permission. Clearing the provider's consent option
makes the provider load regardless of visitor choices. These scripts operate
on anonymous public pages, posts and blog archives. Data goes to each provider.
No native Analytics installation is required, and no external statistics are
imported into CMS89. Only enable services you trust. Check your privacy notices,
browser policy and any provider-specific cookies and settings before publishing.
