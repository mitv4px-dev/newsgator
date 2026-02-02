/**
 * Unified Content Aggregation API Routes
 */

import express, { Request, Response } from 'express';
import UnifiedContentService from '../services/UnifiedContentService';
import { logger } from '../utils/logger';

const router = express.Router();

/**
 * POST /api/content/aggregate
 * Trigger content aggregation from all sources
 */
router.post('/aggregate', async (req: Request, res: Response) => {
  try {
    const {
      categories,
      maxArticlesPerSource,
      enableBypass = false,
    } = req.body;

    logger.info('Content aggregation requested');

    const result = await UnifiedContentService.aggregateContent({
      categories,
      maxArticlesPerSource,
      enableBypass,
    });

    return res.json({
      success: true,
      data: result,
      message: `Aggregated ${result.totalArticles} articles from ${Object.keys(result.bySource).filter(k => result.bySource[k as keyof typeof result.bySource] > 0).length} sources`,
    });
  } catch (error) {
    logger.error('Content aggregation error:', error as Error);
    return res.status(500).json({
      success: false,
      error: 'Failed to aggregate content',
    });
  }
});

/**
 * GET /api/content/stats
 * Get aggregation statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const stats = await UnifiedContentService.getStats();

    return res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error('Stats retrieval error:', error as Error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve stats',
    });
  }
});

/**
 * GET /api/content/sources
 * Get information about available content sources
 */
router.get('/sources', (req: Request, res: Response) => {
  const sources = [
    {
      type: 'rss',
      name: 'RSS Feeds',
      priority: 1,
      legal: true,
      description: 'Full-text RSS feeds from major news sources',
      pros: ['Legal', 'Full content', 'No API limits', 'Real-time'],
      cons: ['Varies by source', 'May need parsing'],
    },
    {
      type: 'newsapi',
      name: 'NewsAPI.org',
      priority: 2,
      legal: true,
      description: 'Aggregated news from 80,000+ sources',
      pros: ['Legal', 'Structured data', 'Wide coverage', 'Reliable'],
      cons: ['API limits', 'Truncated content', 'Requires API key'],
    },
    {
      type: 'direct',
      name: 'Direct Fetching',
      priority: 3,
      legal: true,
      description: 'Direct content fetching from article URLs',
      pros: ['Legal', 'Full content', 'No API needed'],
      cons: ['May be blocked', 'Slower', 'Varies by site'],
    },
    {
      type: 'bypass',
      name: 'Paywall Bypass',
      priority: 4,
      legal: false,
      description: 'Last resort paywall bypass (USE WITH CAUTION)',
      pros: ['Access paywalled content'],
      cons: ['ILLEGAL', 'Unethical', 'May violate ToS', 'Harms journalism'],
      warning: 'See PAYWALL_BYPASS_GUIDE.md for legal warnings',
    },
  ];

  return res.json({
    success: true,
    data: sources,
    recommendation: 'Use RSS and NewsAPI for legal, reliable content aggregation',
  });
});

export default router;
