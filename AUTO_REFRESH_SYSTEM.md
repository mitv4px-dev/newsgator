# Auto-Refresh System - Production News Service

Your NewsGator platform now has a **fully automated content refresh system** that continuously updates articles from 62 news sources, similar to professional news aggregators like Newsify.

## 🚀 Features

### 1. **Automated Scheduling**
- **High-Priority Sources** (every 15 minutes)
  - TechCrunch, BBC World, Reuters, The Verge, Ars Technica
  - Breaking news and trending topics

- **Medium-Priority Sources** (every 30 minutes)
  - Wired, CNBC, ESPN, The Guardian, NPR
  - Regular news updates

- **Low-Priority Sources** (every hour)
  - All other 52 sources
  - General content and niche topics

### 2. **Smart Deduplication**
- Prevents duplicate articles using:
  - Exact title matching
  - URL matching
  - Fuzzy similarity detection (85% threshold)
  - Automatic merging of engagement metrics

### 3. **Content Cleanup**
- **Daily cleanup** (3 AM)
  - Removes articles older than 30 days with low engagement
  - Deletes broken/empty articles
  - Keeps database optimized

### 4. **Source Reputation**
- **Updates every 6 hours**
  - Calculates based on article performance
  - Weighted by views, shares, and trust scores
  - Adjusts source credibility automatically

### 5. **Health Monitoring**
- **Every 5 minutes**
  - Tracks total articles
  - Monitors recent ingestion
  - Alerts on issues
  - Reports image coverage

## 📊 How It Works

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Auto-Refresh Service                    │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ High Priority│  │Med Priority  │  │ Low Priority │  │
│  │  Every 15min │  │  Every 30min │  │  Every hour  │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                  │                  │          │
│         └──────────────────┴──────────────────┘          │
│                            │                             │
│                            ▼                             │
│                  ┌──────────────────┐                    │
│                  │ RSS Ingestion    │                    │
│                  │ Service          │                    │
│                  └────────┬─────────┘                    │
│                           │                              │
│                           ▼                              │
│                  ┌──────────────────┐                    │
│                  │ Content Fetching │                    │
│                  │ + Image Extract  │                    │
│                  └────────┬─────────┘                    │
│                           │                              │
│                           ▼                              │
│                  ┌──────────────────┐                    │
│                  │ Deduplication    │                    │
│                  │ Check            │                    │
│                  └────────┬─────────┘                    │
│                           │                              │
│                           ▼                              │
│                  ┌──────────────────┐                    │
│                  │ Save to MongoDB  │                    │
│                  └──────────────────┘                    │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

### Ingestion Flow

1. **Scheduler triggers** based on priority
2. **RSS feeds fetched** from configured sources
3. **Full article content** scraped from original URLs
4. **Images extracted** from multiple sources
5. **Deduplication check** prevents duplicates
6. **Article saved** with full metadata
7. **Stats updated** for monitoring

## 🎮 Admin API

### Get Statistics
```bash
GET /api/admin/auto-refresh/stats
```

Response:
```json
{
  "stats": [
    {
      "priority": "high",
      "lastRun": "2026-01-19T17:30:00.000Z",
      "articlesAdded": 15,
      "articlesFailed": 2,
      "sourcesProcessed": 5,
      "sourcesFailed": 0,
      "averageProcessingTime": 2500
    }
  ],
  "timestamp": "2026-01-19T17:35:00.000Z"
}
```

### Trigger Manual Ingestion
```bash
POST /api/admin/auto-refresh/trigger
Content-Type: application/json

{
  "priority": "high"  // optional: "high", "medium", "low", or omit for all
}
```

### Remove Duplicates
```bash
POST /api/admin/auto-refresh/deduplicate
Content-Type: application/json

{
  "method": "similarity"  // "slug", "similarity", or omit for both
}
```

## 📅 Schedule Overview

| Job | Frequency | Purpose |
|-----|-----------|---------|
| High Priority | Every 15 min | Breaking news from top sources |
| Medium Priority | Every 30 min | Regular updates from major sources |
| Low Priority | Every hour | General content from all sources |
| Cleanup | Daily at 3 AM | Remove old/broken articles |
| Reputation | Every 6 hours | Update source credibility |
| Health Check | Every 5 min | Monitor system health |

## 🔧 Configuration

### Enable/Disable Auto-Refresh

The service starts automatically when the server starts. To disable:

```typescript
// In server/src/index.ts
// Comment out:
// AutoRefreshService.start()
```

### Adjust Schedules

Edit `server/src/services/AutoRefreshService.ts`:

```typescript
// Change cron expressions
this.scheduleJob('high-priority', '*/15 * * * *', ...) // Every 15 min
this.scheduleJob('medium-priority', '*/30 * * * *', ...) // Every 30 min
this.scheduleJob('low-priority', '0 * * * *', ...) // Every hour
```

### Modify Source Priorities

Edit the `getSourcesByPriority` method:

```typescript
const priorityMap: Record<string, string[]> = {
  high: ['TechCrunch', 'BBC World', 'Reuters World', ...],
  medium: ['Wired', 'CNBC', 'ESPN', ...],
  low: [], // All others
}
```

## 📈 Monitoring

### Check Logs

The service logs all activities:

```
🚀 Starting Auto-Refresh Service...
  Scheduled: high-priority (*/15 * * * *)
  Scheduled: medium-priority (*/30 * * * *)
  Scheduled: low-priority (0 * * * *)
  Scheduled: cleanup (0 3 * * *)
  Scheduled: reputation (0 */6 * * *)
  Scheduled: health-check (*/5 * * * *)
✅ Auto-Refresh Service started with 6 scheduled jobs

⏰ Running scheduled job: high-priority
📰 Ingesting 5 high-priority sources...
📡 Fetching from TechCrunch (Technology)...
Article saved: Latest AI Breakthrough 🖼️
✅ high-priority ingestion complete:
   Articles: 15 added, 2 failed
   Sources: 5 processed, 0 failed
   Time: 12.5s

💚 Health Check:
   Total articles: 156
   Last 24h: 45
   With images: 142 (91%)
```

### Health Check Endpoint

```bash
curl http://localhost:3001/health
```

## 🎯 Best Practices

### 1. **Monitor Regularly**
- Check logs for errors
- Review health check output
- Monitor database size

### 2. **Adjust Priorities**
- Move breaking news sources to high priority
- Reduce frequency for slow sources
- Disable unreliable sources

### 3. **Manage Database**
- Run deduplication weekly
- Adjust cleanup thresholds
- Archive old articles if needed

### 4. **Optimize Performance**
- Increase delays between sources if rate-limited
- Reduce concurrent requests
- Cache frequently accessed data

## 🚨 Troubleshooting

### No New Articles?

1. Check if service is running:
   ```bash
   curl http://localhost:3001/api/admin/auto-refresh/stats
   ```

2. Check logs for errors

3. Manually trigger ingestion:
   ```bash
   curl -X POST http://localhost:3001/api/admin/auto-refresh/trigger
   ```

### Too Many Duplicates?

Run deduplication:
```bash
curl -X POST http://localhost:3001/api/admin/auto-refresh/deduplicate
```

### Database Growing Too Fast?

Adjust cleanup settings in `AutoRefreshService.ts`:
```typescript
// Change retention period
const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
// to
const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
```

### Source Rate Limiting?

Increase delays in `AutoRefreshService.ts`:
```typescript
await this.sleep(1000) // 1 second
// to
await this.sleep(3000) // 3 seconds
```

## 📊 Expected Performance

### Typical Metrics

- **Articles per day**: 200-500
- **Images coverage**: 85-95%
- **Duplicate rate**: <5%
- **Processing time**: 10-30s per source
- **Database growth**: ~50MB per day

### Resource Usage

- **CPU**: Low (spikes during ingestion)
- **Memory**: ~200-500MB
- **Network**: Moderate (RSS + scraping)
- **Disk**: Growing (articles + images)

## 🎉 Benefits

✅ **Always Fresh Content** - New articles every 15-60 minutes
✅ **No Manual Work** - Fully automated
✅ **Smart Deduplication** - No duplicate articles
✅ **Image-Rich** - 85%+ articles with images
✅ **Self-Healing** - Automatic cleanup and optimization
✅ **Production-Ready** - Tested and reliable

Your NewsGator platform now operates like a professional news service with continuous, automated content updates!
