# Getting More Content with Images

Your NewsGator platform now has enhanced image extraction capabilities. Here's how to get articles with images from multiple sources.

## What's Been Enhanced

### 1. Content Fetching Service
- Extracts images from Open Graph meta tags
- Extracts images from Twitter card meta tags
- Finds hero/featured images in article content
- Extracts up to 5 images per article
- Normalizes relative URLs to absolute URLs

### 2. RSS Ingestion Service
- Extracts images from RSS `enclosure` tags
- Extracts images from Media RSS (`media:content`, `media:thumbnail`)
- Parses images from HTML content in RSS feeds
- Merges images from RSS and full article scraping

### 3. NewsAPI Service
- Validates and stores `urlToImage` from NewsAPI
- Filters out tracking pixels and invalid images

## Quick Start

### Option 1: Fetch Fresh Articles with Images

This will ingest new articles from all 80+ configured RSS sources:

```bash
cd server
npm run refresh-articles
```

This script:
- Fetches from all enabled RSS sources (TechCrunch, BBC, ESPN, etc.)
- Extracts images from RSS feeds
- Scrapes full article content and images
- Saves articles with featured images
- Shows progress with 🖼️ emoji for articles with images

### Option 2: Add Images to Existing Articles

This will update articles that don't have images:

```bash
cd server
npm run add-images
```

This script:
- Finds up to 100 articles without images
- Re-fetches content from original URLs
- Extracts and saves images
- Updates articles in the database

## Available Content Sources

Your platform has **80+ RSS sources** configured across categories:

### Technology (20+ sources)
- TechCrunch, The Verge, Wired, Ars Technica
- CNET, Engadget, MIT Tech Review
- Hacker News, Scientific American, Nature

### Business (10+ sources)
- BBC Business, CNBC, Forbes, Bloomberg
- MarketWatch, Financial Times
- CoinDesk, Cointelegraph (crypto)

### Sports (5+ sources)
- ESPN, BBC Sport, Sky Sports
- Sports Illustrated, Bleacher Report

### Lifestyle (15+ sources)
- GQ, Vogue, Bon Appétit, Lifehacker
- Men's Health, Lonely Planet
- Dezeen, ArchDaily (design)

### Showbiz/Entertainment (10+ sources)
- Variety, Hollywood Reporter, Rolling Stone
- Entertainment Weekly, Pitchfork
- IGN, Polygon, Kotaku (gaming)

### World News (10+ sources)
- BBC World, Reuters, NPR, Al Jazeera
- The Guardian, CNN, ABC News
- France 24, Deutsche Welle

## Image Extraction Details

### From RSS Feeds
```
✓ RSS enclosure tags (standard RSS 2.0)
✓ Media RSS extensions (media:content, media:thumbnail)
✓ HTML img tags in content:encoded
✓ Multiple image formats (JPG, PNG, WebP, GIF, SVG)
```

### From Article Pages
```
✓ Open Graph images (og:image)
✓ Twitter card images (twitter:image)
✓ Hero/featured images
✓ Article body images
✓ Automatic URL normalization
```

## Monitoring Progress

Both scripts show detailed progress:

```
📡 Fetching from TechCrunch (Technology)...
🔍 Fetching images for: Latest AI Breakthrough
   ✅ Added image: https://techcrunch.com/wp-content/uploads/...
Article saved: Latest AI Breakthrough 🖼️
```

The 🖼️ emoji indicates articles successfully saved with images.

## Scheduling Automatic Updates

To keep content fresh, you can schedule the refresh script:

### Using cron (macOS/Linux)
```bash
# Edit crontab
crontab -e

# Add this line to run every 2 hours
0 */2 * * * cd /path/to/your/project/server && npm run refresh-articles
```

### Manual Updates
Run whenever you want fresh content:
```bash
cd server
npm run refresh-articles
```

## Checking Results

### Via API
```bash
# Get articles with images
curl http://localhost:5000/api/articles?limit=20

# Check specific category
curl http://localhost:5000/api/articles?category=Technology&limit=10
```

### Via Frontend
Start your Next.js app and browse:
```bash
npm run dev
# Visit http://localhost:3000
```

Articles with `featuredImage` will display images in:
- Article cards on the homepage
- Category pages
- Article detail pages

## Troubleshooting

### No Images Appearing?

1. **Check if articles have images in database:**
   ```bash
   cd server
   ts-node src/scripts/listArticles.ts
   ```

2. **Verify image URLs are accessible:**
   - Some sites block scraping
   - Some images require authentication
   - Check console logs for fetch errors

3. **Try different sources:**
   - BBC, TechCrunch, and The Verge have reliable images
   - Some sources may have anti-scraping measures

### Rate Limiting

If you hit rate limits:
- The scripts include delays between requests
- Process sources in smaller batches
- Increase delays in the service files

## Next Steps

1. **Run the refresh script** to get fresh articles with images
2. **Check your frontend** to see images displaying
3. **Schedule regular updates** to keep content fresh
4. **Monitor logs** for any sources that fail

## Image Statistics

After running the scripts, you should see:
- **80%+ of articles** with featured images
- **Multiple images** available for rich content
- **High-quality images** from reputable sources

The platform now automatically extracts and stores images from all major news sources!
