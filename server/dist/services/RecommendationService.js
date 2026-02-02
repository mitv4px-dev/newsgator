"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationService = void 0;
const Article_1 = __importDefault(require("../models/Article"));
const UserProfile_1 = __importDefault(require("../models/UserProfile"));
class RecommendationService {
    /**
     * Track user reading interaction
     */
    async trackReading(userId, interaction) {
        try {
            let profile = await UserProfile_1.default.findOne({ userId });
            if (!profile) {
                profile = new UserProfile_1.default({
                    userId,
                    readingHistory: [],
                    preferences: { categories: [], tags: [], sources: [] },
                    engagementPatterns: {
                        averageReadTime: 0,
                        preferredCategories: new Map(),
                        preferredTags: new Map(),
                        readingTimes: [],
                    },
                });
            }
            // Add to reading history
            profile.readingHistory.push({
                articleId: interaction.articleId,
                readAt: new Date(),
                timeSpent: interaction.timeSpent,
                scrollDepth: interaction.scrollDepth,
                completed: interaction.completed,
            });
            // Limit history to last 100 articles
            if (profile.readingHistory.length > 100) {
                profile.readingHistory = profile.readingHistory.slice(-100);
            }
            // Get article details to update preferences
            const article = await Article_1.default.findById(interaction.articleId);
            if (article) {
                // Update category preferences
                const categoryCount = profile.engagementPatterns.preferredCategories.get(article.category) || 0;
                profile.engagementPatterns.preferredCategories.set(article.category, categoryCount + 1);
                // Update tag preferences
                article.tags.forEach(tag => {
                    const tagCount = profile.engagementPatterns.preferredTags.get(tag) || 0;
                    profile.engagementPatterns.preferredTags.set(tag, tagCount + 1);
                });
                // Update average read time
                const totalReadTime = profile.readingHistory.reduce((sum, h) => sum + h.timeSpent, 0);
                profile.engagementPatterns.averageReadTime = totalReadTime / profile.readingHistory.length;
            }
            await profile.save();
        }
        catch (error) {
            console.error('Error tracking reading interaction:', error);
            throw error;
        }
    }
    /**
     * Update user preferences
     */
    async updatePreferences(userId, preferences) {
        try {
            let profile = await UserProfile_1.default.findOne({ userId });
            if (!profile) {
                profile = new UserProfile_1.default({
                    userId,
                    preferences: { categories: [], tags: [], sources: [] },
                });
            }
            if (preferences.categories) {
                profile.preferences.categories = preferences.categories;
            }
            if (preferences.tags) {
                profile.preferences.tags = preferences.tags;
            }
            if (preferences.sources) {
                profile.preferences.sources = preferences.sources;
            }
            if (preferences.trustThreshold !== undefined) {
                profile.trustThreshold = preferences.trustThreshold;
            }
            await profile.save();
            return profile;
        }
        catch (error) {
            console.error('Error updating preferences:', error);
            throw error;
        }
    }
    /**
     * Get user profile
     */
    async getUserProfile(userId) {
        try {
            return await UserProfile_1.default.findOne({ userId });
        }
        catch (error) {
            console.error('Error getting user profile:', error);
            throw error;
        }
    }
    /**
     * Generate personalized feed for user
     */
    async generatePersonalizedFeed(userId, limit = 20) {
        try {
            const profile = await UserProfile_1.default.findOne({ userId });
            // If no profile, return general trending content
            if (!profile) {
                return this.generateDefaultFeed(limit);
            }
            // Get top preferred categories
            const preferredCategories = Array.from(profile.engagementPatterns.preferredCategories.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([category]) => category);
            // Get top preferred tags
            const preferredTags = Array.from(profile.engagementPatterns.preferredTags.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([tag]) => tag);
            // Build recommendation query
            const query = {
                trustScore: { $gte: profile.trustThreshold },
            };
            // Exclude recently read articles
            const recentArticleIds = profile.readingHistory.slice(-20).map(h => h.articleId);
            if (recentArticleIds.length > 0) {
                query._id = { $nin: recentArticleIds };
            }
            // Get personalized articles based on preferences
            const personalizedQuery = {
                ...query,
                $or: [
                    { category: { $in: preferredCategories } },
                    { tags: { $in: preferredTags } },
                ],
            };
            const recommendedArticles = await Article_1.default.find(personalizedQuery)
                .sort({ publishedAt: -1, trustScore: -1 })
                .limit(limit)
                .lean();
            // Get featured articles (high trust score, recent)
            const featuredArticles = await Article_1.default.find({
                trustScore: { $gte: 80 },
                publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
            })
                .sort({ trustScore: -1, publishedAt: -1 })
                .limit(5)
                .lean();
            // Get category-specific feeds
            const categoryFeeds = await Promise.all(preferredCategories.map(async (category) => {
                const articles = await Article_1.default.find({
                    category,
                    trustScore: { $gte: profile.trustThreshold },
                })
                    .sort({ publishedAt: -1 })
                    .limit(5)
                    .lean();
                return { category, articles };
            }));
            // Get trending topics (most common tags in recent articles)
            const recentArticles = await Article_1.default.find({
                publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
            })
                .select('tags')
                .lean();
            const tagCounts = new Map();
            recentArticles.forEach(article => {
                article.tags.forEach(tag => {
                    tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
                });
            });
            const trendingTopics = Array.from(tagCounts.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([tag]) => tag);
            return {
                featuredArticles,
                categoryFeeds,
                trendingTopics,
                recommendedArticles,
            };
        }
        catch (error) {
            console.error('Error generating personalized feed:', error);
            throw error;
        }
    }
    /**
     * Generate default feed for users without profile
     */
    async generateDefaultFeed(limit = 20) {
        try {
            // Get recent high-quality articles
            const featuredArticles = await Article_1.default.find({
                trustScore: { $gte: 70 },
                publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
            })
                .sort({ trustScore: -1, publishedAt: -1 })
                .limit(5)
                .lean();
            // Get articles from each category
            const categories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'];
            const categoryFeeds = await Promise.all(categories.map(async (category) => {
                const articles = await Article_1.default.find({ category })
                    .sort({ publishedAt: -1 })
                    .limit(5)
                    .lean();
                return { category, articles };
            }));
            // Get trending topics
            const recentArticles = await Article_1.default.find({
                publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
            })
                .select('tags')
                .lean();
            const tagCounts = new Map();
            recentArticles.forEach(article => {
                article.tags.forEach(tag => {
                    tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
                });
            });
            const trendingTopics = Array.from(tagCounts.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([tag]) => tag);
            // Get general recommended articles
            const recommendedArticles = await Article_1.default.find()
                .sort({ publishedAt: -1, trustScore: -1 })
                .limit(limit)
                .lean();
            return {
                featuredArticles,
                categoryFeeds,
                trendingTopics,
                recommendedArticles,
            };
        }
        catch (error) {
            console.error('Error generating default feed:', error);
            throw error;
        }
    }
    /**
     * Get similar articles based on content
     */
    async getSimilarArticles(articleId, limit = 5) {
        try {
            const article = await Article_1.default.findById(articleId);
            if (!article) {
                return [];
            }
            // Find articles with similar tags or same category
            const similarArticles = await Article_1.default.find({
                _id: { $ne: articleId },
                $or: [
                    { tags: { $in: article.tags } },
                    { category: article.category },
                ],
            })
                .sort({ publishedAt: -1 })
                .limit(limit)
                .lean();
            return similarArticles;
        }
        catch (error) {
            console.error('Error getting similar articles:', error);
            throw error;
        }
    }
    /**
     * Get trending articles
     */
    async getTrendingArticles(limit = 10) {
        try {
            // Get recent articles with high engagement (views, shares)
            // For now, use trust score and recency as proxy
            const trendingArticles = await Article_1.default.find({
                publishedAt: { $gte: new Date(Date.now() - 48 * 60 * 60 * 1000) },
            })
                .sort({ trustScore: -1, views: -1, shares: -1, publishedAt: -1 })
                .limit(limit)
                .lean();
            return trendingArticles;
        }
        catch (error) {
            console.error('Error getting trending articles:', error);
            throw error;
        }
    }
}
exports.RecommendationService = RecommendationService;
exports.default = new RecommendationService();
