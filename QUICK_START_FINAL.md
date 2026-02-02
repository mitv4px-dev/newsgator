# NewsGator - Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Start MongoDB (Terminal 1)
```bash
./mongodb-macos-x86_64-7.0.4/bin/mongod --dbpath server/data/db
```
**Wait for:** "Waiting for connections"

### Step 2: Start Backend (Terminal 2)
```bash
cd server
npm install  # First time only
npm run dev
```
**Wait for:** "Server running on port 3001"

### Step 3: Populate Database (Terminal 3)
```bash
cd server
npx ts-node src/scripts/quickPopulate.ts
```
**This will:**
- Fetch from 13+ RSS feeds
- Fetch from NewsAPI (80,000+ sources)
- Add 70-150 articles with images
- Take 10-30 seconds

### Step 4: Start Frontend (Terminal 4)
```bash
npm install  # First time only
npm run dev
```
**Wait for:** "Ready on http://localhost:3000"

### Step 5: View Your Platform
Open browser: **http://localhost:3000**

You should see:
- ✅ Featured articles with images
- ✅ Category sections (Technology, Sports, Business, etc.)
- ✅ Sidebar with trending articles
- ✅ Full article content

## 📊 What You'll Get

### Content Sources (All Legal ✅)
1. **RSS Feeds** - 13+ sources, full content, unlimited
2. **NewsAPI.org** - 80,000+ sources, 100/day quota
3. **Images** - 85%+ articles with featured images
4. **Full Text** - Complete article content

### Expected Results
- **Initial Load:** 70-150 articles
- **Daily Updates:** 700-1,500 articles (automatic)
- **Categories:** Technology, Sports, Business, Lifestyle, Showbiz
- **Images:** High-quality featured images
- **Content:** Full article text, not truncated

## 🔧 Troubleshooting

### Problem: No Articles Showing

**Check 1: Is database populated?**
```bash
mongo newsgator
db.articles.find().count()
```
If 0, run: `npx ts-node src/scripts/quickPopulate.ts`

**Check 2: Is backend running?**
```bash
curl http://localhost:3001/api/articles
```
Should return JSON with articles

**Check 3: Is frontend connecting?**
Check browser console for errors

### Problem: Backend Won't Start

**Check MongoDB is running:**
```bash
ps aux | grep mongod
```
If not running, start it (Step 1)

**Check port 3001 is free:**
```bash
lsof -i :3001
kill -9 <PID>  # If needed
```

### Problem: Images Not Loading

**Check Next.js config:**
File: `next.config.js` should have:
```javascript
images: {
  remotePatterns: [
    { hostname: '**' }
  ]
}
```

**Restart frontend** after config changes

### Problem: TypeScript Errors

**Rebuild backend:**
```bash
cd server
rm -rf dist
npm run build
```

## 📱 Platform Features

### Homepage
- **Hero Section** - Latest featured articles
- **Category Sections** - Organized by topic
- **Sidebar** - Trending, staff picks
- **Infinite Scroll** - Load more articles

### Article Pages
- **Full Content** - Complete article text
- **Featured Image** - High-quality images
- **Source Attribution** - Link to original
- **Trust Score** - Credibility indicator
- **Related Articles** - Similar content

### Category Pages
- **Filtered Content** - Articles by category
- **Category Stats** - Article counts
- **Breadcrumbs** - Easy navigation

### Search
- **Full-Text Search** - Find any article
- **Category Filter** - Narrow results
- **Real-Time** - Instant results

## 🔄 Automatic Updates

The system automatically fetches new content:

**High Priority (Every 15 min):**
- TechCrunch, The Verge, Ars Technica, Wired, Engadget

**Medium Priority (Every 30 min):**
- ESPN, CBS Sports, Bloomberg, CNBC

**Low Priority (Every 60 min):**
- Lifestyle, Showbiz sources

**You don't need to do anything!** Content updates automatically.

## 🎯 API Endpoints

### Get Articles
```bash
# All articles
curl http://localhost:3001/api/articles

# By category
curl http://localhost:3001/api/articles?category=Technology

# Single article
curl http://localhost:3001/api/articles/article-slug
```

### Trigger Manual Update
```bash
curl -X POST http://localhost:3001/api/content/aggregate \
  -H "Content-Type: application/json" \
  -d '{"categories": ["Technology"], "maxArticlesPerSource": 20}'
```

### Check System Stats
```bash
curl http://localhost:3001/api/content/stats
```

### Admin Dashboard
Open: **http://localhost:3000/admin**

## 📈 Performance Tips

### Increase Article Count
Edit `server/src/services/UnifiedContentService.ts`:
```typescript
maxArticlesPerSource: 50  // Increase from 20
```

### Add More RSS Feeds
Edit `server/src/services/UnifiedContentService.ts`:
```typescript
{
  url: 'https://your-feed.com/rss',
  sourceId: 'your-source',
  sourceName: 'Your Source',
  category: 'Technology',
}
```

### Adjust Refresh Frequency
Edit `server/src/services/AutoRefreshService.ts`:
```typescript
cron.schedule('*/10 * * * *', ...)  // Every 10 minutes
```

## 🗄️ Database Management

### View Articles
```bash
mongo newsgator

# Count by category
db.articles.aggregate([
  {$group: {_id: "$category", count: {$sum: 1}}}
])

# Recent articles
db.articles.find().sort({createdAt: -1}).limit(10).pretty()

# Articles with images
db.articles.find({"featuredImage.url": {$exists: true}}).count()
```

### Clear and Repopulate
```bash
mongo newsgator --eval "db.articles.deleteMany({})"
cd server && npx ts-node src/scripts/quickPopulate.ts
```

## 🎨 Customization

### Change Theme Colors
Edit `app/globals.css`:
```css
:root {
  --primary-color: #your-color;
  --accent-color: #your-accent;
}
```

### Modify Layout
Edit `app/page.tsx` for homepage layout

### Add Categories
1. Add to `UnifiedContentService.ts` RSS feeds
2. Update category list in `Header.tsx`
3. Add category route in `app/category/[slug]/page.tsx`

## 📚 Documentation

- **`STARTUP_GUIDE.md`** - Detailed startup instructions
- **`CONTENT_AGGREGATION_SETUP.md`** - Content sources
- **`COMPLETE_SETUP_SUMMARY.md`** - Technical overview
- **`PAYWALL_BYPASS_GUIDE.md`** - Legal warnings

## ✅ Success Checklist

After following steps 1-5, verify:

- [ ] MongoDB running (check Terminal 1)
- [ ] Backend running on port 3001 (check Terminal 2)
- [ ] Database has articles (run: `mongo newsgator` → `db.articles.count()`)
- [ ] Frontend running on port 3000 (check Terminal 4)
- [ ] Homepage shows articles with images
- [ ] Categories work (click Technology, Sports, etc.)
- [ ] Article pages load with full content
- [ ] Search works
- [ ] Images display correctly

## 🆘 Still Having Issues?

### Check All Services
```bash
# MongoDB
ps aux | grep mongod

# Backend
curl http://localhost:3001/health

# Frontend
curl http://localhost:3000

# Database
mongo newsgator --eval "db.articles.count()"
```

### View Logs
```bash
# Backend logs
cd server
tail -f logs/app.log

# Frontend logs
# Check Terminal 4 output
```

### Reset Everything
```bash
# Stop all
pkill -f mongod
pkill -f node

# Clear database
mongo newsgator --eval "db.dropDatabase()"

# Start fresh
# Follow Steps 1-5 again
```

## 🎉 You're Done!

Your NewsGator platform is now running with:
- ✅ 70-150 articles loaded
- ✅ Automatic updates every 15-60 minutes
- ✅ Full article content with images
- ✅ All legal content sources
- ✅ Beautiful, responsive design

**Visit: http://localhost:3000**

Enjoy your news aggregation platform! 🚀
