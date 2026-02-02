"use strict";
/**
 * Unified Content Aggregation API Routes
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const UnifiedContentService_1 = __importDefault(require("../services/UnifiedContentService"));
const logger_1 = require("../utils/logger");
const router = express_1.default.Router();
/**
 * POST /api/content/aggregate
 * Trigger content aggregation from all sources
 */
router.post('/aggregate', async (req, res) => {
    try {
        const { categories, maxArticlesPerSource, enableBypass = false, } = req.body;
        logger_1.logger.info('Content aggregation requested');
        const result = await UnifiedContentService_1.default.aggregateContent({
            categories,
            maxArticlesPerSource,
            enableBypass,
        });
        return res.json({
            success: true,
            data: result,
            message: `Aggregated ${result.totalArticles} articles from ${Object.keys(result.bySource).filter(k => result.bySource[k] > 0).length} sources`,
        });
    }
    catch (error) {
        logger_1.logger.error('Content aggregation error:', error);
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
router.get('/stats', async (req, res) => {
    try {
        const stats = await UnifiedContentService_1.default.getStats();
        return res.json({
            success: true,
            data: stats,
        });
    }
    catch (error) {
        logger_1.logger.error('Stats retrieval error:', error);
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
router.get('/sources', (req, res) => {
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
exports.default = router;
