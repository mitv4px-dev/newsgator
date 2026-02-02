"use strict";
/**
 * Property-Based Test: User Behavior Learning
 *
 * Feature: news-platform-clone
 * Property 11: User Behavior Learning
 *
 * Property Statement:
 * For any user interaction with content, the recommendation engine should update
 * its understanding of user preferences based on reading behavior, topic preferences,
 * and engagement patterns
 *
 * Validates: Requirements 3.1
 *
 * This test uses fast-check to generate random user interactions and validates that:
 * 1. Reading interactions are tracked correctly
 * 2. User preferences are learned from reading history
 * 3. Category preferences are updated based on reading patterns
 * 4. Tag preferences are updated based on article tags
 * 5. Average read time is calculated correctly
 * 6. Personalized feeds reflect learned preferences
 * 7. Preference updates are reflected immediately
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fc = __importStar(require("fast-check"));
const RecommendationService_1 = require("../services/RecommendationService");
const UserProfile_1 = __importDefault(require("../models/UserProfile"));
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
describe('Property 11: User Behavior Learning', () => {
    let recommendationService;
    beforeAll(async () => {
        await (0, database_1.connectDatabase)();
        recommendationService = new RecommendationService_1.RecommendationService();
    });
    afterAll(async () => {
        await (0, database_1.disconnectDatabase)();
    });
    beforeEach(async () => {
        // Clean up test data
        await UserProfile_1.default.deleteMany({});
        await Article_1.default.deleteMany({});
    });
    // Helper to create test article
    const createTestArticle = async (data) => {
        const article = new Article_1.default({
            title: data.title,
            content: data.content || 'Test content',
            summary: data.summary || 'Test summary',
            excerpt: data.excerpt || 'Test excerpt',
            author: data.author || 'Test Author',
            source: data.source || {
                name: 'Test Source',
                domain: 'test.com',
                reputation: 80,
                credibilityScore: 75,
            },
            publishedAt: data.publishedAt || new Date(),
            category: data.category,
            tags: data.tags || [],
            slug: data.slug || data.title.toLowerCase().replace(/\s+/g, '-'),
            trustScore: data.trustScore || 70,
        });
        await article.save();
        return article;
    };
    describe('Reading Interaction Tracking', () => {
        it('should track reading interactions correctly', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                timeSpent: fc.integer({ min: 10, max: 600 }),
                scrollDepth: fc.integer({ min: 0, max: 100 }),
                completed: fc.boolean(),
            }), async ({ userId, timeSpent, scrollDepth, completed }) => {
                // Create test article
                const article = await createTestArticle({
                    title: 'Test Article',
                    category: 'Technology',
                    tags: ['AI', 'tech'],
                });
                // Track reading interaction
                await recommendationService.trackReading(userId, {
                    articleId: article._id.toString(),
                    timeSpent,
                    scrollDepth,
                    completed,
                });
                // Verify interaction was tracked
                const profile = await UserProfile_1.default.findOne({ userId });
                expect(profile).toBeDefined();
                expect(profile.readingHistory.length).toBe(1);
                const interaction = profile.readingHistory[0];
                expect(interaction.articleId).toBe(article._id.toString());
                expect(interaction.timeSpent).toBe(timeSpent);
                expect(interaction.scrollDepth).toBe(scrollDepth);
                expect(interaction.completed).toBe(completed);
            }), { numRuns: 100 });
        }, 60000);
        it('should maintain reading history with proper limits', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                interactionCount: fc.integer({ min: 1, max: 150 }),
            }), async ({ userId, interactionCount }) => {
                // Create multiple articles and track interactions
                for (let i = 0; i < interactionCount; i++) {
                    const article = await createTestArticle({
                        title: `Article ${i}`,
                        category: 'Technology',
                        tags: ['test'],
                    });
                    await recommendationService.trackReading(userId, {
                        articleId: article._id.toString(),
                        timeSpent: 60,
                        scrollDepth: 80,
                        completed: true,
                    });
                }
                // Verify history is limited to 100 items
                const profile = await UserProfile_1.default.findOne({ userId });
                expect(profile).toBeDefined();
                expect(profile.readingHistory.length).toBeLessThanOrEqual(100);
                // If more than 100 interactions, should keep the most recent
                if (interactionCount > 100) {
                    expect(profile.readingHistory.length).toBe(100);
                }
                else {
                    expect(profile.readingHistory.length).toBe(interactionCount);
                }
            }), { numRuns: 50 });
        }, 120000);
    });
    describe('Category Preference Learning', () => {
        it('should learn category preferences from reading patterns', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                categories: fc.array(fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'), { minLength: 2, maxLength: 5 }),
            }), async ({ userId, categories }) => {
                // Track reading interactions for different categories
                const categoryCounts = new Map();
                for (const category of categories) {
                    const article = await createTestArticle({
                        title: `${category} Article`,
                        category,
                        tags: ['test'],
                    });
                    await recommendationService.trackReading(userId, {
                        articleId: article._id.toString(),
                        timeSpent: 60,
                        scrollDepth: 80,
                        completed: true,
                    });
                    categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
                }
                // Verify category preferences are tracked
                const profile = await UserProfile_1.default.findOne({ userId });
                expect(profile).toBeDefined();
                // Check that all categories are tracked
                categories.forEach(category => {
                    const count = profile.engagementPatterns.preferredCategories.get(category);
                    expect(count).toBeGreaterThan(0);
                });
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Tag Preference Learning', () => {
        it('should learn tag preferences from article tags', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                tags: fc.array(fc.string({ minLength: 2, maxLength: 10 }), { minLength: 2, maxLength: 5 }),
            }), async ({ userId, tags }) => {
                // Create article with specific tags
                const article = await createTestArticle({
                    title: 'Test Article',
                    category: 'Technology',
                    tags,
                });
                // Track reading interaction
                await recommendationService.trackReading(userId, {
                    articleId: article._id.toString(),
                    timeSpent: 60,
                    scrollDepth: 80,
                    completed: true,
                });
                // Verify tag preferences are tracked
                const profile = await UserProfile_1.default.findOne({ userId });
                expect(profile).toBeDefined();
                // Check that all tags are tracked
                tags.forEach(tag => {
                    const count = profile.engagementPatterns.preferredTags.get(tag);
                    expect(count).toBeGreaterThan(0);
                });
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Average Read Time Calculation', () => {
        it('should calculate average read time correctly', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                readTimes: fc.array(fc.integer({ min: 10, max: 600 }), { minLength: 1, maxLength: 10 }),
            }), async ({ userId, readTimes }) => {
                // Track multiple reading interactions
                for (const timeSpent of readTimes) {
                    const article = await createTestArticle({
                        title: `Article ${timeSpent}`,
                        category: 'Technology',
                        tags: ['test'],
                    });
                    await recommendationService.trackReading(userId, {
                        articleId: article._id.toString(),
                        timeSpent,
                        scrollDepth: 80,
                        completed: true,
                    });
                }
                // Verify average read time is calculated correctly
                const profile = await UserProfile_1.default.findOne({ userId });
                expect(profile).toBeDefined();
                const expectedAverage = readTimes.reduce((sum, t) => sum + t, 0) / readTimes.length;
                expect(profile.engagementPatterns.averageReadTime).toBeCloseTo(expectedAverage, 1);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Preference Updates', () => {
        it('should update explicit preferences correctly', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                categories: fc.array(fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'), { minLength: 1, maxLength: 3 }),
                tags: fc.array(fc.string({ minLength: 2, maxLength: 10 }), { minLength: 1, maxLength: 5 }),
                trustThreshold: fc.integer({ min: 0, max: 100 }),
            }), async ({ userId, categories, tags, trustThreshold }) => {
                // Update preferences
                const profile = await recommendationService.updatePreferences(userId, {
                    categories,
                    tags,
                    trustThreshold,
                });
                // Verify preferences are updated
                expect(profile.preferences.categories).toEqual(categories);
                expect(profile.preferences.tags).toEqual(tags);
                expect(profile.trustThreshold).toBe(trustThreshold);
                // Verify preferences persist
                const retrievedProfile = await UserProfile_1.default.findOne({ userId });
                expect(retrievedProfile).toBeDefined();
                expect(retrievedProfile.preferences.categories).toEqual(categories);
                expect(retrievedProfile.preferences.tags).toEqual(tags);
                expect(retrievedProfile.trustThreshold).toBe(trustThreshold);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Personalized Feed Generation', () => {
        it('should generate feeds reflecting learned preferences', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                preferredCategory: fc.constantFrom('Technology', 'Sports', 'Business'),
                trustThreshold: fc.integer({ min: 50, max: 90 }),
            }), async ({ userId, preferredCategory, trustThreshold }) => {
                // Create articles in preferred category
                for (let i = 0; i < 5; i++) {
                    await createTestArticle({
                        title: `${preferredCategory} Article ${i}`,
                        category: preferredCategory,
                        tags: ['preferred'],
                        trustScore: trustThreshold + 10,
                    });
                }
                // Create articles in other categories
                await createTestArticle({
                    title: 'Other Category Article',
                    category: 'Lifestyle',
                    tags: ['other'],
                    trustScore: trustThreshold + 10,
                });
                // Set user preferences
                await recommendationService.updatePreferences(userId, {
                    categories: [preferredCategory],
                    trustThreshold,
                });
                // Track some reading in preferred category
                const article = await Article_1.default.findOne({ category: preferredCategory });
                if (article) {
                    await recommendationService.trackReading(userId, {
                        articleId: article._id.toString(),
                        timeSpent: 120,
                        scrollDepth: 90,
                        completed: true,
                    });
                }
                // Generate personalized feed
                const feed = await recommendationService.generatePersonalizedFeed(userId, 10);
                // Verify feed reflects preferences
                expect(feed).toBeDefined();
                expect(feed.recommendedArticles).toBeDefined();
                expect(Array.isArray(feed.categoryFeeds)).toBe(true);
                // Check that preferred category is in category feeds
                const hasPreferredCategory = feed.categoryFeeds.some(cf => cf.category === preferredCategory);
                expect(hasPreferredCategory).toBe(true);
            }), { numRuns: 50 });
        }, 120000);
        it('should respect trust threshold in recommendations', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                userId: fc.uuid(),
                trustThreshold: fc.integer({ min: 60, max: 90 }),
            }), async ({ userId, trustThreshold }) => {
                // Create articles with varying trust scores
                await createTestArticle({
                    title: 'High Trust Article',
                    category: 'Technology',
                    tags: ['test'],
                    trustScore: trustThreshold + 10,
                });
                await createTestArticle({
                    title: 'Low Trust Article',
                    category: 'Technology',
                    tags: ['test'],
                    trustScore: trustThreshold - 10,
                });
                // Set trust threshold
                await recommendationService.updatePreferences(userId, {
                    trustThreshold,
                });
                // Generate personalized feed
                const feed = await recommendationService.generatePersonalizedFeed(userId, 10);
                // Verify all recommended articles meet trust threshold
                feed.recommendedArticles.forEach(article => {
                    expect(article.trustScore).toBeGreaterThanOrEqual(trustThreshold);
                });
            }), { numRuns: 50 });
        }, 120000);
    });
    describe('Similar Articles', () => {
        it('should find similar articles based on tags and category', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                category: fc.constantFrom('Technology', 'Sports', 'Business'),
                tags: fc.array(fc.string({ minLength: 2, maxLength: 10 }), { minLength: 2, maxLength: 4 }),
            }), async ({ category, tags }) => {
                // Create main article
                const mainArticle = await createTestArticle({
                    title: 'Main Article',
                    category,
                    tags,
                });
                // Create similar articles (same category or tags)
                await createTestArticle({
                    title: 'Similar Article 1',
                    category,
                    tags: [tags[0]],
                });
                await createTestArticle({
                    title: 'Similar Article 2',
                    category,
                    tags: tags.slice(0, 2),
                });
                // Create dissimilar article
                await createTestArticle({
                    title: 'Different Article',
                    category: 'Lifestyle',
                    tags: ['different'],
                });
                // Get similar articles
                const similar = await recommendationService.getSimilarArticles(mainArticle._id.toString(), 5);
                // Verify similar articles are returned
                expect(Array.isArray(similar)).toBe(true);
                expect(similar.length).toBeGreaterThan(0);
                // Verify similar articles share category or tags
                similar.forEach(article => {
                    const sharesCategoryOrTags = article.category === category ||
                        article.tags.some((tag) => tags.includes(tag));
                    expect(sharesCategoryOrTags).toBe(true);
                });
            }), { numRuns: 50 });
        }, 120000);
    });
    describe('Trending Articles', () => {
        it('should return recent high-quality articles as trending', async () => {
            await fc.assert(fc.asyncProperty(fc.integer({ min: 3, max: 10 }), async (articleCount) => {
                const now = new Date();
                // Create recent articles with varying trust scores
                for (let i = 0; i < articleCount; i++) {
                    await createTestArticle({
                        title: `Recent Article ${i}`,
                        category: 'Technology',
                        tags: ['trending'],
                        trustScore: 70 + (i * 5),
                        publishedAt: new Date(now.getTime() - i * 60 * 60 * 1000), // Hours ago
                    });
                }
                // Create old article (should not be trending)
                await createTestArticle({
                    title: 'Old Article',
                    category: 'Technology',
                    tags: ['old'],
                    trustScore: 90,
                    publishedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
                });
                // Get trending articles
                const trending = await recommendationService.getTrendingArticles(5);
                // Verify trending articles are recent
                expect(Array.isArray(trending)).toBe(true);
                expect(trending.length).toBeGreaterThan(0);
                trending.forEach(article => {
                    const publishedDate = new Date(article.publishedAt);
                    const hoursSincePublished = (now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60);
                    expect(hoursSincePublished).toBeLessThan(48);
                });
            }), { numRuns: 50 });
        }, 120000);
    });
});
