# CMS89 Analytics

This optional plugin collects aggregate views for published pages and blog posts.
Use CMS89 with plugin API 4.1 or later in the 4.x series, run Doctrine migrations and install Symfony bundle
assets. Enable Analytics under **Plugins**. Purge any external HTML cache after
enabling so cached pages include the script.

A same-origin script sends one request when a document becomes visible. Page
reloads count again. The database stores only the content type, content ID,
calendar day in the site's publishing timezone and count. The plugin sets no
tracking cookies and stores no visitor IDs, IP addresses, referrers or user agents.
Normal web server logging is independent of Analytics. Daily counts are retained
in the plugin table and are outside the CMS content backup.

Reports are administrator-only. Public previews and signed-in staff are excluded.
Counts are estimates. JavaScript blockers can prevent counting, automated clients
can send fabricated requests, and user-agent filtering only excludes recognizable
bots. Disabling the plugin also stops old cached pages from recording views.
