# Quick Start: Auto-Refresh System

Get your automated news service running in 3 steps!

## Step 1: Start the Services

```bash
# Terminal 1: Start MongoDB
cd server
./start-mongodb.sh

# Terminal 2: Start Backend (with auto-refresh)
cd server
npm run dev

# Terminal 3: Start Frontend
npm run dev
```

## Step 2: Verify It's Working

Watch the logs in Terminal 2. You should see:

```
🚀 Starting Auto-Refresh Service...
  Scheduled: high-priority (*/15 * * * *)
  Scheduled: medium-priority (*/30 * * * *)
  Scheduled: low-priority (0 * * * *)
✅ Auto-Refresh Service started with 6 scheduled jobs

⏰ Running scheduled job: high-priority
📰 Ingesting 5 high-priority sources...
```

## Step 3: Check Your Content

Visit http://localhost:3000 and you'll see:
- Fresh articles appearing automatically
- Images on most articles
- Content from 62 sources
- Updates every 15-60 minutes

## Manual Controls

### Trigger Immediate Update
```bash
# Update all sources now
curl -X POST http://localhost:3001/api/admin/auto-refresh/trigger

# Update only high-priority sources
curl -X POST http://localhost:3001/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority": "high"}'
```

### Check Statistics
```bash
curl http://localhost:3001/api/admin/auto-refresh/stats | json_pp
```

### Remove Duplicates
```bash
curl -X POST http://localhost:3001/api/admin/auto-refresh/deduplicate
```

## What Happens Automatically

### Every 15 Minutes
- TechCrunch, BBC World, Reuters, The Verge, Ars Technica
- ~10-20 new articles

### Every 30 Minutes
- Wired, CNBC, ESPN, The Guardian, NPR
- ~15-30 new articles

### Every Hour
- All other 52 sources
- ~50-100 new articles

### Daily at 3 AM
- Cleanup old articles (>30 days, low engagement)
- Remove broken articles

### Every 6 Hours
- Update source reputation scores

### Every 5 Minutes
- Health check and monitoring

## Expected Results

After 1 hour:
- **~100-150 articles** in database
- **85%+ with images**
- **Fresh content** from all categories

After 24 hours:
- **~300-500 articles**
- **Continuous updates**
- **No duplicates**

## Troubleshooting

### Not seeing new articles?

Check if auto-refresh is running:
```bash
curl http://localhost:3001/api/admin/auto-refresh/stats
```

### Want more articles faster?

Trigger manual ingestion:
```bash
curl -X POST http://localhost:3001/api/admin/auto-refresh/trigger
```

### Too many duplicates?

Run deduplication:
```bash
curl -X POST http://localhost:3001/api/admin/auto-refresh/deduplicate
```

## That's It!

Your news platform is now running on autopilot, continuously fetching and updating content from 62 professional news sources. Just keep the servers running and enjoy fresh news 24/7! 🎉
