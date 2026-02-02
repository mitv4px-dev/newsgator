# Content Aggregation Setup Guide

## Overview

NewsGator now uses a **unified content aggregation system** that prioritizes **LEGAL** methods:

1. ✅ **RSS Feeds** (Priority 1) - Full-text content, legal, no limits
2. ✅ **NewsAPI.org** (Priority 2) - 80,000+ sources, legal, structured
3. ✅ **Direct Fetching** (Priority 3) - Legal content extraction
4. ⚠️ **Paywall Bypass** (Priority 4) - LAST RESORT, see legal warnings

## Quick Start

### 1. Configure API Keys

Edit `server/.env`:

```bash
# NewsAPI.org (REQUIRED)
NEWS_API_KEY=e6b60b5f7988404181c8cf25d5b1fa05

# Paywall Bypass (KEEP FALSE)
ENABLE_PAYWALL_BYPASS=false
```

### 2. Start Content Aggregation

```bash
# Manual aggregation
curl -X POST http://localhost:3001/api/content/aggregate \
  -H "Content-Type: application/json" \
  -d '{
    "categories": ["Technology", "Sports", "Business"],
    "maxArticlesPerSource": 20,
    "enableBypass": false
  }'

# Check stats
curl http://localhost:3001/api/content/stats
```

### 3. Automated Aggregation

The system automatically aggregates content every 15-30 minutes via `AutoRefreshService`.

## Content Sources

### 1. RSS Feeds (LEGAL ✅)

**Advantages:**
- ✅ Completely legal
- ✅ Full article content
- ✅ No API limits
- ✅ Real-time updates
- ✅ No rate limiting

**Configured Sources:**

**Technology:**
- Ars Technica: `https://feeds.arstechnica.com/arstechnica/index`
- TechCrunch: `https://techcrunch.com/feed/`
- The Verge: `https://www.theverge.com/rss/index.xml`
- Wired: `https://www.wired.com/feed/rss`
- Engadget: `https://www.engadget.com/rss.xml`

**Sports:**
- ESPN: `https://www.espn.com/espn/rss/news`
- CBS Sports: `https://www.cbssports.com/rss/headlines/`

**Business:**
- Bloomberg: `https://feeds.bloomberg.com/markets/news.rss`
- CNBC: `https://www.cnbc.com/id/100003114/device/rss/rss.html`

**General News:**
- The Guardian: `https://www.theguardian.com/world/rss`
- NPR: `https://www.npr.org/rss/rss.php?id=1001`
- NY Times Tech: `https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml`

### 2. NewsAPI.org (LEGAL ✅)

**Advantages:**
- ✅ Completely legal
- ✅ 80,000+ sources
- ✅ Structured data
- ✅ Reliable API
- ✅ Good coverage

**Limitations:**
- ⚠️ 100 requests/day (free tier)
- ⚠️ Content may be truncated
- ⚠️ Requires API key

**API Key:** Already configured in `.env`

**Usage:**
```typescript
import { getNewsAPIService } from './services/NewsAPIService';

const newsAPI = getNewsAPIService();
const result = await newsAPI.fetchArticles({
  category: 'technology',
  country: 'us',
  pageSize: 20,
});
```

### 3. Direct Content Fetching (LEGAL ✅)

**Advantages:**
- ✅ Legal (respects robots.txt)
- ✅ Full article content
- ✅ No API needed
- ✅ Automatic fallback

**How it works:**
- RSS provides article URL
- System fetches full content
- Extracts text and images
- Falls back to RSS content if fetch fails

### 4. Paywall Bypass (⚠️ LAST RESORT)

**Status:** DISABLED by default

**Legal Warnings:**
- ❌ May be ILLEGAL
- ❌ Violates Terms of Service
- ❌ Harms journalism
- ❌ Copyright infringement risk

**See:** `PAYWALL_BYPASS_GUIDE.md` for complete legal warnings

**DO NOT ENABLE IN PRODUCTION**

## API Endpoints

### Aggregate Content

```bash
POST /api/content/aggregate
{
  "categories": ["Technology", "Sports"],
  "maxArticlesPerSource": 20,
  "enableBypass": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalArticles": 150,
    "bySource": {
      "rss": 100,
      "newsapi": 50,
      "direct": 0,
      "bypass": 0
    },
    "failed": 5,
    "duration": 12500
  }
}
```

### Get Statistics

```bash
GET /api/content/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "enabledSources": ["rss", "newsapi", "direct"],
    "rssFeeds": 13,
    "newsApiQuota": 95,
    "bypassEnabled": false
  }
}
```

### List Sources

```bash
GET /api/content/sources
```

## Integration with Auto-Refresh

The `UnifiedContentService` is integrated with `AutoRefreshService`:

```typescript
// server/src/services/AutoRefreshService.ts
import UnifiedContentService from './UnifiedContentService';

// High priority refresh (every 15 minutes)
cron.schedule('*/15 * * * *', async () => {
  await UnifiedContentService.aggregateContent({
    categories: ['Technology'],
    maxArticlesPerSource: 10,
  });
});
```

## Content Flow

```
┌─────────────────────────────────────────────────┐
│  UnifiedContentService                          │
│                                                  │
│  Priority 1: RSS Feeds (LEGAL ✅)               │
│  ├─ Fetch from 13+ RSS sources                  │
│  ├─ Extract full content                        │
│  ├─ Extract images                              │
│  └─ Save to database                            │
│                                                  │
│  Priority 2: NewsAPI.org (LEGAL ✅)             │
│  ├─ Fetch from 80,000+ sources                  │
│  ├─ Structured data                             │
│  ├─ Rate limit: 100/day                         │
│  └─ Save to database                            │
│                                                  │
│  Priority 3: Direct Fetch (LEGAL ✅)            │
│  ├─ Automatic fallback                          │
│  ├─ Full content extraction                     │
│  └─ Respects robots.txt                         │
│                                                  │
│  Priority 4: Paywall Bypass (⚠️ DISABLED)       │
│  └─ See PAYWALL_BYPASS_GUIDE.md                 │
└─────────────────────────────────────────────────┘
```

## Adding New RSS Feeds

Edit `server/src/services/UnifiedContentService.ts`:

```typescript
private getRSSFeedsForCategories(categories: string[]) {
  const allFeeds = [
    // Add your feed here
    {
      url: 'https://example.com/feed.xml',
      sourceId: 'example',
      sourceName: 'Example News',
      category: 'Technology',
    },
    // ... existing feeds
  ];
}
```

## Best Practices

### 1. Use RSS First ✅
```typescript
// RSS provides full content legally
const result = await RSSIngestionService.ingestFeed({
  url: 'https://feeds.example.com/rss',
  sourceId: 'example',
  sourceName: 'Example',
  category: 'Technology',
});
```

### 2. Use NewsAPI for Coverage ✅
```typescript
// Wide coverage, structured data
const newsAPI = getNewsAPIService();
const result = await newsAPI.fetchArticles({
  category: 'technology',
  pageSize: 20,
});
```

### 3. Monitor Quotas
```typescript
// Check remaining NewsAPI quota
const stats = await UnifiedContentService.getStats();
console.log(`NewsAPI quota: ${stats.newsApiQuota}/100`);
```

### 4. Never Enable Bypass in Production ❌
```bash
# ALWAYS keep this false
ENABLE_PAYWALL_BYPASS=false
```

## Troubleshooting

### RSS Feed Not Working

```bash
# Test individual feed
curl "https://feeds.arstechnica.com/arstechnica/index"

# Check logs
tail -f server/logs/app.log | grep RSS
```

### NewsAPI Quota Exceeded

```bash
# Check quota
curl http://localhost:3001/api/content/stats

# Wait 24 hours or upgrade plan
# Free tier: 100 requests/day
# Paid tier: Up to 250,000 requests/day
```

### Content Not Appearing

```bash
# Check database
mongo newsgator
db.articles.find().count()
db.articles.find().sort({createdAt: -1}).limit(5)

# Check aggregation
curl -X POST http://localhost:3001/api/content/aggregate
```

## Performance

### Expected Results

**Per Aggregation Run:**
- RSS: 50-100 articles
- NewsAPI: 20-50 articles
- Total: 70-150 articles
- Duration: 10-30 seconds

**Daily Totals:**
- RSS: 500-1000 articles
- NewsAPI: 200-500 articles (quota limited)
- Total: 700-1500 articles/day

### Optimization

```typescript
// Adjust frequency in AutoRefreshService
cron.schedule('*/30 * * * *', async () => {
  // Run every 30 minutes instead of 15
  await UnifiedContentService.aggregateContent();
});
```

## Monitoring

### Dashboard

Access admin dashboard:
```
http://localhost:3000/admin
```

### API Monitoring

```bash
# Get stats
curl http://localhost:3001/api/content/stats

# Check auto-refresh status
curl http://localhost:3001/api/admin/auto-refresh/stats
```

## Legal Compliance

### ✅ What's Legal

1. **RSS Feeds** - Publishers provide these for aggregation
2. **NewsAPI** - Licensed content with proper attribution
3. **Direct Fetching** - Respects robots.txt and ToS
4. **Attribution** - Always link to original source

### ❌ What's Not Legal

1. **Paywall Bypass** - May violate CFAA, DMCA, ToS
2. **Removing Attribution** - Copyright infringement
3. **Republishing** - Without permission
4. **Scraping** - Against robots.txt or ToS

## Support Journalism

Quality journalism requires funding. Consider:

1. **Subscribe** to news organizations
2. **Donate** to nonprofit news
3. **Share** articles with attribution
4. **Encourage** users to subscribe

## Resources

- [NewsAPI.org](https://newsapi.org/) - Get API key
- [RSS Best Practices](https://www.rssboard.org/rss-specification)
- [robots.txt Specification](https://www.robotstxt.org/)
- [Copyright Basics](https://www.copyright.gov/)

## Summary

✅ **Use RSS feeds** - Full content, legal, unlimited
✅ **Use NewsAPI** - Wide coverage, legal, structured
✅ **Respect copyright** - Always attribute sources
❌ **Don't bypass paywalls** - Illegal and unethical

The system is configured to prioritize legal methods and provide high-quality content aggregation without compromising ethics or legality.
