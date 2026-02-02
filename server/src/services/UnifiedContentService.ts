/**
 * Unified Content Aggregation Service
 * 
 * Priority order (LEGAL FIRST):
 * 1. RSS Feeds with full content (LEGAL ✅)
 * 2. NewsAPI.org (LEGAL ✅)
 * 3. Direct content fetching (LEGAL ✅)
 * 4. Paywall bypass (LAST RESORT ⚠️ - See legal warnings)
 */

import RSSIngestionService from './RSSIngestionService';
import { getNewsAPIService } from './NewsAPIService';
import EnhancedContentFetchingService from './EnhancedContentFetchingService';
import { paywallConfig } from '../config/paywallConfig';
import { logger } from '../utils/logger';

interface ContentSource {
  type: 'rss' | 'newsapi' | 'direct' | 'bypass';
  priority: number;
  enabled: boolean;
}

interface AggregationResult {
  totalArticles: number;
  bySource: {
    rss: number;
    newsapi: number;
    direct: number;
    bypass: number;
  };
  failed: number;
  duration: number;
}

export class UnifiedContentService {
  private sources: ContentSource[] = [
    { type: 'rss', priority: 1, enabled: true },
    { type: 'newsapi', priority: 2, enabled: true },
    { type: 'direct', priority: 3, enabled: true },
    { type: 'bypass', priority: 4, enabled: paywallConfig.enabled },
  ];

  /**
   * Aggregate content from all available sources
   * Prioritizes legal methods first
   */
  async aggregateContent(options: {
    categories?: string[];
    maxArticlesPerSource?: number;
    enableBypass?: boolean;
  } = {}): Promise<AggregationResult> {
    const startTime = Date.now();
    const {
      categories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'],
      maxArticlesPerSource = 20,
      enableBypass = false,
    } = options;

    logger.info('Starting unified content aggregation');

    const result: AggregationResult = {
      totalArticles: 0,
      bySource: {
        rss: 0,
        newsapi: 0,
        direct: 0,
        bypass: 0,
      },
      failed: 0,
      duration: 0,
    };

    // 1. RSS Feeds (PRIORITY 1 - LEGAL ✅)
    try {
      logger.info('📡 Fetching from RSS feeds (LEGAL)');
      const rssResult = await this.fetchFromRSS(categories);
      result.bySource.rss = rssResult.success;
      result.failed += rssResult.failed;
      logger.info(`✅ RSS: ${rssResult.success} articles fetched`);
    } catch (error) {
      logger.error('RSS aggregation failed:', error as Error);
    }

    // 2. NewsAPI.org (PRIORITY 2 - LEGAL ✅)
    try {
      logger.info('📰 Fetching from NewsAPI.org (LEGAL)');
      const newsApiResult = await this.fetchFromNewsAPI(categories, maxArticlesPerSource);
      result.bySource.newsapi = newsApiResult.success;
      result.failed += newsApiResult.failed;
      logger.info(`✅ NewsAPI: ${newsApiResult.success} articles fetched`);
    } catch (error) {
      logger.error('NewsAPI aggregation failed:', error as Error);
    }

    // 3. Direct Content Fetching (PRIORITY 3 - LEGAL ✅)
    // This is already handled by RSS and NewsAPI services

    // 4. Paywall Bypass (PRIORITY 4 - LAST RESORT ⚠️)
    if (enableBypass && paywallConfig.enabled) {
      logger.warn('⚠️  Attempting paywall bypass (USE WITH CAUTION)');
      logger.warn('⚠️  See PAYWALL_BYPASS_GUIDE.md for legal warnings');
      
      try {
        const bypassResult = await this.attemptPaywallBypass();
        result.bySource.bypass = bypassResult.success;
        result.failed += bypassResult.failed;
        logger.info(`⚠️  Bypass: ${bypassResult.success} articles fetched`);
      } catch (error) {
        logger.error('Paywall bypass failed:', error as Error);
      }
    }

    result.totalArticles = 
      result.bySource.rss + 
      result.bySource.newsapi + 
      result.bySource.direct + 
      result.bySource.bypass;
    
    result.duration = Date.now() - startTime;

    logger.info(`✅ Aggregation complete: ${result.totalArticles} total articles in ${result.duration}ms`);
    logger.info(`   RSS: ${result.bySource.rss}, NewsAPI: ${result.bySource.newsapi}, Bypass: ${result.bySource.bypass}`);

    return result;
  }

  /**
   * Fetch from RSS feeds (LEGAL ✅)
   */
  private async fetchFromRSS(categories: string[]): Promise<{ success: number; failed: number }> {
    const rssFeeds = this.getRSSFeedsForCategories(categories);
    
    let totalSuccess = 0;
    let totalFailed = 0;

    for (const feed of rssFeeds) {
      try {
        const result = await RSSIngestionService.ingestFeed(feed);
        totalSuccess += result.success;
        totalFailed += result.failed;
      } catch (error) {
        logger.error(`RSS feed failed: ${feed.url}`, error as Error);
        totalFailed++;
      }
    }

    return { success: totalSuccess, failed: totalFailed };
  }

  /**
   * Fetch from NewsAPI.org (LEGAL ✅)
   */
  private async fetchFromNewsAPI(
    categories: string[],
    maxPerCategory: number
  ): Promise<{ success: number; failed: number }> {
    try {
      const newsAPI = getNewsAPIService();
      
      let totalSuccess = 0;
      let totalFailed = 0;

      for (const category of categories) {
        try {
          const result = await newsAPI.fetchArticles({
            category: category.toLowerCase(),
            country: 'us',
            pageSize: maxPerCategory,
          });
          totalSuccess += result.success;
          totalFailed += result.failed;
        } catch (error) {
          logger.error(`NewsAPI category failed: ${category}`, error as Error);
          totalFailed++;
        }
      }

      return { success: totalSuccess, failed: totalFailed };
    } catch (error) {
      logger.error('NewsAPI service initialization failed:', error as Error);
      return { success: 0, failed: categories.length };
    }
  }

  /**
   * Attempt paywall bypass (LAST RESORT ⚠️)
   */
  private async attemptPaywallBypass(): Promise<{ success: number; failed: number }> {
    // This would be implemented if you have specific URLs to bypass
    // For now, return 0 as this should be a last resort
    logger.warn('Paywall bypass not implemented in aggregation flow');
    logger.warn('Use EnhancedContentFetchingService directly for specific URLs');
    return { success: 0, failed: 0 };
  }

  /**
   * Get RSS feeds for categories
   */
  private getRSSFeedsForCategories(categories: string[]) {
    const allFeeds = [
      // Technology
      {
        url: 'https://feeds.arstechnica.com/arstechnica/index',
        sourceId: 'ars-technica',
        sourceName: 'Ars Technica',
        category: 'Technology',
      },
      {
        url: 'https://techcrunch.com/feed/',
        sourceId: 'techcrunch',
        sourceName: 'TechCrunch',
        category: 'Technology',
      },
      {
        url: 'https://www.theverge.com/rss/index.xml',
        sourceId: 'the-verge',
        sourceName: 'The Verge',
        category: 'Technology',
      },
      {
        url: 'https://www.wired.com/feed/rss',
        sourceId: 'wired',
        sourceName: 'Wired',
        category: 'Technology',
      },
      {
        url: 'https://www.engadget.com/rss.xml',
        sourceId: 'engadget',
        sourceName: 'Engadget',
        category: 'Technology',
      },

      // Sports
      {
        url: 'https://www.espn.com/espn/rss/news',
        sourceId: 'espn',
        sourceName: 'ESPN',
        category: 'Sports',
      },
      {
        url: 'https://www.cbssports.com/rss/headlines/',
        sourceId: 'cbs-sports',
        sourceName: 'CBS Sports',
        category: 'Sports',
      },

      // Business
      {
        url: 'https://feeds.bloomberg.com/markets/news.rss',
        sourceId: 'bloomberg',
        sourceName: 'Bloomberg',
        category: 'Business',
      },
      {
        url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',
        sourceId: 'cnbc',
        sourceName: 'CNBC',
        category: 'Business',
      },

      // Lifestyle
      {
        url: 'https://www.lifehacker.com/rss',
        sourceId: 'lifehacker',
        sourceName: 'Lifehacker',
        category: 'Lifestyle',
      },

      // General News
      {
        url: 'https://www.theguardian.com/world/rss',
        sourceId: 'the-guardian',
        sourceName: 'The Guardian',
        category: 'Technology',
      },
      {
        url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml',
        sourceId: 'nyt-tech',
        sourceName: 'New York Times Tech',
        category: 'Technology',
      },
      {
        url: 'https://www.npr.org/rss/rss.php?id=1001',
        sourceId: 'npr',
        sourceName: 'NPR News',
        category: 'Technology',
      },
    ];

    // Filter by requested categories
    return allFeeds.filter(feed => 
      categories.includes(feed.category)
    );
  }

  /**
   * Get aggregation statistics
   */
  async getStats(): Promise<{
    enabledSources: string[];
    rssFeeds: number;
    newsApiQuota: number;
    bypassEnabled: boolean;
  }> {
    const enabledSources = this.sources
      .filter(s => s.enabled)
      .map(s => s.type);

    let newsApiQuota = 0;
    try {
      const newsAPI = getNewsAPIService();
      newsApiQuota = newsAPI.getRemainingQuota();
    } catch {
      // NewsAPI not configured
    }

    return {
      enabledSources,
      rssFeeds: this.getRSSFeedsForCategories([
        'Technology',
        'Sports',
        'Business',
        'Lifestyle',
        'Showbiz',
      ]).length,
      newsApiQuota,
      bypassEnabled: paywallConfig.enabled,
    };
  }
}

export default new UnifiedContentService();
