# NewsGator Platform Setup Guide

## Overview

This guide will help you set up and populate the NewsGator platform with **67 news sources** across all categories.

## Current Source Count: 67 Sources

### By Category
- **Technology**: 19 sources (AI, Science, Space, Automotive, Environment)
- **Business**: 9 sources (Finance, Markets, Crypto)
- **Sports**: 5 sources (Multiple leagues and coverage)
- **World News**: 11 sources (International, Regional)
- **Entertainment/Showbiz**: 12 sources (Film, Music, Gaming)
- **Lifestyle**: 11 sources (Food, Travel, Design, Fashion, Health)

### By Trust Tier
- **High Trust (85)**: 45 sources
- **Medium Trust (70)**: 22 sources

### By Region
- **US**: 35 sources
- **UK**: 14 sources
- **Global**: 8 sources
- **Europe**: 4 sources
- **Asia**: 4 sources
- **Other**: 2 sources

## Prerequisites

1. **Node.js 18+** installed
2. **MongoDB** running locally or remotely
3. **Git** for version control

## Quick Start

### 1. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
```

### 2. Configure Environment

Create `server/.env` file:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/news-platform

# Server
PORT=3001
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d

# Optional: Elasticsearch (for advanced search)
ELASTICSEARCH_NODE=http://localhost:9200

# Optional: Redis (for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Start MongoDB

```bash
# macOS with Homebrew
brew services start mongodb-community

# Or manually
mongod --dbpath /path/to/data
```

### 4. Choose Your Population Method

#### Option A: Seed with Sample Data (Fastest - No Internet Required)

Creates 5 sample articles per source (335 total articles):

```bash
cd server
npm run seed
```

**Advantages:**
- Works offline
- Instant results
- Consistent data for testing
- No rate limiting issues

**Use when:**
- Testing the platform
- Developing features
- No internet connection
- Quick demo needed

#### Option B: Populate from Real RSS Feeds (Production Data)

Fetches real articles from all 67 RSS feeds:

```bash
cd server
npm run populate
```

**Advantages:**
- Real, current news content
- Actual article diversity
- Production-ready data
- Trust scores based on real sources

**Use when:**
- Setting up production
- Need real content
- Testing with actual data
- Demonstrating to stakeholders

**Note:** This may take 5-10 minutes depending on network speed and RSS feed availability.

### 5. Start the Platform

```bash
# Terminal 1: Start backend server
cd server
npm run dev

# Terminal 2: Start frontend
cd ..
npm run dev
```

Visit:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## Verification

### Check Database Population

```bash
# Connect to MongoDB
mongosh news-platform

# Check article count
db.articles.countDocuments()

# Check sources
db.sources.countDocuments()

# Check by category
db.articles.aggregate([
  { $group: { _id: "$category", count: { $sum: 1 } } }
])
```

### Test API Endpoints

```bash
# Get all articles
curl http://localhost:3001/api/articles

# Get articles by category
curl http://localhost:3001/api/articles?category=Technology

# Get sources
curl http://localhost:3001/api/admin/sources

# Check health
curl http://localhost:3001/api/health
```

## Data Management

### Clear All Data

```bash
mongosh news-platform --eval "db.dropDatabase()"
```

### Re-populate

```bash
cd server
npm run seed  # or npm run populate
```

### Update Existing Data

The ingestion scheduler runs automatically when the server starts. It will:
- Fetch new articles every 15-60 minutes (based on source config)
- Update trust scores
- Detect and merge duplicates

### Manual Trigger

```bash
# Trigger ingestion for all sources
curl -X POST http://localhost:3001/api/ingestion/trigger-all

# Trigger specific source
curl -X POST http://localhost:3001/api/ingestion/trigger \
  -H "Content-Type: application/json" \
  -d '{"sourceId": "techcrunch"}'
```

## Source Categories Breakdown

### Technology (19 sources)
- **Core Tech**: TechCrunch, The Verge, Wired, Ars Technica, CNET, Engadget
- **Developer**: Hacker News, MIT Technology Review
- **Science**: BBC Science, Scientific American, Nature News, New Scientist
- **Space**: Space.com, NASA News
- **Automotive**: Autoblog, Car and Driver
- **Environment**: Grist, Treehugger

### Business (9 sources)
- **Finance**: BBC Business, CNBC, Forbes, Bloomberg, MarketWatch, Financial Times
- **Crypto**: CoinDesk, Cointelegraph

### Sports (5 sources)
- ESPN, BBC Sport, Sky Sports, Sports Illustrated, Bleacher Report

### World News (11 sources)
- **Major**: BBC World, Reuters, NPR, CNN, ABC News, The Guardian
- **International**: Al Jazeera, France 24, Deutsche Welle
- **Regional**: South China Morning Post, The Japan Times

### Entertainment/Showbiz (12 sources)
- **Film/TV**: Variety, Hollywood Reporter, Entertainment Weekly, BBC Entertainment
- **Music**: Pitchfork, Rolling Stone
- **Gaming**: IGN, Polygon, Kotaku

### Lifestyle (11 sources)
- **Food**: Bon Appétit, Serious Eats, Food52
- **Fashion**: GQ, Vogue, Men's Health
- **Design**: Dezeen, ArchDaily
- **Travel**: Lonely Planet, Condé Nast Traveler
- **General**: Lifehacker

## Troubleshooting

### MongoDB Connection Issues

```bash
# Check if MongoDB is running
ps aux | grep mongod

# Check connection
mongosh --eval "db.adminCommand('ping')"
```

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001

# Kill process
kill -9 <PID>
```

### RSS Feed Failures

Some feeds may be temporarily unavailable. Check logs:

```bash
cd server
npm run dev
# Watch for fetch errors in console
```

### No Articles Appearing

1. Check database has articles: `db.articles.countDocuments()`
2. Verify API is returning data: `curl http://localhost:3001/api/articles`
3. Check frontend is fetching: Open browser DevTools Network tab
4. Ensure MongoDB is running

## Performance Optimization

### For Development
- Use `npm run seed` for fast, consistent data
- Disable unused sources in `newsSources.ts`
- Reduce `SAMPLE_ARTICLES_PER_SOURCE` in seed script

### For Production
- Use `npm run populate` for real data
- Enable Redis caching
- Set up Elasticsearch for search
- Configure CDN for static assets
- Use MongoDB indexes (already configured)

## Next Steps

1. ✅ Platform is populated with articles
2. ✅ Browse categories at http://localhost:3000
3. ✅ Test search functionality
4. ✅ View individual articles
5. ✅ Check trust scores and source attribution

## Additional Features

### Enable Automatic Updates

The server automatically fetches new articles based on configured schedules. No additional setup needed!

### Add More Sources

Edit `server/src/config/newsSources.ts` and add new RSS feeds, then run:

```bash
npm run populate
```

### Monitor Ingestion

Check logs for fetch status:
- ✓ Successful fetches
- ⚠ Warnings
- ✗ Failed fetches

## Support

For issues or questions:
1. Check logs in server console
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Review `SOURCE_MANAGEMENT.md` for detailed source management

---

**Platform Status**: ✅ Ready for use with 67 configured sources
**Last Updated**: January 8, 2026
