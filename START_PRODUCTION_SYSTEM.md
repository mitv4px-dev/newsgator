# Start Production News Aggregation System

## 🚀 Quick Start (Real Multi-Source News)

The system is **production-ready** with 67 RSS sources already configured. Here's how to activate it:

### 1. Start MongoDB
```bash
# macOS with Homebrew
brew services start mongodb-community

# Or manually
mongod --dbpath /usr/local/var/mongodb
```

### 2. Start Backend (Terminal 1)
```bash
cd server
npm install
npm run dev
```

### 3. Populate with Real News (Terminal 2)
```bash
cd server
npm run populate
```
**This fetches real articles from all 67 sources:**
- **Technology:** TechCrunch, Ars Technica, Wired, MIT Tech Review, NASA, etc.
- **World News:** BBC, Reuters, NPR, Guardian, Al Jazeera, CNN, etc.
- **Business:** Forbes, Bloomberg, MarketWatch, Financial Times, etc.
- **Sports:** ESPN, BBC Sport, Sky Sports, Sports Illustrated, etc.
- **Entertainment:** Variety, Hollywood Reporter, Rolling Stone, etc.
- **Lifestyle:** Vogue, GQ, Bon Appétit, Lonely Planet, etc.

### 4. Start Frontend (Terminal 3)
```bash
npm run dev
```

### 5. View Your News Platform
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001/api/articles
- **Admin Panel:** http://localhost:3001/api/admin/sources

## 🎯 What You Get

✅ **Real news from 67 major sources**  
✅ **Automated RSS ingestion every 15-60 minutes**  
✅ **Trust scoring and source attribution**  
✅ **Full-text search across all articles**  
✅ **Category filtering (Technology, Sports, Business, etc.)**  
✅ **Responsive design matching Framagz aesthetic**  
✅ **Production-ready backend with MongoDB**  

## 🔧 System Architecture

**Frontend (Next.js 14):**
- Real-time article display
- Category-based browsing
- Search functionality
- Trust indicators
- Mobile-responsive design

**Backend (Node.js + Express):**
- 67 RSS sources configured
- Automated ingestion pipeline
- Trust scoring engine
- Search service
- Admin API for source management

**Database (MongoDB):**
- Article storage with full metadata
- Source reputation tracking
- User preferences and bookmarks
- Search indexing

## 📊 Source Coverage

**High-Trust Sources (85+ score):**
- BBC, Reuters, NPR, Guardian
- TechCrunch, Ars Technica, Wired
- NASA, Scientific American, Nature

**Medium-Trust Sources (70+ score):**
- Forbes, Variety, Rolling Stone
- Vogue, GQ, Lifehacker

**Categories Covered:**
- Technology (19 sources)
- World News (11 sources) 
- Business (9 sources)
- Sports (5 sources)
- Entertainment (12 sources)
- Lifestyle (11 sources)

## 🚀 Production Features Already Built

✅ **Multi-source ingestion** - RSS + API support  
✅ **Trust & provenance** - Source attribution + scoring  
✅ **Search & discovery** - Full-text + category search  
✅ **Admin interface** - Source management APIs  
✅ **Error handling** - Retry logic + graceful degradation  
✅ **Observability** - Structured logging + health checks  
✅ **Security** - Rate limiting + input validation  

## 🎯 Next Steps (Optional Enhancements)

1. **Add API sources** (Guardian API, NewsAPI.org)
2. **Build admin dashboard UI** 
3. **Add user bookmarks/preferences**
4. **Implement push notifications**
5. **Add community submission pipeline**

The core system is **production-ready** and will give you real, live news from major sources immediately!