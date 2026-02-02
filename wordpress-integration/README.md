# NewsGator WordPress Integration

Automatically sync articles from your NewsGator platform to WordPress.

## What This Does

- ✅ Syncs articles from NewsGator API to WordPress posts
- ✅ Downloads and attaches featured images
- ✅ Maps categories automatically
- ✅ Preserves article metadata (source, trust score, author)
- ✅ Prevents duplicates
- ✅ Runs automatically every 15 minutes
- ✅ Manual sync option available

## Installation

### Step 1: Install the Plugin

1. Copy the `newsgator-sync.php` file to your WordPress plugins directory:
   ```
   wp-content/plugins/newsgator-sync/newsgator-sync.php
   ```

2. Go to WordPress Admin → Plugins
3. Find "NewsGator Sync" and click "Activate"

### Step 2: Configure the Plugin

1. Go to WordPress Admin → NewsGator
2. Configure settings:
   - **API URL**: Your NewsGator API endpoint (e.g., `http://your-server.com:3001/api`)
   - **Auto Publish**: Check to automatically publish articles (or leave unchecked for drafts)
   - **Sync Images**: Check to download featured images
   - **Default Category**: Select a fallback category

3. Click "Save Changes"

### Step 3: Run First Sync

Click the "Sync Now" button to import your first batch of articles.

## How It Works

### Automatic Sync
- Runs every 15 minutes automatically
- Fetches latest 50 articles from NewsGator API
- Creates WordPress posts with all metadata
- Downloads featured images
- Maps categories

### What Gets Synced

Each article includes:
- Title
- Full content
- Excerpt
- Author
- Publication date
- Category
- Tags
- Featured image
- Source information
- Trust score

### Custom Fields

The plugin adds these custom fields to each post:
- `newsgator_slug` - Original article slug
- `newsgator_source` - Source name
- `newsgator_trust_score` - Trust score (0-100)
- `newsgator_author` - Original author

## Usage

### Manual Sync
Go to WordPress Admin → NewsGator and click "Sync Now"

### View Statistics
The admin page shows:
- Last sync time
- Articles synced
- Articles skipped (duplicates)

### Displaying Source Information

Add this to your theme's `single.php`:

```php
<?php
$source = get_post_meta(get_the_ID(), 'newsgator_source', true);
$trust_score = get_post_meta(get_the_ID(), 'newsgator_trust_score', true);

if ($source) {
    echo '<p class="article-source">Source: ' . esc_html($source) . '</p>';
}

if ($trust_score) {
    echo '<p class="trust-score">Trust Score: ' . esc_html($trust_score) . '/100</p>';
}
?>
```

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  NewsGator Platform                  │
│  (Next.js Frontend + Express Backend + MongoDB)     │
│                                                       │
│  ┌──────────────────────────────────────┐           │
│  │ Auto-Refresh Service                 │           │
│  │ - Fetches from 62 RSS sources        │           │
│  │ - Updates every 15-60 minutes        │           │
│  │ - Extracts images                    │           │
│  └──────────────┬───────────────────────┘           │
│                 │                                     │
│                 ▼                                     │
│  ┌──────────────────────────────────────┐           │
│  │ REST API (/api/articles)             │           │
│  └──────────────┬───────────────────────┘           │
└─────────────────┼───────────────────────────────────┘
                  │
                  │ HTTP Request
                  │
                  ▼
┌─────────────────────────────────────────────────────┐
│              WordPress Installation                  │
│                                                       │
│  ┌──────────────────────────────────────┐           │
│  │ NewsGator Sync Plugin                │           │
│  │ - Fetches articles every 15 min     │           │
│  │ - Creates WordPress posts            │           │
│  │ - Downloads images                   │           │
│  │ - Prevents duplicates                │           │
│  └──────────────┬───────────────────────┘           │
│                 │                                     │
│                 ▼                                     │
│  ┌──────────────────────────────────────┐           │
│  │ WordPress Database                   │           │
│  │ (Posts, Meta, Images)                │           │
│  └──────────────────────────────────────┘           │
└─────────────────────────────────────────────────────┘
```

## Requirements

- WordPress 5.0 or higher
- PHP 7.4 or higher
- NewsGator backend running and accessible
- `allow_url_fopen` enabled (for image downloads)

## Configuration Options

### Change Sync Frequency

Edit the plugin file and change:
```php
private $sync_interval = 900; // 15 minutes (in seconds)
```

To:
```php
private $sync_interval = 1800; // 30 minutes
```

### Fetch More Articles Per Sync

Change the API call:
```php
$response = wp_remote_get($api_url . '/articles?limit=50');
```

To:
```php
$response = wp_remote_get($api_url . '/articles?limit=100');
```

### Filter by Category

Sync only specific categories:
```php
$response = wp_remote_get($api_url . '/articles?category=Technology&limit=50');
```

## Troubleshooting

### Articles Not Syncing?

1. Check API URL is correct
2. Verify NewsGator backend is running
3. Check WordPress error logs
4. Try manual sync to see error messages

### Images Not Downloading?

1. Check "Sync Images" is enabled
2. Verify `allow_url_fopen` is enabled in PHP
3. Check file permissions on `wp-content/uploads`
4. Verify image URLs are accessible

### Duplicates Appearing?

The plugin uses the `newsgator_slug` meta field to prevent duplicates. If you see duplicates:
1. Check if the slug is being saved correctly
2. Verify the meta query is working

## Advanced: Custom Post Type

To sync to a custom post type instead of regular posts:

```php
$post_data = array(
    'post_type' => 'news_article', // Your custom post type
    'post_title' => $article['title'],
    // ... rest of the data
);
```

## Benefits of This Approach

✅ **Best of Both Worlds**
- Keep NewsGator's powerful aggregation
- Use WordPress for publishing and SEO

✅ **Automatic Updates**
- Fresh content every 15 minutes
- No manual work required

✅ **SEO Friendly**
- WordPress handles SEO
- Proper permalinks
- Sitemap generation

✅ **Flexible**
- Use any WordPress theme
- Add custom fields
- Extend functionality

## Alternative: Direct WordPress Publishing

If you want to skip the WordPress plugin and publish directly from NewsGator, you can:

1. Add WordPress REST API client to NewsGator backend
2. Publish articles directly when ingested
3. More complex but more integrated

Let me know if you want this approach instead!
