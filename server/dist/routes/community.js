"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const CommunitySubmission_1 = __importDefault(require("../models/CommunitySubmission"));
const ContributorProfile_1 = __importDefault(require("../models/ContributorProfile"));
const auth_1 = require("../utils/auth");
const router = express_1.default.Router();
// Submit community content
router.post('/submit', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { title, content, summary, category, tags, media, location, authorName, } = req.body;
        // Validation
        if (!title || !content || !category || !authorName) {
            return res.status(400).json({
                error: 'Missing required fields: title, content, category, authorName',
            });
        }
        if (content.length < 100) {
            return res.status(400).json({
                error: 'Content must be at least 100 characters',
            });
        }
        // Create submission
        const submission = await CommunitySubmission_1.default.create({
            userId,
            authorName,
            authorEmail: req.user?.email,
            title,
            content,
            summary,
            category,
            tags: tags || [],
            media: media || [],
            location,
            status: 'pending',
        });
        // Update contributor profile
        await ContributorProfile_1.default.findOneAndUpdate({ userId }, {
            $inc: { 'reputation.totalSubmissions': 1 },
            $set: { lastSubmissionAt: new Date() },
        }, { upsert: true });
        res.status(201).json({
            message: 'Submission created successfully',
            submission: {
                id: submission._id,
                title: submission.title,
                status: submission.status,
                createdAt: submission.createdAt,
            },
        });
    }
    catch (error) {
        console.error('Error creating submission:', error);
        res.status(500).json({ error: 'Failed to create submission' });
    }
});
// Get user's submissions
router.get('/my-submissions', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { status, limit = 20, offset = 0 } = req.query;
        const query = { userId };
        if (status) {
            query.status = status;
        }
        const submissions = await CommunitySubmission_1.default.find(query)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip(Number(offset));
        const total = await CommunitySubmission_1.default.countDocuments(query);
        res.json({
            submissions,
            total,
            limit: Number(limit),
            offset: Number(offset),
        });
    }
    catch (error) {
        console.error('Error fetching submissions:', error);
        res.status(500).json({ error: 'Failed to fetch submissions' });
    }
});
// Get single submission
router.get('/submissions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const submission = await CommunitySubmission_1.default.findById(id);
        if (!submission) {
            return res.status(404).json({ error: 'Submission not found' });
        }
        // Increment view count
        submission.views += 1;
        await submission.save();
        res.json(submission);
    }
    catch (error) {
        console.error('Error fetching submission:', error);
        res.status(500).json({ error: 'Failed to fetch submission' });
    }
});
// Get approved community content (public feed)
router.get('/feed', async (req, res) => {
    try {
        const { category, location, limit = 20, offset = 0 } = req.query;
        const query = { status: 'approved' };
        if (category) {
            query.category = category;
        }
        if (location) {
            query['location.city'] = new RegExp(location, 'i');
        }
        const submissions = await CommunitySubmission_1.default.find(query)
            .sort({ publishedAt: -1 })
            .limit(Number(limit))
            .skip(Number(offset))
            .select('-moderationNotes -flags');
        const total = await CommunitySubmission_1.default.countDocuments(query);
        res.json({
            submissions,
            total,
            limit: Number(limit),
            offset: Number(offset),
        });
    }
    catch (error) {
        console.error('Error fetching community feed:', error);
        res.status(500).json({ error: 'Failed to fetch community feed' });
    }
});
// Upvote submission
router.post('/submissions/:id/upvote', auth_1.authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const submission = await CommunitySubmission_1.default.findByIdAndUpdate(id, { $inc: { upvotes: 1 } }, { new: true });
        if (!submission) {
            return res.status(404).json({ error: 'Submission not found' });
        }
        // Update contributor reputation
        await ContributorProfile_1.default.findOneAndUpdate({ userId: submission.userId }, { $inc: { 'reputation.totalUpvotes': 1 } });
        res.json({
            message: 'Upvoted successfully',
            upvotes: submission.upvotes,
        });
    }
    catch (error) {
        console.error('Error upvoting submission:', error);
        res.status(500).json({ error: 'Failed to upvote submission' });
    }
});
// Downvote submission
router.post('/submissions/:id/downvote', auth_1.authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const submission = await CommunitySubmission_1.default.findByIdAndUpdate(id, { $inc: { downvotes: 1 } }, { new: true });
        if (!submission) {
            return res.status(404).json({ error: 'Submission not found' });
        }
        // Update contributor reputation
        await ContributorProfile_1.default.findOneAndUpdate({ userId: submission.userId }, { $inc: { 'reputation.totalDownvotes': 1 } });
        res.json({
            message: 'Downvoted successfully',
            downvotes: submission.downvotes,
        });
    }
    catch (error) {
        console.error('Error downvoting submission:', error);
        res.status(500).json({ error: 'Failed to downvote submission' });
    }
});
// Flag submission
router.post('/submissions/:id/flag', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { id } = req.params;
        const { reason } = req.body;
        if (!reason) {
            return res.status(400).json({ error: 'Reason is required' });
        }
        const submission = await CommunitySubmission_1.default.findByIdAndUpdate(id, {
            $push: {
                flags: {
                    userId,
                    reason,
                    flaggedAt: new Date(),
                },
            },
            $set: { status: 'flagged' },
        }, { new: true });
        if (!submission) {
            return res.status(404).json({ error: 'Submission not found' });
        }
        res.json({
            message: 'Submission flagged successfully',
            status: submission.status,
        });
    }
    catch (error) {
        console.error('Error flagging submission:', error);
        res.status(500).json({ error: 'Failed to flag submission' });
    }
});
// Get contributor profile
router.get('/contributors/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let profile = await ContributorProfile_1.default.findOne({ userId });
        if (!profile) {
            return res.status(404).json({ error: 'Contributor not found' });
        }
        // Calculate current reputation
        const reputationScore = profile.calculateReputation();
        profile.reputation.score = reputationScore;
        await profile.save();
        res.json(profile);
    }
    catch (error) {
        console.error('Error fetching contributor profile:', error);
        res.status(500).json({ error: 'Failed to fetch contributor profile' });
    }
});
// Update contributor profile
router.put('/contributors/profile', auth_1.authenticate, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { displayName, bio, avatar, location, expertise } = req.body;
        const profile = await ContributorProfile_1.default.findOneAndUpdate({ userId }, {
            displayName,
            bio,
            avatar,
            location,
            expertise,
        }, { new: true, upsert: true });
        res.json({
            message: 'Profile updated successfully',
            profile,
        });
    }
    catch (error) {
        console.error('Error updating contributor profile:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});
// Get top contributors
router.get('/contributors/leaderboard', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const contributors = await ContributorProfile_1.default.find()
            .sort({ 'reputation.score': -1 })
            .limit(Number(limit))
            .select('userId displayName avatar location reputation badges verificationStatus');
        res.json(contributors);
    }
    catch (error) {
        console.error('Error fetching leaderboard:', error);
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
});
exports.default = router;
