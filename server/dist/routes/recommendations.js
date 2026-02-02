"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const RecommendationService_1 = __importDefault(require("../services/RecommendationService"));
const router = express_1.default.Router();
/**
 * Track reading interaction
 * POST /api/recommendations/track
 */
router.post('/track', async (req, res) => {
    try {
        const { userId, articleId, timeSpent, scrollDepth, completed } = req.body;
        if (!userId || !articleId) {
            return res.status(400).json({
                error: 'userId and articleId are required',
            });
        }
        await RecommendationService_1.default.trackReading(userId, {
            articleId,
            timeSpent: timeSpent || 0,
            scrollDepth: scrollDepth || 0,
            completed: completed || false,
        });
        res.json({
            message: 'Reading interaction tracked successfully',
        });
    }
    catch (error) {
        console.error('Error tracking reading:', error);
        res.status(500).json({
            error: 'Failed to track reading interaction',
        });
    }
});
/**
 * Update user preferences
 * PUT /api/recommendations/preferences/:userId
 */
router.put('/preferences/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { categories, tags, sources, trustThreshold } = req.body;
        const profile = await RecommendationService_1.default.updatePreferences(userId, {
            categories,
            tags,
            sources,
            trustThreshold,
        });
        res.json({
            message: 'Preferences updated successfully',
            profile,
        });
    }
    catch (error) {
        console.error('Error updating preferences:', error);
        res.status(500).json({
            error: 'Failed to update preferences',
        });
    }
});
/**
 * Get user profile
 * GET /api/recommendations/profile/:userId
 */
router.get('/profile/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const profile = await RecommendationService_1.default.getUserProfile(userId);
        if (!profile) {
            return res.status(404).json({
                error: 'User profile not found',
            });
        }
        res.json(profile);
    }
    catch (error) {
        console.error('Error getting profile:', error);
        res.status(500).json({
            error: 'Failed to get user profile',
        });
    }
});
/**
 * Get personalized feed
 * GET /api/recommendations/feed/:userId
 */
router.get('/feed/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 20;
        const feed = await RecommendationService_1.default.generatePersonalizedFeed(userId, limit);
        res.json(feed);
    }
    catch (error) {
        console.error('Error generating feed:', error);
        res.status(500).json({
            error: 'Failed to generate personalized feed',
        });
    }
});
/**
 * Get similar articles
 * GET /api/recommendations/similar/:articleId
 */
router.get('/similar/:articleId', async (req, res) => {
    try {
        const { articleId } = req.params;
        const limit = parseInt(req.query.limit) || 5;
        const articles = await RecommendationService_1.default.getSimilarArticles(articleId, limit);
        res.json(articles);
    }
    catch (error) {
        console.error('Error getting similar articles:', error);
        res.status(500).json({
            error: 'Failed to get similar articles',
        });
    }
});
/**
 * Get trending articles
 * GET /api/recommendations/trending
 */
router.get('/trending', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const articles = await RecommendationService_1.default.getTrendingArticles(limit);
        res.json(articles);
    }
    catch (error) {
        console.error('Error getting trending articles:', error);
        res.status(500).json({
            error: 'Failed to get trending articles',
        });
    }
});
exports.default = router;
