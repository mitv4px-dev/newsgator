"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Source_1 = __importDefault(require("../../models/Source"));
const SourceManager_1 = __importDefault(require("../../services/SourceManager"));
const newsSources_1 = require("../../config/newsSources");
const logger_1 = require("../../utils/logger");
const router = express_1.default.Router();
const logger = (0, logger_1.createLogger)('admin-sources');
// GET /api/admin/sources - List all sources
router.get('/', async (_req, res) => {
    try {
        const sources = await Source_1.default.find({}).sort({ name: 1 }).lean();
        res.json({ sources, total: sources.length });
    }
    catch (error) {
        logger.error('Failed to fetch sources', error);
        res.status(500).json({ error: 'Failed to fetch sources' });
    }
});
// GET /api/admin/sources/health - Get source health status
router.get('/health', async (_req, res) => {
    try {
        const health = await SourceManager_1.default.getSourceHealth();
        const queueStats = await SourceManager_1.default.getQueueStats();
        res.json({
            sources: health,
            queue: queueStats,
            summary: {
                total: health.length,
                healthy: health.filter(h => h.status === 'healthy').length,
                degraded: health.filter(h => h.status === 'degraded').length,
                unhealthy: health.filter(h => h.status === 'unhealthy').length,
            }
        });
    }
    catch (error) {
        logger.error('Failed to fetch source health', error);
        res.status(500).json({ error: 'Failed to fetch source health' });
    }
});
// GET /api/admin/sources/available - List available source configurations
router.get('/available', (_req, res) => {
    res.json({
        sources: newsSources_1.FREE_RSS_SOURCES,
        total: newsSources_1.FREE_RSS_SOURCES.length
    });
});
// GET /api/admin/sources/:id - Get single source
router.get('/:id', async (req, res) => {
    try {
        const source = await Source_1.default.findById(req.params.id);
        if (!source) {
            return res.status(404).json({ error: 'Source not found' });
        }
        res.json(source);
    }
    catch (error) {
        logger.error('Failed to fetch source', error);
        res.status(500).json({ error: 'Failed to fetch source' });
    }
});
// POST /api/admin/sources/:id/enable - Enable a source
router.post('/:id/enable', async (req, res) => {
    try {
        await SourceManager_1.default.reEnableSource(req.params.id);
        res.json({ message: 'Source enabled successfully' });
    }
    catch (error) {
        logger.error('Failed to enable source', error);
        res.status(500).json({ error: 'Failed to enable source' });
    }
});
// POST /api/admin/sources/:id/disable - Disable a source
router.post('/:id/disable', async (req, res) => {
    try {
        await Source_1.default.findByIdAndUpdate(req.params.id, { enabled: false });
        res.json({ message: 'Source disabled successfully' });
    }
    catch (error) {
        logger.error('Failed to disable source', error);
        res.status(500).json({ error: 'Failed to disable source' });
    }
});
// POST /api/admin/sources/:id/trigger - Trigger immediate ingestion
router.post('/:id/trigger', async (req, res) => {
    try {
        await SourceManager_1.default.triggerIngestion(req.params.id);
        res.json({ message: 'Ingestion triggered successfully' });
    }
    catch (error) {
        logger.error('Failed to trigger ingestion', error);
        res.status(500).json({ error: 'Failed to trigger ingestion' });
    }
});
// POST /api/admin/sources/initialize - Initialize all configured sources
router.post('/initialize', async (_req, res) => {
    try {
        await SourceManager_1.default.initializeSources();
        res.json({ message: 'Sources initialized successfully' });
    }
    catch (error) {
        logger.error('Failed to initialize sources', error);
        res.status(500).json({ error: 'Failed to initialize sources' });
    }
});
// POST /api/admin/sources/schedule-all - Schedule all sources for ingestion
router.post('/schedule-all', async (_req, res) => {
    try {
        await SourceManager_1.default.scheduleAllSources();
        res.json({ message: 'All sources scheduled successfully' });
    }
    catch (error) {
        logger.error('Failed to schedule sources', error);
        res.status(500).json({ error: 'Failed to schedule sources' });
    }
});
// PUT /api/admin/sources/:id - Update source settings
router.put('/:id', async (req, res) => {
    try {
        const { reputation, credibilityScore, trustTier, enabled } = req.body;
        const updateData = {};
        if (reputation !== undefined)
            updateData.reputation = reputation;
        if (credibilityScore !== undefined)
            updateData.credibilityScore = credibilityScore;
        if (trustTier !== undefined)
            updateData.trustTier = trustTier;
        if (enabled !== undefined)
            updateData.enabled = enabled;
        const source = await Source_1.default.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!source) {
            return res.status(404).json({ error: 'Source not found' });
        }
        res.json(source);
    }
    catch (error) {
        logger.error('Failed to update source', error);
        res.status(500).json({ error: 'Failed to update source' });
    }
});
exports.default = router;
