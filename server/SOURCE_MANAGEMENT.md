# News Source Management Guide

## Overview

The platform now has **41 configured news sources** across multiple categories, providing diverse and comprehensive news coverage.

## Source Breakdown by Category

### Technology (11 sources)
- TechCrunch
- Ars Technica
- The Verge
- Wired
- Hacker News
- Engadget
- CNET
- MIT Technology Review
- BBC Science
- Scientific American
- Nature News
- New Scientist

### Business (7 sources)
- BBC Business
- CNBC
- Forbes
- Bloomberg
- MarketWatch
- Financial Times

### Sports (5 sources)
- ESPN
- BBC Sport
- Sky Sports
- Sports Illustrated
- Bleacher Report

### World News (7 sources)
- BBC World
- Reuters World
- NPR News
- Al Jazeera
- The Guardian
- CNN World
- ABC News

### Entertainment/Showbiz (5 sources)
- BBC Entertainment
- Variety
- Hollywood Reporter
- Entertainment Weekly

### Lifestyle (6 sources)
- Lifehacker
- Bon Appétit
- GQ
- Vogue
- Men's Health

## Populating the Database

### Initial Population

To populate the database with articles from all configured sources:

```bash
cd server
npm run populate
```

This will:
1. Initialize all 41 sources in the database
2. Set up source reputation tracking
3. Fetch articles from each RSS feed
4. Store articles with proper categorization
5. Calculate initial trust scores

### Automatic Updates

The ingestion scheduler runs automatically when the server starts and fetches new articles based on configured update frequencies:

- **Breaking News Sources** (World News): Every 15 minutes
- **Technology & Business**: Every 30 minutes
- **Sports**: Every 30 minutes
- **Entertainment & Lifestyle**: Every 1-2 hours

### Manual Ingestion

To manually trigger ingestion for a specific source:

```bash
POST /api/ingestion/trigger
{
  "sourceId": "techcrunch"
}
```

To trigger ingestion for all sources:

```bash
POST /api/ingestion/trigger-all
```

## Adding New Sources

To add a new RSS source, edit `server/src/config/newsSources.ts`:

```typescript
{
  id: 'unique-source-id',
  name: 'Source Name',
  type: 'rss',
  url: 'https://example.com/feed.xml',
  category: 'Technology', // Technology, Business, Sports, World, Showbiz, Lifestyle
  region: 'US',
  language: 'en',
  trustTier: 'high', // high (85), medium (70), low (50)
  updateFrequency: '*/30 * * * *', // Cron expression
  enabled: true,
}
```

After adding sources, run `npm run populate` to initialize them.

## Managing Source Trust Scores

Trust scores are automatically calculated based on:
- Source reputation tier (high/medium/low)
- Historical accuracy
- Cross-source confirmations
- Correction rate
- Editorial standards

### Viewing Source Trust Scores

```bash
GET /api/trust/sources
```

### Updating Source Reputation

```bash
POST /api/trust/sources/:sourceId/update
{
  "accuracyScore": 90,
  "editorialStandards": 85
}
```

## Monitoring Ingestion

### Check Ingestion Status

```bash
GET /api/ingestion/status
```

Returns:
- Last fetch time for each source
- Article count per source
- Failed fetches
- Next scheduled fetch

### View Ingestion Logs

Logs are written to console and can be viewed in the server output:

```bash
npm run dev
```

## Source Categories

The platform supports these categories:
- **Technology**: Tech news, science, innovation
- **Business**: Finance, markets, economy
- **Sports**: All sports coverage
- **World**: International news, politics
- **Showbiz**: Entertainment, celebrities, arts
- **Lifestyle**: Health, fashion, food, culture

## Troubleshooting

### Source Not Fetching

1. Check if source is enabled in config
2. Verify RSS feed URL is accessible
3. Check server logs for errors
4. Test RSS feed manually: `curl [feed-url]`

### Duplicate Articles

The system automatically detects and merges duplicate articles based on:
- Title similarity
- Content similarity
- Publication date proximity

### Low Article Count

Some sources may have:
- Infrequent updates
- Limited RSS feed items
- Rate limiting
- Temporary outages

Check the source's RSS feed directly to verify availability.

## Best Practices

1. **Start with high-trust sources** for initial population
2. **Monitor ingestion logs** for the first 24 hours
3. **Adjust update frequencies** based on source update patterns
4. **Review trust scores** weekly and adjust as needed
5. **Add diverse sources** to ensure balanced coverage
6. **Test new sources** individually before enabling in production

## API Endpoints

### Source Management
- `GET /api/admin/sources` - List all sources
- `POST /api/admin/sources` - Add new source
- `PUT /api/admin/sources/:id` - Update source
- `DELETE /api/admin/sources/:id` - Remove source

### Ingestion
- `POST /api/ingestion/trigger` - Trigger single source
- `POST /api/ingestion/trigger-all` - Trigger all sources
- `GET /api/ingestion/status` - Get ingestion status

### Trust & Reputation
- `GET /api/trust/sources` - List source trust scores
- `GET /api/trust/sources/:id` - Get specific source trust
- `POST /api/trust/sources/:id/update` - Update trust metrics
