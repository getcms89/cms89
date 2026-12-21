# Updating CMS89

Back up the full database, uploaded files, configuration, secrets and current
release. Test the restore before switching versions. The CMS content archive
excludes accounts, credentials and plugin data.

For routine updates, [update the CMS and plugins together](README.md#production).
Run migrations once and clear the cache before reopening the site.

## Beta databases

A fresh installation creates each package's tables in one migration. Existing
databases from before consolidation must finish the old migrations first.
Follow the [SQLite checkpoint procedure](https://github.com/getcms89/cms89/blob/main/docs/development.md#beta-sqlite-checkpoint)
on a restored copy before switching releases. The offline tool is limited
to the verified Composer checkpoint. Stop if your installation differs.
Keep any tables and migration records belonging to removed plugins.

[Earlier release notes](https://github.com/getcms89/cms89/blob/428015d7ebd2eeb1d785a574917be9385a823b3a/packages/cms/UPGRADE.md)
cover the old application layout and moving AI keys with `cms89:ai:move-keys`.
Those migration commands apply only to the earlier code.
