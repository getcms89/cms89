# CMS89 Analytics

Use CMS89 plugin API 4.2 or later in the 4.x series. Install the bundle with Flex,
run Doctrine migrations and install Symfony bundle assets. Enable Analytics in
**Extensions → Plugins**. Purge any external HTML cache after configuration changes.

## Reports

Administrators can open **Analytics** or select **Views** in the page or post library.
Compare today, yesterday, the last 7, 30 or 90 days, or any interval up to 366 days
with the preceding interval of equal length. The chart and daily table use the
site publishing time zone. The ranking lists up to 20 items by views. Sort that
selection by gains or declines when comparison history is available.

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

- Basic mode counts one view when a document becomes visible. Reloads count again.
  This is the original default. Basic counting can also wait for analytics consent.
- Audience and engagement requires analytics consent in the shared privacy dialog.
  It adds daily counts by source category, explicitly allowed public utm_campaign
  names (case-insensitive), device, operating system, browser, local hour and country
  when provided by the web server in GEOIP_COUNTRY_CODE. No IP lookup or external service is needed.
  Only recognized sources get individual labels. Unknown referrals are grouped.
- Engagement samples cover the visible interval until the first hide or page exit.
  The view response supplies the site date for the sample. Samples are accepted
  on that day and the following day, including visits that cross midnight.
  Time stops after 30 seconds idle and is capped at an hour. Scroll depth estimates
  how much content appeared on screen. Internal and external clicks are totals,
  capped at 50 each per sample. Samples can be lost when a browser closes.

Public previews and signed-in staff are excluded. Consent-managed scripts run
only for anonymous visitors. Blockers, automated requests, disabled JavaScript
and missing consent affect counts. These are views, including repeat visits.
The plugin stores no visitor IDs, IP addresses, raw referrers, user agents or
click URLs. Web server logging and external integrations operate independently.

Aggregates are outside CMS content backups. Retention defaults to unlimited.
After choosing a retention window, schedule bin/console cms89:analytics:prune
daily to delete older aggregates. This applies even when counting is off.

## AI insights

Configure the shared provider under **Extensions → AI settings**. With at least
five views in the report, an administrator can opt in per request and optionally
ask a question. The provider receives report dates, aggregate figures, relevant
published titles and the question. Keep private details out of questions.
CMS89 links suggested experiments to its own evidence. Treat proposals as ideas
to review. Successful responses are cached for an hour for matching evidence,
question and settings. There are no scheduled provider calls.
