# Page counts and privacy

Hybrid and independent Basic count visible public pages and posts before a visitor
answers any optional consent prompt. Use **Basic · follow Consent Manager** with
the opt-in policy if you need permission for every view. Check regional overrides.
You can also leave Analytics disabled while you review the site.

## What happens in Hybrid

| Visitor action | Page total | Optional reports |
| --- | --- | --- |
| Opens a visible page with no saved choice | One view | None |
| Declines optional analytics | Same view | None |
| Allows analytics on that page | Same view | Current page only, after the count succeeds and a browser ID is saved |
| Withdraws optional permission | Count stays | Further measurement stops and Consent Manager removes the ID |
| Stops CMS89 Analytics | Existing totals stay | Future counts and details stop on this browser |
| Resumes counting | Starts on next page | Still requires an explicit grant |

The page counter posts the content type and ID to the same site. It sends no
cookies, referrer, campaign, visitor ID or request body. The server sees ordinary
network information such as IP and browser headers and filters common bots.
Analytics stores the content type, ID, site date and exact daily total. Reloads
can add views. The date returned to the browser is common to all readers.
It cannot reconstruct earlier visits. A forced consent reload uses a one-time
marker in browser history to skip the second count where history access permits.
It contains the counting endpoint and any unused site date for that page so
granting analytics while declining another tool can still measure the current view.

Only the optional visit request uses a random browser ID. After permission,
the browser generates a fresh random key per document for the optional visit
and reading sample. To ignore duplicates the server keeps a digest scoped to
that page and day, the day and whether a sample arrived. Daily pruning removes
these receipts after the following site day, even with unlimited retention.
The server keeps a keyed hash of the browser ID with session activity for
up to 90 site days when pruning runs daily.
See [collection settings](README.md#collection-settings) for the additional
metrics. Automatic policies alone never enable these Hybrid details.

## Give visitors a way to object

Link to a real public page with the fragment `#cms89-page-counts`, for example
`/about#cms89-page-counts`. Test the link while signed out. The control appears
in Privacy settings when available and in the footer area otherwise. The
preference is independent of permission for other tools. To withdraw a grant
and remove the optional ID, also decline analytics in Privacy settings.

An objection stores `1` under `cms89.counts.off:<site base path>` in local
storage until the visitor resumes or clears site data. A failed write can limit
the choice to the current tab using session storage. If storage cannot be read,
counting pauses. A saved objection applies across collection modes.

## France deployment checklist

An exemption from prior consent depends on the configuration and actual use.
This guide does not establish eligibility. Review the [CNIL guidance on audience
measurement](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience)
and retain a completed [CNIL self-assessment](https://www.cnil.fr/sites/default/files/2025-07/outil_d_auto-evaluation_mesure_d_audience.pdf)
for your deployment.

- Limit independent measurement to the publisher's own audience statistics.
  Keep it separate from advertising, customer accounts, cross-site tracking and
  individual browsing histories. Check access by staff, processors and third parties.
- **Assess small counts.** CMS89 displays exact totals even for one page on one
  day. The self-assessment suggests rounding to tens or justifying anonymity by
  other means. Check combinations of titles, dates, filters and other available
  data. If a reader can be identified, use opt-in while addressing the risk.
- Document the purpose and legal basis for any personal data processing.
  Explain the counts and provide an accessible objection link. See the
  [CNIL FAQ, questions 9 and 10](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ).
- Review web server and CDN logs, request headers, backups, access controls,
  processor agreements and international transfers. Assess external integrations
  separately. Before using AI insights, check whether sending aggregate figures,
  published titles and the administrator's question to the provider is appropriate.
- Choose a limited retention period and schedule `bin/console cms89:analytics:prune`
  daily. Check that it runs. New activations default to 365 days for totals.
  Older installations may keep totals indefinitely. The CNIL guidance recommends
  at most 25 months for collected information and periodic review of necessity.

## Sample Hybrid notices

Adapt the link, durations, recipients, legal bases, rights and contact information
to your site. The examples assume the default retention and successful daily pruning.

### English

We count how often each page is viewed to understand which content is useful.
We keep daily totals for 365 days without a visitor ID, even if you decline optional
analytics. You can [stop or resume CMS89 Analytics](/about#cms89-page-counts)
for this browser. We remember your choice until you resume or clear site data.

With your permission, we also measure traffic sources, device categories, reading
activity and visits across pages. We use a random browser ID for up to 90 days
and keep session records for up to 90 days. You can withdraw permission at any
time in Privacy settings.

### Français

Nous comptons les vues de chaque page pour savoir quels contenus vous sont utiles.
Nous conservons les totaux quotidiens pendant 365 jours sans identifiant de visiteur,
même si vous refusez la mesure d’audience facultative. Vous pouvez
[désactiver ou réactiver CMS89 Analytics](/about#cms89-page-counts) sur ce navigateur.
Nous mémorisons votre opposition jusqu’à la réactivation ou l’effacement des données du site.

Avec votre accord, nous mesurons également les sources de trafic, les types
d’appareils, l’activité de lecture et les parcours entre les pages. Nous utilisons
un identifiant aléatoire du navigateur pendant 90 jours maximum et conservons les
données de session pendant 90 jours maximum. Vous pouvez retirer votre accord à
tout moment dans les paramètres de confidentialité.
