# Upgrading CMS89

## Registration in Site settings, account pages in your theme (0.3.0)

The **Registration** screen is gone from **Administration**. Opening or closing sign-ups is now the **Visitor accounts** card in **Site settings**, saved with the rest of the site settings. The choice itself is kept as it was.

Sign in, Create an account, the password-reset and verification-email screens, **My account** and **My comments** now render inside the active theme instead of the workspace design, so a dark theme stays dark. A theme that styled them through `.member-area`, `.member-form` or `.sign-in-card` should move to the classes listed in [Account pages](themes/README.md#account-pages). These pages also follow the site's language now, form fields and error messages included, so a French site no longer shows them partly in English.

1. In `config/packages/security.yaml`, delete the `access_control` line for `^/admin/settings/accounts`. The `^/admin/site` rule already protects Site settings.
2. Run `php bin/console assets:install` and clear the cache.

## The public site in its own language (0.3.0)

A site set to French in **Site settings** now shows French wherever visitors look: blog pages and post lists, pages, search, the comment section and its form, the contact form, dates, the image viewer, the account emails, the words the included themes write themselves and their ready-made sidebar and footer blocks. All of it lives in translation files, one per area, under `translations/`. English sites read as before, except that account emails now name the site instead of CMS89.

1. A theme you made keeps its own words in English until you translate them: pass them through `|trans` and add a `translations/fr.json`, as described in [Translations](themes/README.md#translations). The same file translates the text of the blocks in its theme.json areas.
2. A class of yours that implements `SiteIdentityProvider` adds `language(): string`, returning the site's language without building the whole identity.
3. Run `php bin/console assets:install` and clear the cache.

## One protection for every public form (0.3.0)

Comments, account sign-up, password reset and verification email requests, and the contact and classifieds forms now share one protection. Each gets a hidden anti-spam field, and the CAPTCHA plugin, when enabled, checks all of them instead of comments only. Sign-in is never checked.

Rate limits that counted each IP address, on these forms, directory ownership invitations and AI app registrations, now count each network: an IPv4 address, or an IPv6 /64, which one IPv6 host can send from in full. Nothing needs changing; counts kept before the upgrade expire with their window.

1. Update the CMS and its plugins together.
2. A theme or site template that renders one of these forms field by field must also render its protection group, above the submit button:

   ```twig
   {{ form_row(form.protection) }}
   ```

   Templates that call `form_rest()`, render the whole form with `form_widget()`, or end it with a plain `form_end()` already include it. The contact form's hidden field is now `contact[protection][reference]` instead of `contact[website]`.
3. Run `php bin/console assets:install` and clear the cache.

## Three included themes (0.2.0)

CMS89 now includes After Hours, Evergreen and Mosaic. Atlas, Editorial and Folio are gone. A site whose live theme was one of those three shows Evergreen after the upgrade, and **Appearance** says so: choose one of the included themes, or an uploaded one, and apply it.

The migrations in step 3 of the next section also add `theme_removals`, which remembers the included themes an administrator removed from Appearance. Nothing else is needed.

## AI assistants sign in (0.2.0)

AI assistants such as Claude now connect at `https://your-site/mcp` by having the editor sign in, instead of copying a token and a local command. Existing token connections keep working, over the same address or locally.

1. Add the `mcp` firewall before `main` in `config/packages/security.yaml`, and the `^/mcp` rule at the top of `access_control`:

   ```yaml
   security:
       firewalls:
           mcp:
               pattern: ^/mcp(?:/|$)
               stateless: true
               provider: cms_users
               access_token:
                   token_handler: Cms89\Cms\Mcp\Infrastructure\Security\ConnectionTokens
                   failure_handler: Cms89\Cms\Mcp\Infrastructure\Security\BearerChallenge
               entry_point: Cms89\Cms\Mcp\Infrastructure\Security\BearerChallenge
           # main: ...
       access_control:
           - { path: '^/mcp(?:/|$)', roles: ROLE_EDITOR }
           # the existing rules
   ```

   Without it, `/mcp` answers without asking anyone to sign in, and every tool refuses to run. **Extensions → AI connections** warns until the firewall is there.

2. Keep `config/routes/mcp.yaml` (the MCP bundle's recipe creates it), and make sure `config/packages/mcp.yaml` is gone.

3. Run the migrations and clear the cache:

   ```sh
   composer update "cms89/*"
   php bin/console doctrine:migrations:migrate --no-interaction
   php bin/console cache:clear --env=prod
   ```

4. Serve the site over HTTPS. Behind a proxy, set `SYMFONY_TRUSTED_PROXIES` so the site builds `https://` addresses; the AI connections page shows the address it will hand out.

## From the CMS89 application to the cms89/cms bundle (0.1.0)

Before 0.1.0, CMS89 was a Symfony application with its code in `App\`. It is now the `cms89/cms` bundle with the namespace `Cms89\Cms\`. Content, settings and uploads keep working, but the app around them changes.

1. Rebuild the app as in the [installation guide](README.md): require `cms89/cms` and your plugins, import the routes, and use the new `security.yaml`. Keep your `.env.local` and the whole `var/` folder: it holds the database (for SQLite), uploads, installed themes, plugin secrets and AI provider keys.

2. Doctrine records each migration by class name, and the CMS migrations moved from `App\Migrations` to `Cms89\Cms\Migrations`. Rename the records of the migrations your database already ran, then run the rest:

   ```sh
   php bin/console doctrine:migrations:list --no-ansi | grep -o 'App\\Migrations\\Version[0-9]*' | sort -u | while read -r old; do
     php bin/console doctrine:migrations:version "$old" --delete --no-interaction
     php bin/console doctrine:migrations:version "Cms89\\Cms\\Migrations\\${old##*\\}" --add --no-interaction
   done
   php bin/console doctrine:migrations:migrate --no-interaction
   ```

   `doctrine:migrations:status` should then report no new and no unavailable migrations, and `doctrine:schema:validate` should pass.

3. Rename what scripts and cron jobs call:

   | Before | Now |
   | --- | --- |
   | `app:admin:create` | `cms89:admin:create` |
   | `app:media:import-existing` | `cms89:media:import-existing` |
   | `cms:publish-due` | `cms89:publish-due` |
   | `theme:validate`, `theme:pack` | `cms89:theme:validate`, `cms89:theme:pack` |

4. Run `php bin/console assets:install` and clear the cache. Styles and scripts are now served from `/bundles/cms89cms/`.

5. AI settings now belong to CMS89 itself, in **Extensions → AI settings**, instead of the AI comment moderation plugin. The migrations above moved the provider, model and on/off switch there. API keys are files, not rows, so move them once:

   ```sh
   php bin/console cms89:ai:move-keys
   ```

   It moves the keys that AI comment moderation or editorial review saved into `var/ai-keys/<environment>`, reports each provider, and deletes the old copies. A key already saved in AI settings is kept. Then open AI settings to check the provider and model, and back up `var/ai-keys` with the rest of `var/`.

   AI comment moderation now checks new comments as soon as the plugin and AI are on. The extra "save the shared settings to confirm" step is gone.
