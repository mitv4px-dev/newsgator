# NewsGator Startup Guide

## Quick Start (5 Minutes)

### 1. Start MongoDB
```bash
# Terminal 1
./mongodb-macos-x86_64-7.0.4/bin/mongod --dbpath server/data/db
```

### 2. Start Backend Server
```bash
# Terminal 2
cd server
npm install
npm run dev
```

### 3. Populate Database with Content
```bash
# Terminal 3 (while server is running)
cd server
npx ts-node src/scripts/quickPopulate.ts
```

### 4. Start Frontend
```bash
# Terminal 4
npm install
npm run dev
```

### 5. View Your News Platform
Open browser: **http://localhost:3000**

## What You'll See

### Homepage
- **Featured Articles** - Latest news with images
- **Category Sections** - Technology, Sports, Business, Lifestyle, Showbiz
- **Sidebar** - Trending articles, staff picks
- **Live Activity Feed** - Real-time engagement

### Content Sources
- ✅ **RSS Feeds** - 13+ sources with full content
- ✅ **NewsAPI.org** - 80,000+ sources
- ✅ **Images** - 85%+ articles with featured images
- ✅ **Full Content** - Complete article text

## Troubleshooting

### No Articles Showing

**Problem:** Frontend shows "No articles found"

**Solution:**
```bash
# Check if database has articles
mongo newsgator
db.articles.find().count()

# If 0, run populate script
cd server
npx ts-node src/scripts/quickPopulate.ts
```

### Backend Not Starting

**Problem:** Server won't start

**Solution:**
```bash
# Check MongoDB is running
ps aux | grep mongod

# If not running, start it
./mongodb-macos-x86_64-7.0.4/bin/mongod --dbpath server/data/db

# Check port 3001 is free
lsof -i :3001
```

### Frontend Not Connecting

**Problem:** Frontend can't reach backend

**Solution:**
```bash
# Check backend is running
curl http://localhost:3001/health

# Check CORS settings in server/.env
CORS_ORIGIN=http://localhost:3000

# Restart backend after changes
```

### NewsAPI Quota Exceeded

**Problem:** "API rate limit exceeded"

**Solution:**
```bash
# Check quota
curl http://localhost:3001/api/content/stats

# Wait 24 hours or rely on RSS feeds
# RSS feeds have no limits!
```

## Content Management

### Manual Content Fetch
```bash
# Fetch from all sources
curl -X POST http://localhost:3001/api/content/aggregate \
  -H "Content-Type: application/json" \
  -d '{"categories": ["Technology"], "maxArticlesPerSource": 20}'
```

### Check System Stats
```bash
curl http://localhost:3001/api/content/stats
```

### View Admin Dashboard
Open: **http://localhost:3000/admin**

## Automatic Updates

The system automatically fetches new content:
- **Every 15 minutes** - High priority sources (Technology)
- **Every 30 minutes** - Medium priority sources (Sports, Business)
- **Every hour** - Low priority sources (Lifestyle, Showbiz)

## API Endpoints

### Articles
```bash
# Get all articles
GET http://localhost:3001/api/articles

# Get article by slug
GET http://localhost:3001/api/articles/:slug

# Get articles by category
GET http://localhost:3001/api/articles?category=Technology
```

### Categories
```bash
# Get all categories
GET http://localhost:3001/api/categories

# Get category articles
GET http://localhost:3001/api/categories/:slug/articles
```

### Search
```bash
# Search articles
GET http://localhost:3001/api/search?q=artificial+intelligence
```

### Content Aggregation
```bash
# Trigger aggregation
POST http://localhost:3001/api/content/aggregate

# Get stats
GET http://localhost:3001/api/content/stats
```

## Database Management

### View Articles
```bash
mongo newsgator

# Count articles
db.articles.find().count()

# View recent articles
db.articles.find().sort({createdAt: -1}).limit(5).pretty()

# View by category
db.articles.find({category: "Technology"}).count()

# View articles with images
db.articles.find({"featuredImage.url": {$exists: true}}).count()
```

### Clear Database
```bash
mongo newsgator

# Remove all articles
db.articles.deleteMany({})

# Remove all sources
db.sources.deleteMany({})
```

## Performance Optimization

### Expected Performance
- **Initial Load:** 70-150 articles (10-30 seconds)
- **Daily Updates:** 700-1,500 articles
- **Images:** 85%+ articles with images
- **Full Content:** 95%+ articles with complete text

### Improve Performance
```bash
# Increase MongoDB cache
./mongodb-macos-x86_64-7.0.4/bin/mongod \
  --dbpath server/data/db \
  --wiredTigerCacheSizeGB 2

# Adjust fetch frequency in AutoRefreshService
# Edit: server/src/services/AutoRefreshService.ts
```

## Development Tips

### Hot Reload
Both frontend and backend support hot reload:
- **Frontend:** Changes reflect immediately
- **Backend:** Server restarts automatically

### Debug Mode
```bash
# Backend with debug logs
cd server
LOG_LEVEL=debug npm run dev

# Frontend with debug
npm run dev
```

### Test Individual Services
```bash
cd server

# Test RSS
npx ts-node src/scripts/testContentAggregation.ts

# Test NewsAPI
curl -X POST http://localhost:3001/api/content/aggregate \
  -d '{"categories": ["Technology"], "maxArticlesPerSource": 5}'
```

## Production Deployment

### Environment Variables
```bash
# server/.env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db
NEWS_API_KEY=your-api-key
CORS_ORIGIN=https://your-domain.com
ENABLE_PAYWALL_BYPASS=false  # ALWAYS FALSE
```

### Build
```bash
# Backend
cd server
npm run build
npm start

# Frontend
npm run build
npm start
```

### Process Management
```bash
# Use PM2 for production
npm install -g pm2

# Start backend
cd server
pm2 start dist/index.js --name newsgator-api

# Start frontend
pm2 start npm --name newsgator-web -- start

# Monitor
pm2 monit
```

## Monitoring

### Health Check
```bash
curl http://localhost:3001/health
```

### Auto-Refresh Status
```bash
curl http://localhost:3001/api/admin/auto-refresh/stats
```

### System Stats
```bash
curl http://localhost:3001/api/content/stats
```

## Common Commands

```bash
# Start everything
./start-all.sh  # (create this script)

# Stop everything
./stop-all.sh

# Reset database
mongo newsgator --eval "db.dropDatabase()"

# Repopulate
cd server && npx ts-node src/scripts/quickPopulate.ts

# View logs
tail -f server/logs/app.log
```

## Support

### Documentation
- `CONTENT_AGGREGATION_SETUP.md` - Content sources
- `PAYWALL_BYPASS_GUIDE.md` - Legal warnings
- `COMPLETE_SETUP_SUMMARY.md` - Technical details
- `AUTO_REFRESH_SYSTEM.md` - Automatic updates

### Check Status
```bash
# All services running?
ps aux | grep -E "mongod|node"

# Ports in use?
lsof -i :3000  # Frontend
lsof -i :3001  # Backend
lsof -i :27017 # MongoDB
```

## Success Checklist

- [ ] MongoDB running on port 27017
- [ ] Backend running on port 3001
- [ ] Frontend running on port 3000
- [ ] Database populated with articles
- [ ] Articles visible on homepage
- [ ] Images loading correctly
- [ ] Categories working
- [ ] Search functioning
- [ ] Auto-refresh active

## Next Steps

1. ✅ Customize RSS feeds in `UnifiedContentService.ts`
2. ✅ Adjust refresh frequency in `AutoRefreshService.ts`
3. ✅ Add more categories
4. ✅ Customize frontend styling
5. ✅ Set up production deployment

---

**Your news platform is ready! 🎉**

Visit **http://localhost:3000** to see your content.
