# CAPTCHA

[Download cms89-captcha.zip and its SHA-256 checksum](https://github.com/getcms89/captcha/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Optional Cloudflare Turnstile verification for every public form: comments,
account sign-up, password reset and verification email requests, and the forms
of plugins such as Contact form and Classifieds. Sign-in is never checked, so a
broken setup cannot lock anyone out of their account. It adds to the CMS's own
hidden anti-spam field and comment rate limits, which stay active without it.

## Setup

1. Create a managed widget in Cloudflare Turnstile for the site's hostnames.
2. Open **Plugins → CAPTCHA** and save the public site key, allowed hostnames
   (one per line, without a scheme/path/port), and secret key.
3. Open **Test saved configuration** and complete its challenge while disabled.
   This validates the saved secret and hostname without sending any form.
4. Enable **CAPTCHA** from Plugins, then try a comment or a contact message.
   It cannot be enabled before setup is complete.

The secret is encrypted in Symfony's SodiumVault under
`var/plugin-secrets/<environment>/captcha`, outside the web root and database.
Back up that directory securely with the database. Blank secret input preserves
the saved value. Disable the plugin before removing required settings. Disabling
preserves its settings and secret, and changes nothing already sent.

Secret replacement and removal advance the plugin settings version through a
nonsecret revision counter. Older settings and test forms are rejected instead
of overwriting a newer key or claiming to test an outdated configuration.

The check is a `Forms\Contracts\PublicFormProtection`, so it reaches every form
marked with the `public_form` option, including those of plugins written later.
It runs after the form's own fields and the CMS's hidden field pass, so an
incomplete or obviously automated submission makes no provider request. A
disabled plugin renders no widget and makes no verification request. If an
enabled plugin loses its required configuration or the provider is unavailable,
public forms stay blocked with what visitors wrote preserved. A form opened
before the administrator disabled the plugin can still be sent; its obsolete
token is ignored.

The widget and its messages follow the site's language. English and French are
included, in the `captcha` translation domain.

## Validation and assets

The browser loads Cloudflare's exact script URL only on a protected form.
The server makes a bounded HTTPS request using a non-traceable Symfony client.
It sends only the token and secret, never what visitors wrote, usernames, emails or IPs.
Cloudflare's result must contain boolean success, an explicitly allowed hostname,
and the form's own action: its `public_form` purpose, such as `comment`,
`contact` or `register`, or `captcha_test` for the settings test. A token solved
on one form is refused by every other. Tokens are single use and expire after
five minutes. Verification runs before a form's own rate limits, so a network
whose tokens Cloudflare refuses 30 times in 10 minutes (the
`cms89_captcha_verification` rate limiter) gets its forms refused without a
request until the window moves on. A network is an IPv4 address or an IPv6
/64. Checks that pass never count, so a busy shared network is not held back,
and a missing token is refused without a request and does not count either.
Nor do checks Cloudflare cannot answer: an outage holds no network back once
it ends.
No client-side checkbox alone is trusted. The public module handles blocked
scripts, error/expiry callbacks, explicit retry, and browser back/forward-cache
restoration without retaining a spent token.

Assets are plain CSS and JavaScript installed with `bin/console assets:install`;
no Node process is needed at runtime. Strict CSP deployments must allow
`https://challenges.cloudflare.com` for the provider's script and frames, following
Cloudflare's current CSP guidance. Do not proxy or cache its API script.

## Local testing

Cloudflare's documented dummy site/secret pairs work in `dev` and `test` only.
For example, the public site key `1x00000000000000000000AA` and secret
`1x0000000000000000000000000000000AA` always pass. Add `localhost` or `127.0.0.1`
to this plugin's allowed hostnames for local use. Dummy validation returns
`example.com` without an action; that exception is allowed only for an exact
documented dummy pair locally. Production and other environments reject dummy
keys. A database promoted from development remains readable so administrators
can replace them before enabling.

Automated service/HTTP tests use MockHttpClient and the browser tests use a local
provider adapter. They never solve a real challenge or send data to Cloudflare.

References:
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
- https://developers.cloudflare.com/turnstile/troubleshooting/testing/
- https://developers.cloudflare.com/turnstile/reference/content-security-policy/

The CAPTCHA package requires cms89/plugin-api ^1.0, which provides the public form protection and activation-readiness contracts.

## About this repository

This plugin is part of [CMS89](https://github.com/getcms89/cms89), free software under the GNU General Public License v3.0 or later. It is developed in the CMS89 monorepo, in `packages/captcha`; this repository is a read-only copy for Composer, so send issues and pull requests to the monorepo.
