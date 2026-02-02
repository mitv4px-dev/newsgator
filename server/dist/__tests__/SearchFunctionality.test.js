"use strict";
/**
 * Property-Based Test: Multi-Modal Search Support
 *
 * Feature: news-platform-clone
 * Property 25: Multi-Modal Search Support
 *
 * Property Statement:
 * For any search query, the recommendation engine should support full-text search,
 * semantic search, and filter combinations as specified by the user
 *
 * Validates: Requirements 6.1
 *
 * This test uses fast-check to generate random search queries and validates that:
 * 1. Full-text search returns relevant results matching query terms
 * 2. Category filters correctly restrict results to specified categories
 * 3. Tag filters correctly restrict results to articles with specified tags
 * 4. Date range filters correctly restrict results to specified time periods
 * 5. Combined filters work together correctly (AND logic)
 * 6. Search handles edge cases (empty queries, special characters, etc.)
 * 7. Pagination works correctly with all filter combinations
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
const SearchService_1 = require("../services/SearchService");
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
describe('Property 25: Multi-Modal Search Support', () => {
    let searchService;
    beforeAll(async () => {
        await (0, database_1.connectDatabase)();
        searchService = new SearchService_1.SearchService();
        // Initialize Elasticsearch index
        try {
            await searchService.initializeIndex();
        }
        catch (error) {
            console.log('Index may already exist, continuing...');
        }
    });
    afterAll(async () => {
        await (0, database_1.disconnectDatabase)();
    });
    // Helper to create test articles
    const createTestArticle = async (data) => {
        const article = new Article_1.default({
            title: data.title,
            content: data.content,
            summary: data.summary || data.content.substring(0, 100),
            excerpt: data.excerpt || data.content.substring(0, 50),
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
        await searchService.indexArticle(article);
        // Wait for Elasticsearch to index
        await new Promise(resolve => setTimeout(resolve, 1000));
        return article;
    };
    // Clean up test data
    const cleanupTestData = async () => {
        await Article_1.default.deleteMany({});
        // Note: In production, you'd also clean up Elasticsearch index
    };
    describe('Full-Text Search', () => {
        it('should return articles matching query terms in title or content', async () => {
            await cleanupTestData();
            // Create test articles with known content
            await createTestArticle({
                title: 'Breaking News: Technology Advances',
                content: 'Artificial intelligence is revolutionizing the tech industry',
                category: 'Technology',
                tags: ['AI', 'tech'],
            });
            await createTestArticle({
                title: 'Sports Update: Championship Finals',
                content: 'The basketball team won the championship game',
                category: 'Sports',
                tags: ['basketball', 'championship'],
            });
            // Search for "technology"
            const results = await searchService.search({ query: 'technology' });
            expect(results.articles.length).toBeGreaterThan(0);
            expect(results.articles[0].title).toContain('Technology');
        }, 30000);
        it('should handle property-based full-text search queries', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                searchTerm: fc.oneof(fc.constantFrom('technology', 'sports', 'business', 'news', 'breaking'), fc.string({ minLength: 3, maxLength: 20 }).filter(s => /^[a-zA-Z\s]+$/.test(s))),
                page: fc.integer({ min: 1, max: 3 }),
                limit: fc.integer({ min: 5, max: 20 }),
            }), async ({ searchTerm, page, limit }) => {
                const results = await searchService.search({
                    query: searchTerm,
                    page,
                    limit,
                });
                // Property 1: Results should be an array
                expect(Array.isArray(results.articles)).toBe(true);
                // Property 2: Total should be non-negative
                expect(results.total).toBeGreaterThanOrEqual(0);
                // Property 3: Page number should match request
                expect(results.page).toBe(page);
                // Property 4: Number of results should not exceed limit
                expect(results.articles.length).toBeLessThanOrEqual(limit);
                // Property 5: Pages calculation should be correct
                expect(results.pages).toBe(Math.ceil(results.total / limit));
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Category Filtering', () => {
        beforeEach(async () => {
            await cleanupTestData();
            // Create articles in different categories
            await createTestArticle({
                title: 'Tech Article 1',
                content: 'Content about technology',
                category: 'Technology',
            });
            await createTestArticle({
                title: 'Sports Article 1',
                content: 'Content about sports',
                category: 'Sports',
            });
            await createTestArticle({
                title: 'Business Article 1',
                content: 'Content about business',
                category: 'Business',
            });
        });
        it('should filter articles by category', async () => {
            const results = await searchService.search({ category: 'Technology' });
            expect(results.articles.length).toBeGreaterThan(0);
            results.articles.forEach(article => {
                expect(article.category).toBe('Technology');
            });
        }, 30000);
        it('should handle property-based category filtering', async () => {
            await fc.assert(fc.asyncProperty(fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'), async (category) => {
                const results = await searchService.search({ category });
                // Property 1: All results should match the category filter
                results.articles.forEach(article => {
                    expect(article.category).toBe(category);
                });
                // Property 2: Results should be properly paginated
                expect(results.page).toBe(1);
                expect(results.total).toBeGreaterThanOrEqual(0);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Tag Filtering', () => {
        beforeEach(async () => {
            await cleanupTestData();
            await createTestArticle({
                title: 'AI Article',
                content: 'Content about AI',
                category: 'Technology',
                tags: ['AI', 'machine-learning', 'tech'],
            });
            await createTestArticle({
                title: 'Sports Article',
                content: 'Content about basketball',
                category: 'Sports',
                tags: ['basketball', 'NBA', 'sports'],
            });
        });
        it('should filter articles by tags', async () => {
            const results = await searchService.search({ tags: ['AI'] });
            expect(results.articles.length).toBeGreaterThan(0);
            results.articles.forEach(article => {
                expect(article.tags).toContain('AI');
            });
        }, 30000);
        it('should handle property-based tag filtering', async () => {
            await fc.assert(fc.asyncProperty(fc.array(fc.constantFrom('AI', 'tech', 'sports', 'basketball', 'business'), { minLength: 1, maxLength: 3 }), async (tags) => {
                const results = await searchService.search({ tags });
                // Property 1: All results should have at least one of the specified tags
                results.articles.forEach(article => {
                    const hasMatchingTag = tags.some(tag => article.tags.includes(tag));
                    expect(hasMatchingTag).toBe(true);
                });
                // Property 2: Results structure should be valid
                expect(results.total).toBeGreaterThanOrEqual(0);
                expect(Array.isArray(results.articles)).toBe(true);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Date Range Filtering', () => {
        beforeEach(async () => {
            await cleanupTestData();
            const now = new Date();
            const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            await createTestArticle({
                title: 'Recent Article',
                content: 'Recent content',
                category: 'Technology',
                publishedAt: now,
            });
            await createTestArticle({
                title: 'Yesterday Article',
                content: 'Yesterday content',
                category: 'Technology',
                publishedAt: yesterday,
            });
            await createTestArticle({
                title: 'Old Article',
                content: 'Old content',
                category: 'Technology',
                publishedAt: lastWeek,
            });
        });
        it('should filter articles by date range', async () => {
            const now = new Date();
            const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
            const results = await searchService.search({
                dateFrom: twoDaysAgo,
                dateTo: now,
            });
            expect(results.articles.length).toBeGreaterThan(0);
            results.articles.forEach(article => {
                const publishedDate = new Date(article.publishedAt);
                expect(publishedDate.getTime()).toBeGreaterThanOrEqual(twoDaysAgo.getTime());
                expect(publishedDate.getTime()).toBeLessThanOrEqual(now.getTime());
            });
        }, 30000);
        it('should handle property-based date range filtering', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                daysAgo: fc.integer({ min: 1, max: 30 }),
                rangeDays: fc.integer({ min: 1, max: 10 }),
            }), async ({ daysAgo, rangeDays }) => {
                const now = new Date();
                const dateFrom = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
                const dateTo = new Date(dateFrom.getTime() + rangeDays * 24 * 60 * 60 * 1000);
                const results = await searchService.search({
                    dateFrom,
                    dateTo,
                });
                // Property 1: All results should be within date range
                results.articles.forEach(article => {
                    const publishedDate = new Date(article.publishedAt);
                    expect(publishedDate.getTime()).toBeGreaterThanOrEqual(dateFrom.getTime());
                    expect(publishedDate.getTime()).toBeLessThanOrEqual(dateTo.getTime());
                });
                // Property 2: Results should be sorted by date (descending)
                for (let i = 0; i < results.articles.length - 1; i++) {
                    const current = new Date(results.articles[i].publishedAt);
                    const next = new Date(results.articles[i + 1].publishedAt);
                    expect(current.getTime()).toBeGreaterThanOrEqual(next.getTime());
                }
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Combined Filters', () => {
        beforeEach(async () => {
            await cleanupTestData();
            const now = new Date();
            const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            await createTestArticle({
                title: 'AI Technology News',
                content: 'Latest developments in artificial intelligence',
                category: 'Technology',
                tags: ['AI', 'tech'],
                publishedAt: now,
            });
            await createTestArticle({
                title: 'Sports Technology',
                content: 'Technology in sports',
                category: 'Sports',
                tags: ['tech', 'sports'],
                publishedAt: yesterday,
            });
            await createTestArticle({
                title: 'Business AI',
                content: 'AI in business',
                category: 'Business',
                tags: ['AI', 'business'],
                publishedAt: now,
            });
        });
        it('should combine multiple filters correctly', async () => {
            const now = new Date();
            const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
            const results = await searchService.search({
                query: 'technology',
                category: 'Technology',
                tags: ['AI'],
                dateFrom: twoDaysAgo,
                dateTo: now,
            });
            expect(results.articles.length).toBeGreaterThan(0);
            results.articles.forEach(article => {
                expect(article.category).toBe('Technology');
                expect(article.tags).toContain('AI');
                const publishedDate = new Date(article.publishedAt);
                expect(publishedDate.getTime()).toBeGreaterThanOrEqual(twoDaysAgo.getTime());
            });
        }, 30000);
        it('should handle property-based combined filter queries', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                query: fc.option(fc.constantFrom('technology', 'AI', 'sports', 'business'), { nil: undefined }),
                category: fc.option(fc.constantFrom('Technology', 'Sports', 'Business'), { nil: undefined }),
                tags: fc.option(fc.array(fc.constantFrom('AI', 'tech', 'sports', 'business'), { minLength: 1, maxLength: 2 }), { nil: undefined }),
                daysAgo: fc.integer({ min: 1, max: 7 }),
            }), async ({ query, category, tags, daysAgo }) => {
                const now = new Date();
                const dateFrom = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
                const results = await searchService.search({
                    query,
                    category,
                    tags,
                    dateFrom,
                    dateTo: now,
                });
                // Property 1: Results should match all specified filters
                results.articles.forEach(article => {
                    if (category) {
                        expect(article.category).toBe(category);
                    }
                    if (tags && tags.length > 0) {
                        const hasMatchingTag = tags.some(tag => article.tags.includes(tag));
                        expect(hasMatchingTag).toBe(true);
                    }
                    const publishedDate = new Date(article.publishedAt);
                    expect(publishedDate.getTime()).toBeGreaterThanOrEqual(dateFrom.getTime());
                    expect(publishedDate.getTime()).toBeLessThanOrEqual(now.getTime());
                });
                // Property 2: Pagination should work correctly
                expect(results.page).toBe(1);
                expect(results.total).toBeGreaterThanOrEqual(0);
                expect(results.pages).toBe(Math.ceil(results.total / 10));
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Edge Cases and Error Handling', () => {
        it('should handle empty search queries gracefully', async () => {
            const results = await searchService.search({});
            expect(Array.isArray(results.articles)).toBe(true);
            expect(results.total).toBeGreaterThanOrEqual(0);
        }, 30000);
        it('should handle property-based edge cases', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                query: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
                page: fc.integer({ min: 1, max: 100 }),
                limit: fc.integer({ min: 1, max: 50 }),
            }), async ({ query, page, limit }) => {
                const results = await searchService.search({
                    query,
                    page,
                    limit,
                });
                // Property 1: Should never throw errors
                expect(results).toBeDefined();
                // Property 2: Should always return valid structure
                expect(Array.isArray(results.articles)).toBe(true);
                expect(typeof results.total).toBe('number');
                expect(typeof results.page).toBe('number');
                expect(typeof results.pages).toBe('number');
                // Property 3: Pagination math should be consistent
                expect(results.page).toBe(page);
                expect(results.articles.length).toBeLessThanOrEqual(limit);
                expect(results.pages).toBe(Math.ceil(results.total / limit));
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Pagination Consistency', () => {
        it('should handle property-based pagination correctly', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                page: fc.integer({ min: 1, max: 5 }),
                limit: fc.integer({ min: 5, max: 20 }),
            }), async ({ page, limit }) => {
                const results = await searchService.search({
                    page,
                    limit,
                });
                // Property 1: Page number should match request
                expect(results.page).toBe(page);
                // Property 2: Results should not exceed limit
                expect(results.articles.length).toBeLessThanOrEqual(limit);
                // Property 3: Total pages calculation should be correct
                const expectedPages = Math.ceil(results.total / limit);
                expect(results.pages).toBe(expectedPages);
                // Property 4: If page exceeds total pages, results should be empty
                if (page > results.pages && results.total > 0) {
                    expect(results.articles.length).toBe(0);
                }
            }), { numRuns: 100 });
        }, 60000);
    });
});
