"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const RSSIngestionService_1 = __importDefault(require("../services/RSSIngestionService"));
const IngestionScheduler_1 = __importDefault(require("../services/IngestionScheduler"));
const NewsAPIService_1 = require("../services/NewsAPIService");
const router = express_1.default.Router();
// POST /api/ingestion/rss - Manually trigger RSS feed ingestion
router.post('/rss', [
    (0, express_validator_1.body)('url').isURL().withMessage('Valid URL is required'),
    (0, express_validator_1.body)('sourceId').isString().notEmpty().withMessage('Source ID is required'),
    (0, express_validator_1.body)('sourceName').isString().notEmpty().withMessage('Source name is required'),
    (0, express_validator_1.body)('category')
        .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
        .withMessage('Invalid category'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const result = await RSSIngestionService_1.default.ingestFeed({
            url: req.body.url,
            sourceId: req.body.sourceId,
            sourceName: req.body.sourceName,
            category: req.body.category,
        });
        res.json({
            message: 'RSS ingestion completed',
            result,
        });
    }
    catch (error) {
        console.error('RSS ingestion error:', error);
        res.status(500).json({ error: 'Failed to ingest RSS feed' });
    }
});
// POST /api/ingestion/newsapi - Fetch articles from NewsAPI
router.post('/newsapi', [
    (0, express_validator_1.body)('category')
        .optional()
        .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
        .withMessage('Invalid category'),
    (0, express_validator_1.body)('country').optional().isString(),
    (0, express_validator_1.body)('query').optional().isString(),
    (0, express_validator_1.body)('pageSize').optional().isInt({ min: 1, max: 100 }),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const newsAPI = (0, NewsAPIService_1.getNewsAPIService)();
        const result = await newsAPI.fetchArticles({
            category: req.body.category,
            country: req.body.country,
            query: req.body.query,
            pageSize: req.body.pageSize,
        });
        res.json({
            message: 'NewsAPI ingestion completed',
            result,
            remainingQuota: newsAPI.getRemainingQuota(),
        });
    }
    catch (error) {
        console.error('NewsAPI ingestion error:', error);
        res.status(500).json({ error: 'Failed to fetch from NewsAPI' });
    }
});
// POST /api/ingestion/schedule - Schedule RSS feed ingestion
router.post('/schedule', [
    (0, express_validator_1.body)('url').isURL().withMessage('Valid URL is required'),
    (0, express_validator_1.body)('sourceId').isString().notEmpty().withMessage('Source ID is required'),
    (0, express_validator_1.body)('sourceName').isString().notEmpty().withMessage('Source name is required'),
    (0, express_validator_1.body)('category')
        .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
        .withMessage('Invalid category'),
    (0, express_validator_1.body)('schedule').isString().notEmpty().withMessage('Cron schedule is required'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        IngestionScheduler_1.default.scheduleFeed({
            url: req.body.url,
            sourceId: req.body.sourceId,
            sourceName: req.body.sourceName,
            category: req.body.category,
            schedule: req.body.schedule,
        });
        res.json({
            message: 'Feed scheduled successfully',
            schedule: req.body.schedule,
        });
    }
    catch (error) {
        console.error('Schedule error:', error);
        res.status(500).json({ error: 'Failed to schedule feed' });
    }
});
// GET /api/ingestion/schedules - Get active schedules
router.get('/schedules', (req, res) => {
    try {
        const schedules = IngestionScheduler_1.default.getActiveSchedules();
        res.json({ schedules });
    }
    catch (error) {
        console.error('Error fetching schedules:', error);
        res.status(500).json({ error: 'Failed to fetch schedules' });
    }
});
// GET /api/ingestion/quota - Get NewsAPI quota
router.get('/quota', (req, res) => {
    try {
        const newsAPI = (0, NewsAPIService_1.getNewsAPIService)();
        res.json({
            remaining: newsAPI.getRemainingQuota(),
        });
    }
    catch (error) {
        console.error('Error fetching quota:', error);
        res.status(500).json({ error: 'Failed to fetch quota' });
    }
});
// DELETE /api/ingestion/schedule - Stop a scheduled feed
router.delete('/schedule', [
    (0, express_validator_1.body)('sourceId').isString().notEmpty().withMessage('Source ID is required'),
    (0, express_validator_1.body)('url').isURL().withMessage('Valid URL is required'),
], (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        IngestionScheduler_1.default.stopFeed(req.body.sourceId, req.body.url);
        res.json({ message: 'Schedule stopped successfully' });
    }
    catch (error) {
        console.error('Error stopping schedule:', error);
        res.status(500).json({ error: 'Failed to stop schedule' });
    }
});
exports.default = router;
