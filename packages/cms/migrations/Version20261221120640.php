<?php

declare(strict_types=1);

namespace Cms89\Cms\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the CMS89 core schema';
    }

    public function up(Schema $schema): void
    {
        foreach (['ai_settings', 'backup_retired_versions', 'blog_comment_settings', 'blog_comments', 'blog_media_references', 'blog_post_taxonomies', 'blog_posts', 'blog_series', 'blog_taxonomy_terms', 'content_media_references', 'content_pages', 'content_patterns', 'history_revisions', 'identity_account_settings', 'identity_account_tokens', 'identity_users', 'mcp_actions', 'mcp_authorization_codes', 'mcp_clients', 'mcp_connections', 'media_assets', 'media_folders', 'media_galleries', 'pattern_media_references', 'plugin_states', 'publishing_previews', 'publishing_schedules', 'site_settings', 'site_url_history', 'theme_area_media_references', 'theme_removals', 'theme_settings', 'messenger_messages'] as $table) {
            $this->abortIf($schema->hasTable($table), 'Existing CMS89 core tables. Verify the beta migration checkpoint before adopting the baseline.');
        }

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE ai_settings (version INTEGER DEFAULT 1 NOT NULL, enabled BOOLEAN NOT NULL, provider VARCHAR(20) NOT NULL, model VARCHAR(120) NOT NULL, key_revision INTEGER NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE backup_retired_versions (highest INTEGER NOT NULL, source VARCHAR(40) NOT NULL, PRIMARY KEY (source))',
                'CREATE TABLE blog_comment_settings (require_approval BOOLEAN DEFAULT 1 NOT NULL, version INTEGER DEFAULT 1 NOT NULL, cooldown_seconds INTEGER DEFAULT 10 NOT NULL, minute_limit INTEGER DEFAULT 5 NOT NULL, hourly_limit INTEGER DEFAULT 30 NOT NULL, ip_minute_limit INTEGER DEFAULT 60 NOT NULL, ip_hourly_limit INTEGER DEFAULT 300 NOT NULL, duplicate_window_seconds INTEGER DEFAULT 600 NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE blog_comments (post_id VARCHAR(32) NOT NULL, author_id VARCHAR(32) NOT NULL, author_name VARCHAR(80) NOT NULL, body CLOB NOT NULL, status VARCHAR(20) NOT NULL, version INTEGER DEFAULT 1 NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX blog_comment_author_date ON blog_comments (author_id, created_at, id)',
                'CREATE INDEX blog_comment_post_status_date ON blog_comments (post_id, status, created_at, id)',
                'CREATE INDEX blog_comment_moderation_date ON blog_comments (status, created_at, id)',
                'CREATE TABLE blog_media_references (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, post_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (post_id, asset_id))',
                'CREATE INDEX blog_media_asset ON blog_media_references (asset_id, published)',
                'CREATE TABLE blog_post_taxonomies (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, post_id VARCHAR(32) NOT NULL, term_id VARCHAR(32) NOT NULL, PRIMARY KEY (post_id, term_id))',
                'CREATE INDEX blog_term_published ON blog_post_taxonomies (term_id, published, post_id)',
                'CREATE TABLE blog_posts (title VARCHAR(200) NOT NULL, slug VARCHAR(160) NOT NULL, document CLOB NOT NULL, text CLOB NOT NULL, excerpt VARCHAR(500) NOT NULL, featured_image CLOB DEFAULT NULL, published_featured_image CLOB DEFAULT NULL, show_title BOOLEAN NOT NULL, show_date BOOLEAN NOT NULL, published_title VARCHAR(200) DEFAULT NULL, published_slug VARCHAR(160) DEFAULT NULL, published_document CLOB DEFAULT NULL, published_text CLOB DEFAULT NULL, published_excerpt VARCHAR(500) DEFAULT NULL, published_show_title BOOLEAN NOT NULL, published_show_date BOOLEAN NOT NULL, seo CLOB DEFAULT \'[]\' NOT NULL, published_seo CLOB DEFAULT \'[]\' NOT NULL, series_id VARCHAR(32) DEFAULT NULL, published_series_id VARCHAR(32) DEFAULT NULL, show_toc BOOLEAN DEFAULT 0 NOT NULL, published_show_toc BOOLEAN DEFAULT 0 NOT NULL, taxonomy_ids CLOB DEFAULT \'[]\' NOT NULL, published_taxonomy_ids CLOB DEFAULT \'[]\' NOT NULL, draft_version INTEGER DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, published_updated_at DATETIME DEFAULT NULL, published_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_78B2F932989D9B62 ON blog_posts (slug)',
                'CREATE UNIQUE INDEX UNIQ_78B2F932AC0BAAB3 ON blog_posts (published_slug)',
                'CREATE INDEX blog_published_date ON blog_posts (status, published_at, id)',
                'CREATE INDEX blog_published_series ON blog_posts (published_series_id, status, published_at)',
                'CREATE INDEX blog_library_updated ON blog_posts (updated_at, id)',
                'CREATE INDEX blog_library_status_updated ON blog_posts (status, updated_at, id)',
                'CREATE TABLE blog_series (title VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL, description CLOB NOT NULL, post_ids CLOB NOT NULL, version INTEGER DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_AF5FA4EC989D9B62 ON blog_series (slug)',
                'CREATE TABLE blog_taxonomy_terms (type VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL, version INTEGER DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX blog_term_type_slug ON blog_taxonomy_terms (type, slug)',
                'CREATE TABLE content_media_references (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, page_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (page_id, asset_id))',
                'CREATE INDEX content_media_asset ON content_media_references (asset_id, published)',
                'CREATE TABLE content_pages (route_key VARCHAR(80) DEFAULT NULL, title VARCHAR(200) NOT NULL, slug VARCHAR(160) NOT NULL, content CLOB NOT NULL, draft_document CLOB DEFAULT NULL, published_title VARCHAR(200) DEFAULT NULL, published_slug VARCHAR(160) DEFAULT NULL, published_content CLOB DEFAULT NULL, published_document CLOB DEFAULT NULL, show_title BOOLEAN DEFAULT 1 NOT NULL, show_date BOOLEAN DEFAULT 1 NOT NULL, published_show_title BOOLEAN DEFAULT 1 NOT NULL, published_show_date BOOLEAN DEFAULT 1 NOT NULL, seo CLOB DEFAULT \'[]\' NOT NULL, published_seo CLOB DEFAULT \'[]\' NOT NULL, sidebar CLOB DEFAULT \'[]\' NOT NULL, published_sidebar CLOB DEFAULT \'[]\' NOT NULL, draft_version INTEGER DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, published_updated_at DATETIME DEFAULT NULL, published_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_CBB7B1A7A81968C3 ON content_pages (route_key)',
                'CREATE UNIQUE INDEX UNIQ_CBB7B1A7989D9B62 ON content_pages (slug)',
                'CREATE UNIQUE INDEX UNIQ_CBB7B1A7AC0BAAB3 ON content_pages (published_slug)',
                'CREATE INDEX content_library_updated ON content_pages (updated_at, id)',
                'CREATE INDEX content_library_status_updated ON content_pages (status, updated_at, id)',
                'CREATE TABLE content_patterns (name VARCHAR(120) NOT NULL, document CLOB NOT NULL, blocks INTEGER NOT NULL, version INTEGER DEFAULT 1 NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE history_revisions (type VARCHAR(32) NOT NULL, content_id VARCHAR(32) NOT NULL, content_version INTEGER NOT NULL, snapshot CLOB NOT NULL, status VARCHAR(20) NOT NULL, actor_id VARCHAR(32) DEFAULT NULL, created_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX history_unique_version ON history_revisions (type, content_id, content_version)',
                'CREATE TABLE identity_account_settings (registration_enabled BOOLEAN DEFAULT 0 NOT NULL, version INTEGER DEFAULT 1 NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE identity_account_tokens (token_hash VARCHAR(64) NOT NULL, user_id VARCHAR(32) NOT NULL, email VARCHAR(180) NOT NULL, user_version INTEGER NOT NULL, purpose VARCHAR(10) NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX identity_token_account_purpose ON identity_account_tokens (user_id, purpose)',
                'CREATE TABLE identity_users (email VARCHAR(180) NOT NULL, username VARCHAR(40) NOT NULL, password_hash VARCHAR(255) NOT NULL, display_name VARCHAR(80) DEFAULT \'Member\' NOT NULL, email_verified BOOLEAN DEFAULT 1 NOT NULL, roles CLOB NOT NULL, active BOOLEAN DEFAULT 1 NOT NULL, version INTEGER DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_FED8EF19E7927C74 ON identity_users (email)',
                'CREATE UNIQUE INDEX UNIQ_FED8EF19F85E0677 ON identity_users (username)',
                'CREATE TABLE mcp_actions (connection_id VARCHAR(32) NOT NULL, actor_id VARCHAR(32) NOT NULL, request_id VARCHAR(80) NOT NULL, input_hash VARCHAR(64) NOT NULL, tool VARCHAR(50) NOT NULL, result CLOB NOT NULL, created_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX mcp_action_connection ON mcp_actions (connection_id, created_at)',
                'CREATE UNIQUE INDEX mcp_action_request ON mcp_actions (connection_id, request_id)',
                'CREATE TABLE mcp_authorization_codes (client_id VARCHAR(32) NOT NULL, owner_id VARCHAR(32) NOT NULL, redirect_uri VARCHAR(2000) NOT NULL, challenge VARCHAR(43) NOT NULL, scopes CLOB NOT NULL, site_url VARCHAR(512) NOT NULL, created_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME DEFAULT NULL, connection_id VARCHAR(32) DEFAULT NULL, hash VARCHAR(64) NOT NULL, PRIMARY KEY (hash))',
                'CREATE TABLE mcp_clients (name VARCHAR(100) NOT NULL, redirect_uris CLOB NOT NULL, created_at DATETIME NOT NULL, authorized_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE mcp_connections (owner_id VARCHAR(32) NOT NULL, owner_version INTEGER NOT NULL, name VARCHAR(100) NOT NULL, token_hash VARCHAR(64) NOT NULL, site_url VARCHAR(512) NOT NULL, scopes CLOB NOT NULL, created_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, last_used_at DATETIME DEFAULT NULL, revoked_at DATETIME DEFAULT NULL, client_id VARCHAR(32) DEFAULT NULL, refresh_hash VARCHAR(64) DEFAULT NULL, token_expires_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_B9356AFAB3BC57DA ON mcp_connections (token_hash)',
                'CREATE INDEX mcp_connection_owner ON mcp_connections (owner_id, created_at)',
                'CREATE UNIQUE INDEX mcp_connection_refresh ON mcp_connections (refresh_hash)',
                'CREATE TABLE media_assets (version INTEGER DEFAULT 1 NOT NULL, title VARCHAR(200) DEFAULT \'\' NOT NULL, alt VARCHAR(500) DEFAULT \'\' NOT NULL, caption CLOB DEFAULT \'\' NOT NULL, search_text CLOB DEFAULT NULL, archived BOOLEAN DEFAULT 0 NOT NULL, updated_at DATETIME DEFAULT NULL, blob_key VARCHAR(69) DEFAULT NULL, source_url VARCHAR(2048) DEFAULT NULL, search_name VARCHAR(200) NOT NULL, name VARCHAR(200) NOT NULL, mime_type VARCHAR(50) NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL, bytes INTEGER NOT NULL, folder_id VARCHAR(32) DEFAULT NULL, scope VARCHAR(20) NOT NULL, created_at DATETIME NOT NULL, id VARCHAR(69) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX media_asset_folder ON media_assets (folder_id)',
                'CREATE INDEX media_asset_created ON media_assets (created_at)',
                'CREATE INDEX media_asset_status_created ON media_assets (archived, created_at, id)',
                'CREATE TABLE media_folders (name VARCHAR(100) NOT NULL, scope VARCHAR(20) NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE media_galleries (version INTEGER DEFAULT 1 NOT NULL, name VARCHAR(120) NOT NULL, search_name VARCHAR(120) NOT NULL, images CLOB NOT NULL, layout VARCHAR(20) NOT NULL, column_count INTEGER NOT NULL, lightbox BOOLEAN NOT NULL, archived BOOLEAN NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX media_gallery_status_updated ON media_galleries (archived, updated_at, id)',
                'CREATE TABLE pattern_media_references (pattern_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (pattern_id, asset_id))',
                'CREATE INDEX pattern_media_asset ON pattern_media_references (asset_id)',
                'CREATE TABLE plugin_states (version INTEGER DEFAULT 1 NOT NULL, enabled BOOLEAN NOT NULL, settings CLOB NOT NULL, id VARCHAR(80) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE publishing_previews (content_type VARCHAR(20) NOT NULL, content_id VARCHAR(32) NOT NULL, title VARCHAR(200) NOT NULL, source_version INTEGER NOT NULL, snapshot CLOB NOT NULL, expires_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX publishing_content_preview ON publishing_previews (content_type, content_id)',
                'CREATE TABLE publishing_schedules (version INTEGER DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, error CLOB DEFAULT NULL, content_type VARCHAR(20) NOT NULL, content_id VARCHAR(32) NOT NULL, title VARCHAR(200) NOT NULL, source_version INTEGER NOT NULL, snapshot CLOB NOT NULL, scheduled_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX publishing_due ON publishing_schedules (status, scheduled_at)',
                'CREATE UNIQUE INDEX publishing_content_schedule ON publishing_schedules (content_type, content_id)',
                'CREATE TABLE site_settings (version INTEGER DEFAULT 1 NOT NULL, homepage_id VARCHAR(32) DEFAULT NULL, items CLOB NOT NULL, identity CLOB DEFAULT \'[]\' NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE site_url_history (target_type VARCHAR(50) NOT NULL, target_id VARCHAR(32) NOT NULL, recorded_at DATETIME NOT NULL, path VARCHAR(255) NOT NULL, PRIMARY KEY (path))',
                'CREATE TABLE theme_area_media_references (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, theme_id VARCHAR(40) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (theme_id, asset_id))',
                'CREATE INDEX theme_area_asset_idx ON theme_area_media_references (asset_id)',
                'CREATE TABLE theme_removals (removed_at DATETIME NOT NULL, theme_id VARCHAR(40) NOT NULL, PRIMARY KEY (theme_id))',
                'CREATE TABLE theme_settings (version INTEGER DEFAULT 1 NOT NULL, active_id VARCHAR(40) NOT NULL, settings_by_id CLOB NOT NULL, active_settings CLOB NOT NULL, areas_by_id CLOB DEFAULT \'[]\' NOT NULL, active_areas CLOB DEFAULT \'[]\' NOT NULL, variations_by_id CLOB DEFAULT \'[]\' NOT NULL, active_variations CLOB DEFAULT \'[]\' NOT NULL, sidebar_assignments_by_id CLOB DEFAULT \'[]\' NOT NULL, active_sidebar_assignments CLOB DEFAULT \'[]\' NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE messenger_messages (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, body CLOB NOT NULL, headers CLOB NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at DATETIME NOT NULL, available_at DATETIME NOT NULL, delivered_at DATETIME DEFAULT NULL)',
                'CREATE INDEX IDX_75EA56E0FB7336F0E3BD61CE16BA31DBBF396750 ON messenger_messages (queue_name, available_at, delivered_at, id)',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE ai_settings (version INT DEFAULT 1 NOT NULL, enabled BOOLEAN NOT NULL, provider VARCHAR(20) NOT NULL, model VARCHAR(120) NOT NULL, key_revision INT NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE backup_retired_versions (highest INT NOT NULL, source VARCHAR(40) NOT NULL, PRIMARY KEY (source))',
                'CREATE TABLE blog_comment_settings (require_approval BOOLEAN DEFAULT true NOT NULL, version INT DEFAULT 1 NOT NULL, cooldown_seconds INT DEFAULT 10 NOT NULL, minute_limit INT DEFAULT 5 NOT NULL, hourly_limit INT DEFAULT 30 NOT NULL, ip_minute_limit INT DEFAULT 60 NOT NULL, ip_hourly_limit INT DEFAULT 300 NOT NULL, duplicate_window_seconds INT DEFAULT 600 NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE blog_comments (post_id VARCHAR(32) NOT NULL, author_id VARCHAR(32) NOT NULL, author_name VARCHAR(80) NOT NULL, body TEXT NOT NULL, status VARCHAR(20) NOT NULL, version INT DEFAULT 1 NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX blog_comment_author_date ON blog_comments (author_id, created_at, id)',
                'CREATE INDEX blog_comment_post_status_date ON blog_comments (post_id, status, created_at, id)',
                'CREATE INDEX blog_comment_moderation_date ON blog_comments (status, created_at, id)',
                'CREATE TABLE blog_media_references (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, post_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (post_id, asset_id))',
                'CREATE INDEX blog_media_asset ON blog_media_references (asset_id, published)',
                'CREATE TABLE blog_post_taxonomies (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, post_id VARCHAR(32) NOT NULL, term_id VARCHAR(32) NOT NULL, PRIMARY KEY (post_id, term_id))',
                'CREATE INDEX blog_term_published ON blog_post_taxonomies (term_id, published, post_id)',
                'CREATE TABLE blog_posts (title VARCHAR(200) NOT NULL, slug VARCHAR(160) NOT NULL, document JSON NOT NULL, text TEXT NOT NULL, excerpt VARCHAR(500) NOT NULL, featured_image JSON DEFAULT NULL, published_featured_image JSON DEFAULT NULL, show_title BOOLEAN NOT NULL, show_date BOOLEAN NOT NULL, published_title VARCHAR(200) DEFAULT NULL, published_slug VARCHAR(160) DEFAULT NULL, published_document JSON DEFAULT NULL, published_text TEXT DEFAULT NULL, published_excerpt VARCHAR(500) DEFAULT NULL, published_show_title BOOLEAN NOT NULL, published_show_date BOOLEAN NOT NULL, seo JSON DEFAULT \'[]\' NOT NULL, published_seo JSON DEFAULT \'[]\' NOT NULL, series_id VARCHAR(32) DEFAULT NULL, published_series_id VARCHAR(32) DEFAULT NULL, show_toc BOOLEAN DEFAULT false NOT NULL, published_show_toc BOOLEAN DEFAULT false NOT NULL, taxonomy_ids JSON DEFAULT \'[]\' NOT NULL, published_taxonomy_ids JSON DEFAULT \'[]\' NOT NULL, draft_version INT DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, published_updated_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, published_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_78B2F932989D9B62 ON blog_posts (slug)',
                'CREATE UNIQUE INDEX UNIQ_78B2F932AC0BAAB3 ON blog_posts (published_slug)',
                'CREATE INDEX blog_published_date ON blog_posts (status, published_at, id)',
                'CREATE INDEX blog_published_series ON blog_posts (published_series_id, status, published_at)',
                'CREATE INDEX blog_library_updated ON blog_posts (updated_at, id)',
                'CREATE INDEX blog_library_status_updated ON blog_posts (status, updated_at, id)',
                'CREATE TABLE blog_series (title VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL, description TEXT NOT NULL, post_ids JSON NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_AF5FA4EC989D9B62 ON blog_series (slug)',
                'CREATE TABLE blog_taxonomy_terms (type VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX blog_term_type_slug ON blog_taxonomy_terms (type, slug)',
                'CREATE TABLE content_media_references (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, page_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (page_id, asset_id))',
                'CREATE INDEX content_media_asset ON content_media_references (asset_id, published)',
                'CREATE TABLE content_pages (route_key VARCHAR(80) DEFAULT NULL, title VARCHAR(200) NOT NULL, slug VARCHAR(160) NOT NULL, content TEXT NOT NULL, draft_document JSON DEFAULT NULL, published_title VARCHAR(200) DEFAULT NULL, published_slug VARCHAR(160) DEFAULT NULL, published_content TEXT DEFAULT NULL, published_document JSON DEFAULT NULL, show_title BOOLEAN DEFAULT true NOT NULL, show_date BOOLEAN DEFAULT true NOT NULL, published_show_title BOOLEAN DEFAULT true NOT NULL, published_show_date BOOLEAN DEFAULT true NOT NULL, seo JSON DEFAULT \'[]\' NOT NULL, published_seo JSON DEFAULT \'[]\' NOT NULL, sidebar JSON DEFAULT \'[]\' NOT NULL, published_sidebar JSON DEFAULT \'[]\' NOT NULL, draft_version INT DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, published_updated_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, published_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_CBB7B1A7A81968C3 ON content_pages (route_key)',
                'CREATE UNIQUE INDEX UNIQ_CBB7B1A7989D9B62 ON content_pages (slug)',
                'CREATE UNIQUE INDEX UNIQ_CBB7B1A7AC0BAAB3 ON content_pages (published_slug)',
                'CREATE INDEX content_library_updated ON content_pages (updated_at, id)',
                'CREATE INDEX content_library_status_updated ON content_pages (status, updated_at, id)',
                'CREATE TABLE content_patterns (name VARCHAR(120) NOT NULL, document JSON NOT NULL, blocks INT NOT NULL, version INT DEFAULT 1 NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE history_revisions (type VARCHAR(32) NOT NULL, content_id VARCHAR(32) NOT NULL, content_version INT NOT NULL, snapshot JSON NOT NULL, status VARCHAR(20) NOT NULL, actor_id VARCHAR(32) DEFAULT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX history_unique_version ON history_revisions (type, content_id, content_version)',
                'CREATE TABLE identity_account_settings (registration_enabled BOOLEAN DEFAULT false NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE identity_account_tokens (token_hash VARCHAR(64) NOT NULL, user_id VARCHAR(32) NOT NULL, email VARCHAR(180) NOT NULL, user_version INT NOT NULL, purpose VARCHAR(10) NOT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, used_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX identity_token_account_purpose ON identity_account_tokens (user_id, purpose)',
                'CREATE TABLE identity_users (email VARCHAR(180) NOT NULL, username VARCHAR(40) NOT NULL, password_hash VARCHAR(255) NOT NULL, display_name VARCHAR(80) DEFAULT \'Member\' NOT NULL, email_verified BOOLEAN DEFAULT true NOT NULL, roles JSON NOT NULL, active BOOLEAN DEFAULT true NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_FED8EF19E7927C74 ON identity_users (email)',
                'CREATE UNIQUE INDEX UNIQ_FED8EF19F85E0677 ON identity_users (username)',
                'CREATE TABLE mcp_actions (connection_id VARCHAR(32) NOT NULL, actor_id VARCHAR(32) NOT NULL, request_id VARCHAR(80) NOT NULL, input_hash VARCHAR(64) NOT NULL, tool VARCHAR(50) NOT NULL, result JSON NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX mcp_action_connection ON mcp_actions (connection_id, created_at)',
                'CREATE UNIQUE INDEX mcp_action_request ON mcp_actions (connection_id, request_id)',
                'CREATE TABLE mcp_authorization_codes (client_id VARCHAR(32) NOT NULL, owner_id VARCHAR(32) NOT NULL, redirect_uri VARCHAR(2000) NOT NULL, challenge VARCHAR(43) NOT NULL, scopes JSON NOT NULL, site_url VARCHAR(512) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, used_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, connection_id VARCHAR(32) DEFAULT NULL, hash VARCHAR(64) NOT NULL, PRIMARY KEY (hash))',
                'CREATE TABLE mcp_clients (name VARCHAR(100) NOT NULL, redirect_uris JSON NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, authorized_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE mcp_connections (owner_id VARCHAR(32) NOT NULL, owner_version INT NOT NULL, name VARCHAR(100) NOT NULL, token_hash VARCHAR(64) NOT NULL, site_url VARCHAR(512) NOT NULL, scopes JSON NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, last_used_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, revoked_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, client_id VARCHAR(32) DEFAULT NULL, refresh_hash VARCHAR(64) DEFAULT NULL, token_expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX UNIQ_B9356AFAB3BC57DA ON mcp_connections (token_hash)',
                'CREATE INDEX mcp_connection_owner ON mcp_connections (owner_id, created_at)',
                'CREATE UNIQUE INDEX mcp_connection_refresh ON mcp_connections (refresh_hash)',
                'CREATE TABLE media_assets (version INT DEFAULT 1 NOT NULL, title VARCHAR(200) DEFAULT \'\' NOT NULL, alt VARCHAR(500) DEFAULT \'\' NOT NULL, caption TEXT DEFAULT \'\' NOT NULL, search_text TEXT DEFAULT NULL, archived BOOLEAN DEFAULT false NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, blob_key VARCHAR(69) DEFAULT NULL, source_url VARCHAR(2048) DEFAULT NULL, search_name VARCHAR(200) NOT NULL, name VARCHAR(200) NOT NULL, mime_type VARCHAR(50) NOT NULL, width INT NOT NULL, height INT NOT NULL, bytes INT NOT NULL, folder_id VARCHAR(32) DEFAULT NULL, scope VARCHAR(20) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(69) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX media_asset_folder ON media_assets (folder_id)',
                'CREATE INDEX media_asset_created ON media_assets (created_at)',
                'CREATE INDEX media_asset_status_created ON media_assets (archived, created_at, id)',
                'CREATE TABLE media_folders (name VARCHAR(100) NOT NULL, scope VARCHAR(20) NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE media_galleries (version INT DEFAULT 1 NOT NULL, name VARCHAR(120) NOT NULL, search_name VARCHAR(120) NOT NULL, images JSON NOT NULL, layout VARCHAR(20) NOT NULL, column_count INT NOT NULL, lightbox BOOLEAN NOT NULL, archived BOOLEAN NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX media_gallery_status_updated ON media_galleries (archived, updated_at, id)',
                'CREATE TABLE pattern_media_references (pattern_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (pattern_id, asset_id))',
                'CREATE INDEX pattern_media_asset ON pattern_media_references (asset_id)',
                'CREATE TABLE plugin_states (version INT DEFAULT 1 NOT NULL, enabled BOOLEAN NOT NULL, settings JSON NOT NULL, id VARCHAR(80) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE publishing_previews (content_type VARCHAR(20) NOT NULL, content_id VARCHAR(32) NOT NULL, title VARCHAR(200) NOT NULL, source_version INT NOT NULL, snapshot JSON NOT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX publishing_content_preview ON publishing_previews (content_type, content_id)',
                'CREATE TABLE publishing_schedules (version INT DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, error TEXT DEFAULT NULL, content_type VARCHAR(20) NOT NULL, content_id VARCHAR(32) NOT NULL, title VARCHAR(200) NOT NULL, source_version INT NOT NULL, snapshot JSON NOT NULL, scheduled_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX publishing_due ON publishing_schedules (status, scheduled_at)',
                'CREATE UNIQUE INDEX publishing_content_schedule ON publishing_schedules (content_type, content_id)',
                'CREATE TABLE site_settings (version INT DEFAULT 1 NOT NULL, homepage_id VARCHAR(32) DEFAULT NULL, items JSON NOT NULL, identity JSON DEFAULT \'[]\' NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE site_url_history (target_type VARCHAR(50) NOT NULL, target_id VARCHAR(32) NOT NULL, recorded_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, path VARCHAR(255) NOT NULL, PRIMARY KEY (path))',
                'CREATE TABLE theme_area_media_references (draft BOOLEAN NOT NULL, published BOOLEAN NOT NULL, theme_id VARCHAR(40) NOT NULL, asset_id VARCHAR(69) NOT NULL, PRIMARY KEY (theme_id, asset_id))',
                'CREATE INDEX theme_area_asset_idx ON theme_area_media_references (asset_id)',
                'CREATE TABLE theme_removals (removed_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, theme_id VARCHAR(40) NOT NULL, PRIMARY KEY (theme_id))',
                'CREATE TABLE theme_settings (version INT DEFAULT 1 NOT NULL, active_id VARCHAR(40) NOT NULL, settings_by_id JSON NOT NULL, active_settings JSON NOT NULL, areas_by_id JSON DEFAULT \'[]\' NOT NULL, active_areas JSON DEFAULT \'[]\' NOT NULL, variations_by_id JSON DEFAULT \'[]\' NOT NULL, active_variations JSON DEFAULT \'[]\' NOT NULL, sidebar_assignments_by_id JSON DEFAULT \'[]\' NOT NULL, active_sidebar_assignments JSON DEFAULT \'[]\' NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id))',
                'CREATE TABLE messenger_messages (id BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL, body TEXT NOT NULL, headers TEXT NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, available_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, delivered_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, PRIMARY KEY (id))',
                'CREATE INDEX IDX_75EA56E0FB7336F0E3BD61CE16BA31DBBF396750 ON messenger_messages (queue_name, available_at, delivered_at, id)',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE ai_settings (version INT DEFAULT 1 NOT NULL, enabled TINYINT NOT NULL, provider VARCHAR(20) NOT NULL, model VARCHAR(120) NOT NULL, key_revision INT NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE backup_retired_versions (highest INT NOT NULL, source VARCHAR(40) NOT NULL, PRIMARY KEY (source)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_comment_settings (require_approval TINYINT DEFAULT 1 NOT NULL, version INT DEFAULT 1 NOT NULL, cooldown_seconds INT DEFAULT 10 NOT NULL, minute_limit INT DEFAULT 5 NOT NULL, hourly_limit INT DEFAULT 30 NOT NULL, ip_minute_limit INT DEFAULT 60 NOT NULL, ip_hourly_limit INT DEFAULT 300 NOT NULL, duplicate_window_seconds INT DEFAULT 600 NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_comments (post_id VARCHAR(32) NOT NULL, author_id VARCHAR(32) NOT NULL, author_name VARCHAR(80) NOT NULL, body LONGTEXT NOT NULL, status VARCHAR(20) NOT NULL, version INT DEFAULT 1 NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, INDEX blog_comment_author_date (author_id, created_at, id), INDEX blog_comment_post_status_date (post_id, status, created_at, id), INDEX blog_comment_moderation_date (status, created_at, id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_media_references (draft TINYINT NOT NULL, published TINYINT NOT NULL, post_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, INDEX blog_media_asset (asset_id, published), PRIMARY KEY (post_id, asset_id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_post_taxonomies (draft TINYINT NOT NULL, published TINYINT NOT NULL, post_id VARCHAR(32) NOT NULL, term_id VARCHAR(32) NOT NULL, INDEX blog_term_published (term_id, published, post_id), PRIMARY KEY (post_id, term_id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_posts (title VARCHAR(200) NOT NULL, slug VARCHAR(160) NOT NULL, document JSON NOT NULL, text LONGTEXT NOT NULL, excerpt VARCHAR(500) NOT NULL, featured_image JSON DEFAULT NULL, published_featured_image JSON DEFAULT NULL, show_title TINYINT NOT NULL, show_date TINYINT NOT NULL, published_title VARCHAR(200) DEFAULT NULL, published_slug VARCHAR(160) DEFAULT NULL, published_document JSON DEFAULT NULL, published_text LONGTEXT DEFAULT NULL, published_excerpt VARCHAR(500) DEFAULT NULL, published_show_title TINYINT NOT NULL, published_show_date TINYINT NOT NULL, seo JSON NOT NULL, published_seo JSON NOT NULL, series_id VARCHAR(32) DEFAULT NULL, published_series_id VARCHAR(32) DEFAULT NULL, show_toc TINYINT DEFAULT 0 NOT NULL, published_show_toc TINYINT DEFAULT 0 NOT NULL, taxonomy_ids JSON NOT NULL, published_taxonomy_ids JSON NOT NULL, draft_version INT DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, published_updated_at DATETIME DEFAULT NULL, published_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX UNIQ_78B2F932989D9B62 (slug), UNIQUE INDEX UNIQ_78B2F932AC0BAAB3 (published_slug), INDEX blog_published_date (status, published_at, id), INDEX blog_published_series (published_series_id, status, published_at), INDEX blog_library_updated (updated_at, id), INDEX blog_library_status_updated (status, updated_at, id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_series (title VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL, description LONGTEXT NOT NULL, post_ids JSON NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX UNIQ_AF5FA4EC989D9B62 (slug), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE blog_taxonomy_terms (type VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX blog_term_type_slug (type, slug), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE content_media_references (draft TINYINT NOT NULL, published TINYINT NOT NULL, page_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, INDEX content_media_asset (asset_id, published), PRIMARY KEY (page_id, asset_id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE content_pages (route_key VARCHAR(80) DEFAULT NULL, title VARCHAR(200) NOT NULL, slug VARCHAR(160) NOT NULL, content LONGTEXT NOT NULL, draft_document JSON DEFAULT NULL, published_title VARCHAR(200) DEFAULT NULL, published_slug VARCHAR(160) DEFAULT NULL, published_content LONGTEXT DEFAULT NULL, published_document JSON DEFAULT NULL, show_title TINYINT DEFAULT 1 NOT NULL, show_date TINYINT DEFAULT 1 NOT NULL, published_show_title TINYINT DEFAULT 1 NOT NULL, published_show_date TINYINT DEFAULT 1 NOT NULL, seo JSON NOT NULL, published_seo JSON NOT NULL, sidebar JSON NOT NULL, published_sidebar JSON NOT NULL, draft_version INT DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, published_updated_at DATETIME DEFAULT NULL, published_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX UNIQ_CBB7B1A7A81968C3 (route_key), UNIQUE INDEX UNIQ_CBB7B1A7989D9B62 (slug), UNIQUE INDEX UNIQ_CBB7B1A7AC0BAAB3 (published_slug), INDEX content_library_updated (updated_at, id), INDEX content_library_status_updated (status, updated_at, id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE content_patterns (name VARCHAR(120) NOT NULL, document JSON NOT NULL, blocks INT NOT NULL, version INT DEFAULT 1 NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE history_revisions (type VARCHAR(32) NOT NULL, content_id VARCHAR(32) NOT NULL, content_version INT NOT NULL, snapshot JSON NOT NULL, status VARCHAR(20) NOT NULL, actor_id VARCHAR(32) DEFAULT NULL, created_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX history_unique_version (type, content_id, content_version), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE identity_account_settings (registration_enabled TINYINT DEFAULT 0 NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE identity_account_tokens (token_hash VARCHAR(64) NOT NULL, user_id VARCHAR(32) NOT NULL, email VARCHAR(180) NOT NULL, user_version INT NOT NULL, purpose VARCHAR(10) NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, INDEX identity_token_account_purpose (user_id, purpose), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE identity_users (email VARCHAR(180) NOT NULL, username VARCHAR(40) NOT NULL, password_hash VARCHAR(255) NOT NULL, display_name VARCHAR(80) DEFAULT \'Member\' NOT NULL, email_verified TINYINT DEFAULT 1 NOT NULL, roles JSON NOT NULL, active TINYINT DEFAULT 1 NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX UNIQ_FED8EF19E7927C74 (email), UNIQUE INDEX UNIQ_FED8EF19F85E0677 (username), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE mcp_actions (connection_id VARCHAR(32) NOT NULL, actor_id VARCHAR(32) NOT NULL, request_id VARCHAR(80) NOT NULL, input_hash VARCHAR(64) NOT NULL, tool VARCHAR(50) NOT NULL, result JSON NOT NULL, created_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, INDEX mcp_action_connection (connection_id, created_at), UNIQUE INDEX mcp_action_request (connection_id, request_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE mcp_authorization_codes (client_id VARCHAR(32) NOT NULL, owner_id VARCHAR(32) NOT NULL, redirect_uri VARCHAR(2000) NOT NULL, challenge VARCHAR(43) NOT NULL, scopes JSON NOT NULL, site_url VARCHAR(512) NOT NULL, created_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME DEFAULT NULL, connection_id VARCHAR(32) DEFAULT NULL, hash VARCHAR(64) NOT NULL, PRIMARY KEY (hash)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE mcp_clients (name VARCHAR(100) NOT NULL, redirect_uris JSON NOT NULL, created_at DATETIME NOT NULL, authorized_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE mcp_connections (owner_id VARCHAR(32) NOT NULL, owner_version INT NOT NULL, name VARCHAR(100) NOT NULL, token_hash VARCHAR(64) NOT NULL, site_url VARCHAR(512) NOT NULL, scopes JSON NOT NULL, created_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, last_used_at DATETIME DEFAULT NULL, revoked_at DATETIME DEFAULT NULL, client_id VARCHAR(32) DEFAULT NULL, refresh_hash VARCHAR(64) DEFAULT NULL, token_expires_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX UNIQ_B9356AFAB3BC57DA (token_hash), INDEX mcp_connection_owner (owner_id, created_at), UNIQUE INDEX mcp_connection_refresh (refresh_hash), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE media_assets (version INT DEFAULT 1 NOT NULL, title VARCHAR(200) DEFAULT \'\' NOT NULL, alt VARCHAR(500) DEFAULT \'\' NOT NULL, caption LONGTEXT NOT NULL, search_text LONGTEXT DEFAULT NULL, archived TINYINT DEFAULT 0 NOT NULL, updated_at DATETIME DEFAULT NULL, blob_key VARCHAR(69) DEFAULT NULL, source_url VARCHAR(2048) DEFAULT NULL, search_name VARCHAR(200) NOT NULL, name VARCHAR(200) NOT NULL, mime_type VARCHAR(50) NOT NULL, width INT NOT NULL, height INT NOT NULL, bytes INT NOT NULL, folder_id VARCHAR(32) DEFAULT NULL, scope VARCHAR(20) NOT NULL, created_at DATETIME NOT NULL, id VARCHAR(69) NOT NULL, INDEX media_asset_folder (folder_id), INDEX media_asset_created (created_at), INDEX media_asset_status_created (archived, created_at, id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE media_folders (name VARCHAR(100) NOT NULL, scope VARCHAR(20) NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE media_galleries (version INT DEFAULT 1 NOT NULL, name VARCHAR(120) NOT NULL, search_name VARCHAR(120) NOT NULL, images JSON NOT NULL, layout VARCHAR(20) NOT NULL, column_count INT NOT NULL, lightbox TINYINT NOT NULL, archived TINYINT NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, INDEX media_gallery_status_updated (archived, updated_at, id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE pattern_media_references (pattern_id VARCHAR(32) NOT NULL, asset_id VARCHAR(69) NOT NULL, INDEX pattern_media_asset (asset_id), PRIMARY KEY (pattern_id, asset_id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_states (version INT DEFAULT 1 NOT NULL, enabled TINYINT NOT NULL, settings JSON NOT NULL, id VARCHAR(80) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE publishing_previews (content_type VARCHAR(20) NOT NULL, content_id VARCHAR(32) NOT NULL, title VARCHAR(200) NOT NULL, source_version INT NOT NULL, snapshot JSON NOT NULL, expires_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX publishing_content_preview (content_type, content_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE publishing_schedules (version INT DEFAULT 1 NOT NULL, status VARCHAR(20) NOT NULL, error LONGTEXT DEFAULT NULL, content_type VARCHAR(20) NOT NULL, content_id VARCHAR(32) NOT NULL, title VARCHAR(200) NOT NULL, source_version INT NOT NULL, snapshot JSON NOT NULL, scheduled_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, INDEX publishing_due (status, scheduled_at), UNIQUE INDEX publishing_content_schedule (content_type, content_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE site_settings (version INT DEFAULT 1 NOT NULL, homepage_id VARCHAR(32) DEFAULT NULL, items JSON NOT NULL, identity JSON NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE site_url_history (target_type VARCHAR(50) NOT NULL, target_id VARCHAR(32) NOT NULL, recorded_at DATETIME NOT NULL, path VARCHAR(255) NOT NULL, PRIMARY KEY (path)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE theme_area_media_references (draft TINYINT NOT NULL, published TINYINT NOT NULL, theme_id VARCHAR(40) NOT NULL, asset_id VARCHAR(69) NOT NULL, INDEX theme_area_asset_idx (asset_id), PRIMARY KEY (theme_id, asset_id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE theme_removals (removed_at DATETIME NOT NULL, theme_id VARCHAR(40) NOT NULL, PRIMARY KEY (theme_id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE theme_settings (version INT DEFAULT 1 NOT NULL, active_id VARCHAR(40) NOT NULL, settings_by_id JSON NOT NULL, active_settings JSON NOT NULL, areas_by_id JSON NOT NULL, active_areas JSON NOT NULL, variations_by_id JSON NOT NULL, active_variations JSON NOT NULL, sidebar_assignments_by_id JSON NOT NULL, active_sidebar_assignments JSON NOT NULL, id VARCHAR(20) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE messenger_messages (id BIGINT AUTO_INCREMENT NOT NULL, body LONGTEXT NOT NULL, headers LONGTEXT NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at DATETIME NOT NULL, available_at DATETIME NOT NULL, delivered_at DATETIME DEFAULT NULL, INDEX IDX_75EA56E0FB7336F0E3BD61CE16BA31DBBF396750 (queue_name, available_at, delivered_at, id), PRIMARY KEY (id))',
            ],
            default => throw new \RuntimeException('CMS89 supports SQLite, PostgreSQL and MySQL.'),
        };
        foreach ($statements as $sql) {
            $this->addSql($sql);
        }

        // Only SQLite installations have historically started with a published blog page.
        if ($this->platform instanceof SQLitePlatform) {
            $this->seedBlog();
        }
    }

    private function seedBlog(): void
    {
        $id = bin2hex(random_bytes(16));
        $now = (new \DateTimeImmutable())->format('Y-m-d H:i:s');
        $text = 'Stories, notes, and ideas worth sharing.';
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]],
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => [
                'layout' => 'list', 'columns' => 3, 'pageSize' => 10, 'showImage' => true, 'showExcerpt' => true, 'showDate' => true,
            ]]],
        ]];
        $json = json_encode($document, JSON_THROW_ON_ERROR);
        $this->insert('content_pages', [
            'id' => $id, 'route_key' => 'blog.index', 'draft_version' => 2, 'status' => 'published',
            'title' => 'Blog', 'slug' => 'blog', 'content' => $text, 'draft_document' => $json,
            'published_title' => 'Blog', 'published_slug' => 'blog', 'published_content' => $text, 'published_document' => $json,
            'show_title' => 1, 'show_date' => 0, 'published_show_title' => 1, 'published_show_date' => 0,
            'created_at' => $now, 'updated_at' => $now, 'published_at' => $now, 'published_updated_at' => $now,
            'seo' => '[]', 'published_seo' => '[]', 'sidebar' => '[]', 'published_sidebar' => '[]',
        ]);
        $this->insert('history_revisions', [
            'id' => bin2hex(random_bytes(16)), 'type' => 'page', 'content_id' => $id,
            'content_version' => 2, 'status' => 'published', 'created_at' => $now,
            'snapshot' => json_encode([
                'title' => 'Blog', 'slug' => 'blog', 'document' => $document, 'showTitle' => true, 'showDate' => false,
                'seo' => ['title' => '', 'description' => '', 'socialTitle' => '', 'socialDescription' => '', 'socialImage' => null, 'noIndex' => false],
            ], JSON_THROW_ON_ERROR),
        ]);
    }

    /** @param array<string, int|string> $values */
    private function insert(string $table, array $values): void
    {
        $query = $this->connection->createQueryBuilder()->insert($table);
        $query->values(array_fill_keys(array_keys($values), '?'));
        $this->addSql($query->getSQL(), array_values($values));
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof AbstractMySQLPlatform;
    }
}
