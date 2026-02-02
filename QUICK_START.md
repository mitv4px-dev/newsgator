# NewsGator Quick Start 🚀

## 67 News Sources Ready to Go!

### 1️⃣ Install Dependencies
```bash
npm install
cd server && npm install
```

### 2️⃣ Start MongoDB
```bash
mongod
# or: brew services start mongodb-community
```

### 3️⃣ Choose Your Data

**Fast Setup (Sample Data - 1 minute)**
```bash
cd server
npm run seed
```
Creates 335 sample articles instantly.

**Real News (RSS Feeds - 10 minutes)**
```bash
cd server
npm run populate
```
Fetches 4,000-20,000 real articles from 67 sources.

### 4️⃣ Start the Platform

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 5️⃣ Browse
- Frontend: http://localhost:3000
- API: http://localhost:3001

## What You Get

✅ **67 News Sources** across 6 categories
✅ **19 Technology** sources (AI, Space, Science, Automotive)
✅ **11 World News** sources (International coverage)
✅ **12 Entertainment** sources (Film, Music, Gaming)
✅ **11 Lifestyle** sources (Food, Travel, Design)
✅ **9 Business** sources (Finance, Crypto)
✅ **5 Sports** sources

## Categories

- **Technology**: TechCrunch, Wired, Hacker News, NASA, MIT Tech Review...
- **World**: BBC, Reuters, CNN, Al Jazeera, Guardian...
- **Business**: Forbes, Bloomberg, CNBC, CoinDesk...
- **Sports**: ESPN, BBC Sport, Sports Illustrated...
- **Entertainment**: Variety, Rolling Stone, IGN, Pitchfork...
- **Lifestyle**: Bon Appétit, GQ, Lonely Planet, Dezeen...

## Commands

```bash
npm run seed      # Create sample data (fast)
npm run populate  # Fetch real RSS data
npm run dev       # Start server
npm test          # Run tests
```

## Troubleshooting

**MongoDB not running?**
```bash
brew services start mongodb-community
```

**Port in use?**
```bash
lsof -i :3001
kill -9 <PID>
```

**Need to reset?**
```bash
mongosh news-platform --eval "db.dropDatabase()"
npm run seed
```

## Next Steps

1. ✅ Browse articles by category
2. ✅ Search for topics
3. ✅ View trust scores
4. ✅ Check source attribution
5. ✅ Test responsive design

---

**Full Guide**: See `PLATFORM_SETUP_GUIDE.md`
**Source Management**: See `SOURCE_MANAGEMENT.md`
