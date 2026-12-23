# CMS89 Analytics

[Download cms89-analytics.zip and its SHA-256 checksum](https://github.com/getcms89/analytics/releases) · [Installation guide](https://github.com/getcms89/cms/blob/main/src/Plugins/README.md#zip-installation).

Use CMS89 plugin API 1. If using Consent Manager,
update it alongside Analytics. Install the bundle with Flex, run Doctrine migrations
and install Symfony bundle assets. Review the [privacy checklist](PRIVACY.md)
before enabling Analytics in **Extensions → Plugins**. Purge external HTML and
asset caches after upgrades or configuration changes.

## Reports

Administrators can open **Extensions → Plugins → Analytics**, use the seven-day summary
on **Overview**, or select **Views** in the page or post library.
Compare today, yesterday, the last 7, 30 or 90 days, or any interval up to 366 days
with the preceding interval of equal length. The chart and daily table use the
site publishing time zone. Select Views, Unique visitors or Sessions above
the chart to switch both the chart and daily table. Each metric uses its own
available history. A single day is shown as a table. A dash means no measurement
was available for that date. On longer charts, scroll or use Earlier and Later
to see more dates.

The ranking lists up to 20 items by views. Sort that selection by gains or
declines when comparison history is available. The growth
and decline panels also look beyond the top 20, including content that received
no views in the selected period.

The first recorded view approximates the start of coverage. History can have
gaps if counting was paused. Detail averages begin at publication or the start
of retained coverage, whichever is later. Earlier views on republished pages
and posts remain in the report. When the publication date is unavailable,
coverage starts at the first recorded view for the item.

Retained totals and publication milestones are independent of the selected
period. Post reports show completed calendar days
starting on the publication date, including its partial first day. With at least
three earlier published posts inside retained history, compare the first week
against the equivalent week of up to 20 preceding live posts, including those
with zero views. The latest update comparison uses up to seven complete days
on each side and omits the update date, partial publication days and the first
day of tracking. It cannot establish causation.

## Collection settings

- **Hybrid** is the default for new activations. It counts a visible page or post
  once, including when someone declines optional analytics. After an explicit
  grant with a saved browser ID, it adds audience, reading, visitor and session
  data for the current page without adding another view. It skips these details
  if the count fails or the site day changes before acceptance. Revoking another
  running tool can force an immediate reload. Hybrid uses a confirmed count
  across that reload. If the response was still pending, it skips details for
  that page to avoid guessing or counting twice. A normal reload counts again.
  Previously viewed pages stay unlinked.
- **Basic** counts visible pages and posts only. Choose independent counting
  or **Basic · follow Consent Manager** to apply the site's policy.
- Independent Basic and Hybrid totals work without a consent provider. The
  **Page counts** control stops CMS89 Analytics on that browser, even after
  a mode change. Other tools have their own permissions.
- Hybrid details and all consent-managed modes need a provider with its Analytics
  category enabled. Opt-in is the default policy. In consent-managed modes,
  automatic policies can collect aggregate metrics without a browser ID.
  Hybrid details always require explicit permission.
- Audience and engagement measures visits in aggregate.
  It adds daily counts by source category, explicitly allowed public utm_campaign
  names (case-insensitive), device, operating system, browser, preferred language, local hour and country
  when provided by the web server in GEOIP_COUNTRY_CODE. No IP lookup or external service is needed.
  Only recognized sources get individual labels. To track a referring website,
  list its public domain in collection settings. Matching subdomains are grouped
  under the first matching name. Unlisted sites stay in broad source categories.
- Engagement samples cover the visible interval until the first hide or page exit.
  The view response supplies the site date for the sample. Samples are accepted
  on that day and the following day, including visits that cross midnight.
  Time stops after 30 seconds idle and is capped at an hour. Scroll depth estimates
  how much content appeared on screen. Internal and external clicks are totals,
  capped at 50 each per sample. Samples can be lost when a browser closes.
  For posts that supply a reading estimate, compare it with the average active
  time of those same samples. Neither measure proves that someone read a post.

Public previews and signed-in staff are excluded. Consent-managed scripts run
only for anonymous visitors. Blockers, automated requests, disabled JavaScript
and missing consent affect counts. These are views, including repeat visits.
Basic and audience modes store no visitor identifiers. No mode stores raw
referrer URLs, IP addresses, user agents or click URLs. Infrastructure logs
and external integrations operate independently.

## Advanced collection

Advanced and the optional part of Hybrid add session and visitor reports. Changing
the mode changes the consent prompt. Only after granting analytics permission
does a browser save a random first-party identifier in its local consent record.
Withdrawal replaces the record without the ID. The grant expires after at most
90 days and CMS89 discards the expired ID on its next access. Removing site data or
using a different browser creates a new visitor. If storage cannot be read,
CMS89 Analytics pauses. Without a saved ID, Hybrid collects only page totals.

The server stores a keyed hash of the ID. It groups repeated transitions
between items in each session and keeps the last view time. A session ends
after 30 minutes without a new view or at midnight in the site time zone.
Multiple tabs can affect the order of the paths. With multiple web workers,
configure the same application secret and a shared Symfony lock store. If a
session lock cannot be acquired, the view and engagement still count toward
aggregate statistics without being attributed to a browser.

- **Unique visitors** counts distinct browsers across the selected dates. Daily
  counts cannot be added together. The report shows how many views contributed.
  If only some views have a browser ID, the report shows the measured counts
  and skips comparisons. A dash means no visitor data was available. After the
  first identified visit, past days with no recorded views count as quiet days.
  Browsers with any repeat session during the period count as returning. Other
  observed browsers count as new. Visitor figures cover the last 90 days at most.
- **Recent visitors** counts browsers with a view in the last five minutes.
  Reports ending today refresh this count every minute while visible.
- **Pages per session** includes reloads. **Bounce rate** is the share of
  completed sessions with just one recorded view. Entries include sessions
  still in progress. Exit counts include only completed sessions.
- **Reading paths** show consecutive views of different items. Open a detail
  report to see destinations after the selected item. Titles are resolved from
  currently published content. Removed content stays anonymous.

Aggregates and visitor data are outside CMS content backups. Schedule
`bin/console cms89:analytics:prune` daily, including after switching modes or
disabling the plugin. This command deletes session records older than the last
90 site days, even if aggregate retention is unlimited. Old records remain on
disk until the command runs. The same command clears Hybrid duplicate protection
records older than yesterday. New activations keep aggregates for 365 days by
default. Existing modes and retention settings survive upgrades, including
legacy Basic with unlimited retention.

## AI insights

Configure the shared provider under **Extensions → AI settings**. With at least
five views in the report, an administrator can opt in per request and optionally
ask a question. The provider receives report dates, aggregate figures, relevant
published titles and the question. When visitor figures are included, the
provider also receives the number of views with a browser ID and whether
visitor coverage is incomplete for the report or its comparison period.
Each reading path needs at least five
distinct browsers. Bounce rates require completed sessions from at least five
browsers. Returning counts require five browsers in each of the new and
returning groups. Browser hashes, session IDs and individual browsing histories
never go to the provider. Keep private details out of questions.
CMS89 links suggested experiments to its own evidence. Treat proposals as ideas
to review. Successful responses are cached for an hour for matching evidence,
question and settings. There are no scheduled provider calls.
