# Frontend-Backend Integration Complete

The NewsGator platform frontend has been updated to fetch real data from the backend API.

## What Was Done

1. **Created API utility** (`lib/api.ts`) - Centralized API functions for fetching articles
2. **Updated FeaturedSection** - Now fetches featured articles from backend
3. **Updated CategorySection** - Fetches category-specific articles dynamically
4. **Updated Sidebar** - Fetches trending/staff picks from backend
5. **Updated ArticleCard** - Supports slug-based routing
6. **Updated Article Detail Page** - Fetches full article from API
7. **Updated RelatedArticles** - Fetches related articles by category
8. **Fixed TypeScript issues** - All components pass type checking
9. **Build passes** - Frontend compiles successfully

## Quick Start

### 1. Start MongoDB
```bash
# macOS with Homebrew
brew services start mongodb-community

# Or run directly
mongod --dbpath /usr/local/var/mongodb
```

### 2. Seed the Database
```bash
cd server
npm run seed    # Creates 335 sample articles instantly
```

### 3. Start Backend (Terminal 1)
```bash
cd server
npm run dev     # Runs on http://localhost:3001
```

### 4. Start Frontend (Terminal 2)
```bash
npm run dev     # Runs on http://localhost:3000
```

## API Endpoints Used

- `GET /api/articles` - List articles with pagination
- `GET /api/articles/:slug` - Get single article
- `GET /api/categories/:slug/articles` - Get articles by category
- `GET /api/search?q=query` - Search articles

## Pages Available

- `/` - Homepage with featured articles and category sections
- `/article/[slug]` - Article detail page
- `/category/[slug]` - Category listing page
- `/search?q=query` - Search results page

## Environment Variables (Optional)

Create `.env.local` in the root:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```
