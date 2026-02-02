"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const UserProfile_1 = __importDefault(require("../models/UserProfile"));
const PreferenceService_1 = __importDefault(require("../services/PreferenceService"));
const auth_1 = require("../utils/auth");
const router = express_1.default.Router();
router.get('/', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        let profile = await UserProfile_1.default.findOne({ userId });
        if (!profile) {
            profile = await UserProfile_1.default.create({ userId });
        }
        res.json({
            preferences: profile.preferences,
            notificationSettings: profile.notificationSettings,
            trustThreshold: profile.trustThreshold,
            locationPreferences: profile.locationPreferences,
        });
    }
    catch (error) {
        console.error('Error fetching preferences:', error);
        res.status(500).json({ error: 'Failed to fetch preferences' });
    }
});
router.put('/topics', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { followedTopics } = req.body;
        if (!Array.isArray(followedTopics)) {
            return res.status(400).json({ error: 'followedTopics must be an array' });
        }
        const profile = await UserProfile_1.default.findOneAndUpdate({ userId }, { 'preferences.followedTopics': followedTopics }, { new: true, upsert: true });
        res.json({
            message: 'Topics updated successfully',
            followedTopics: profile.preferences.followedTopics,
        });
    }
    catch (error) {
        console.error('Error updating topics:', error);
        res.status(500).json({ error: 'Failed to update topics' });
    }
});
router.put('/categories', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { categories } = req.body;
        if (!Array.isArray(categories)) {
            return res.status(400).json({ error: 'categories must be an array' });
        }
        const profile = await UserProfile_1.default.findOneAndUpdate({ userId }, { 'preferences.categories': categories }, { new: true, upsert: true });
        res.json({
            message: 'Categories updated successfully',
            categories: profile.preferences.categories,
        });
    }
    catch (error) {
        console.error('Error updating categories:', error);
        res.status(500).json({ error: 'Failed to update categories' });
    }
});
router.put('/notifications', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { notificationSettings } = req.body;
        if (!notificationSettings || typeof notificationSettings !== 'object') {
            return res.status(400).json({ error: 'Invalid notification settings' });
        }
        if (notificationSettings.frequency) {
            const validFrequencies = ['realtime', 'hourly', 'daily', 'weekly'];
            if (!validFrequencies.includes(notificationSettings.frequency)) {
                return res.status(400).json({
                    error: 'Invalid frequency. Must be one of: realtime, hourly, daily, weekly'
                });
            }
        }
        const profile = await UserProfile_1.default.findOneAndUpdate({ userId }, { notificationSettings }, { new: true, upsert: true });
        res.json({
            message: 'Notification settings updated successfully',
            notificationSettings: profile.notificationSettings,
        });
    }
    catch (error) {
        console.error('Error updating notification settings:', error);
        res.status(500).json({ error: 'Failed to update notification settings' });
    }
});
router.put('/trust-threshold', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { trustThreshold } = req.body;
        if (typeof trustThreshold !== 'number' || trustThreshold < 0 || trustThreshold > 100) {
            return res.status(400).json({
                error: 'Trust threshold must be a number between 0 and 100'
            });
        }
        const profile = await UserProfile_1.default.findOneAndUpdate({ userId }, { trustThreshold }, { new: true, upsert: true });
        res.json({
            message: 'Trust threshold updated successfully',
            trustThreshold: profile.trustThreshold,
        });
    }
    catch (error) {
        console.error('Error updating trust threshold:', error);
        res.status(500).json({ error: 'Failed to update trust threshold' });
    }
});
router.put('/blocked-sources', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { blockedSources } = req.body;
        if (!Array.isArray(blockedSources)) {
            return res.status(400).json({ error: 'blockedSources must be an array' });
        }
        const profile = await UserProfile_1.default.findOneAndUpdate({ userId }, { 'preferences.blockedSources': blockedSources }, { new: true, upsert: true });
        res.json({
            message: 'Blocked sources updated successfully',
            blockedSources: profile.preferences.blockedSources,
        });
    }
    catch (error) {
        console.error('Error updating blocked sources:', error);
        res.status(500).json({ error: 'Failed to update blocked sources' });
    }
});
router.get('/reading-history', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { limit = 50, offset = 0 } = req.query;
        const profile = await UserProfile_1.default.findOne({ userId });
        if (!profile) {
            return res.json({ history: [], total: 0 });
        }
        const history = profile.readingHistory
            .sort((a, b) => b.readAt.getTime() - a.readAt.getTime())
            .slice(Number(offset), Number(offset) + Number(limit));
        res.json({
            history,
            total: profile.readingHistory.length,
            limit: Number(limit),
            offset: Number(offset),
        });
    }
    catch (error) {
        console.error('Error fetching reading history:', error);
        res.status(500).json({ error: 'Failed to fetch reading history' });
    }
});
router.post('/reading-history', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { articleId, timeSpent, scrollDepth, completed } = req.body;
        if (!articleId) {
            return res.status(400).json({ error: 'articleId is required' });
        }
        const profile = await UserProfile_1.default.findOneAndUpdate({ userId }, {
            $push: {
                readingHistory: {
                    articleId,
                    readAt: new Date(),
                    timeSpent: timeSpent || 0,
                    scrollDepth: scrollDepth || 0,
                    completed: completed || false,
                },
            },
        }, { new: true, upsert: true });
        res.json({
            message: 'Reading history updated successfully',
            historyCount: profile.readingHistory.length,
        });
    }
    catch (error) {
        console.error('Error updating reading history:', error);
        res.status(500).json({ error: 'Failed to update reading history' });
    }
});
router.delete('/reading-history', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        await UserProfile_1.default.findOneAndUpdate({ userId }, { readingHistory: [] }, { new: true });
        res.json({ message: 'Reading history cleared successfully' });
    }
    catch (error) {
        console.error('Error clearing reading history:', error);
        res.status(500).json({ error: 'Failed to clear reading history' });
    }
});
router.get('/stats', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const stats = await PreferenceService_1.default.getReadingStats(userId);
        res.json(stats);
    }
    catch (error) {
        console.error('Error fetching reading stats:', error);
        res.status(500).json({ error: 'Failed to fetch reading statistics' });
    }
});
exports.default = router;
