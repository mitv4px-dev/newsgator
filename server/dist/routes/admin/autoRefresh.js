"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const AutoRefreshService_1 = __importDefault(require("../../services/AutoRefreshService"));
const DeduplicationService_1 = __importDefault(require("../../services/DeduplicationService"));
const router = express_1.default.Router();
// GET /api/admin/auto-refresh/stats - Get ingestion statistics
router.get('/stats', (req, res) => {
    try {
        const stats = AutoRefreshService_1.default.getStats();
        const statsArray = Array.from(stats.entries()).map(([priority, data]) => ({
            priority,
            ...data,
        }));
        res.json({
            stats: statsArray,
            timestamp: new Date(),
        });
    }
    catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});
// POST /api/admin/auto-refresh/trigger - Manually trigger ingestion
router.post('/trigger', async (req, res) => {
    try {
        const { priority } = req.body;
        if (priority && !['high', 'medium', 'low'].includes(priority)) {
            return res.status(400).json({ error: 'Invalid priority. Must be high, medium, or low' });
        }
        await AutoRefreshService_1.default.triggerImmediateIngestion(priority);
        res.json({
            message: `Ingestion triggered successfully${priority ? ` for ${priority} priority` : ''}`,
            timestamp: new Date(),
        });
    }
    catch (error) {
        console.error('Error triggering ingestion:', error);
        res.status(500).json({ error: error.message || 'Failed to trigger ingestion' });
    }
});
// POST /api/admin/auto-refresh/deduplicate - Remove duplicate articles
router.post('/deduplicate', async (req, res) => {
    try {
        const { method } = req.body;
        let removed = 0;
        if (method === 'slug' || !method) {
            removed += await DeduplicationService_1.default.removeDuplicatesBySlug();
        }
        if (method === 'similarity' || !method) {
            removed += await DeduplicationService_1.default.findAndMergeDuplicates();
        }
        res.json({
            message: `Removed ${removed} duplicate articles`,
            removed,
            timestamp: new Date(),
        });
    }
    catch (error) {
        console.error('Error deduplicating:', error);
        res.status(500).json({ error: 'Failed to deduplicate articles' });
    }
});
exports.default = router;
