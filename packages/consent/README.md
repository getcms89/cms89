# CMS89 Consent Manager

Consent Manager is a Symfony bundle for CMS89 plugin API 4.4. It works with
Analytics, Integrations, Custom Scripts and other PublicScriptProvider plugins.
No analytics service or geolocation service is required.

## Installation and upgrades

Install the bundle through Symfony Flex and install its public assets.

```sh
composer require cms89/consent
php bin/console assets:install public
```

For a new site, enable **Extensions → Plugins → Consent Manager**. Configure it
from the same plugin list. For an existing site that used the built-in banner,
include this package in the same deployment as the core upgrade and run
`php bin/console cms89:consent:migrate` before switching traffic. The command
enables opt-in only if optional scripts are configured and the plugin has never
been configured. It leaves previously disabled installations alone. Existing
plugin settings storage is sufficient. There is no new database table.

Old choices use the same site path, manifest hash and browser storage key.
Changes to the active scripts require a new choice. Older grants without an
expiry start their first renewal period on upgrade. Advanced visitor IDs keep
their existing expiry or a shorter configured limit. Previously declined tools
stay blocked when permission for another category expires.

## Configuration

- **Opt-in** waits for a decision. This is the default.
- **Opt-out** starts optional tools on a first visit and displays a notice.
- **No banner** uses the same automatic behavior and leaves a **Privacy
  settings** control in the footer. A failed save can still show a warning.

A saved choice takes precedence over automatic defaults. Automatic activation
does not create a CMS89 visitor ID. Only an explicit grant can do that.
Third-party scripts have their own storage behavior. Choose the policy for
your site and providers before enabling them.

Uncheck **Analytics**, **Functional** or **Advertising** to omit those scripts
altogether. Essential scripts and independent Basic counting are unaffected.
With no active optional categories, there is no banner or footer control.
Only enabled categories appear. A single category gets direct actions, and
several categories get a **Customize** screen. Site owners can set a top or
bottom position, match the site or force a light or dark palette, add a short
message, and link a site path or HTTPS privacy policy.

Positive grants last for the selected duration or the shortest limit requested
by a tool. A refusal has no automatic renewal. The footer lets visitors change
it. Clearing site data removes the stored choice. Revocation can reload a page
to stop previously activated scripts. It cannot delete data already sent to a
service.

## Regional overrides

Enter two-letter country codes such as `FR, BE` in at most one rule per country.
A recognized country without an override uses the default. If rules are configured
and the server provides no recognized country, Consent Manager uses opt-in.
The country comes only from the web server's `GEOIP_COUNTRY_CODE` variable.
CMS89 does not perform an IP lookup or trust a visitor-supplied country header.

Regional responses use private, no-store caching. Configure any upstream HTML
cache to honor this, and purge cached pages when installing, disabling, changing
policy or editing optional scripts.

## Integrating a plugin

Declare each optional tool through PublicScriptProvider with its category.
Use `marketing` for ads. Delay network requests, embedded frames and tracking
until the category is allowed. Check `window.cms89Privacy?.allows(category)`
before delayed work and stop on `cms89:withdraw`. See the
[CMS89 plugin API](https://github.com/getcms89/cms89/tree/main/packages/cms/src/Plugins)
for script disclosures and placement.
