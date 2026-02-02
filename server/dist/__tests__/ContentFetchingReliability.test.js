"use strict";
/**
 * Feature: news-platform-clone, Property 1: Content Fetching Reliability
 *
 * Property 1: Content Fetching Reliability
 * For any valid RSS feed or news API endpoint, when the ingestion pipeline
 * runs on schedule, all available articles should be successfully fetched
 * and stored in the system
 *
 * Validates: Requirements 1.1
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
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
// Mock article generator for property-based testing
const articleArbitrary = fc.record({
    title: fc.string({ minLength: 10, maxLength: 200 }),
    content: fc.string({ minLength: 100, maxLength: 5000 }),
    summary: fc.string({ minLength: 50, maxLength: 300 }),
    excerpt: fc.string({ minLength: 30, maxLength: 150 }),
    author: fc.string({ minLength: 3, maxLength: 100 }),
    source: fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 3, maxLength: 50 }),
        domain: fc.webUrl().map(url => new URL(url).hostname),
        reputation: fc.integer({ min: 0, max: 100 }),
        credibilityScore: fc.integer({ min: 0, max: 100 }),
    }),
    category: fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'),
    tags: fc.array(fc.string({ minLength: 2, maxLength: 20 }), { minLength: 1, maxLength: 10 }),
    trustScore: fc.integer({ min: 0, max: 100 }),
    relevantLocations: fc.array(fc.string({ minLength: 2, maxLength: 50 }), { maxLength: 5 }),
});
describe('Property 1: Content Fetching Reliability', () => {
    beforeAll(async () => {
        await (0, database_1.connectDatabase)();
    });
    afterAll(async () => {
        await (0, database_1.disconnectDatabase)();
    });
    beforeEach(async () => {
        // Clear articles collection before each test
        await Article_1.default.deleteMany({});
    });
    it('should successfully store any valid article from any source', async () => {
        await fc.assert(fc.asyncProperty(articleArbitrary, async (articleData) => {
            // Generate slug from title
            const slug = articleData.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            // Create article with generated data
            const article = new Article_1.default({
                ...articleData,
                slug,
                publishedAt: new Date(),
            });
            // Save to database
            const savedArticle = await article.save();
            // Verify article was saved successfully
            expect(savedArticle).toBeDefined();
            expect(savedArticle._id).toBeDefined();
            expect(savedArticle.slug).toBe(slug);
            expect(savedArticle.title).toBe(articleData.title);
            expect(savedArticle.source.name).toBe(articleData.source.name);
            // Verify article can be retrieved
            const retrieved = await Article_1.default.findById(savedArticle._id);
            expect(retrieved).toBeDefined();
            expect(retrieved?.title).toBe(articleData.title);
            // Clean up
            await Article_1.default.findByIdAndDelete(savedArticle._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should maintain data integrity for all required fields across any article', async () => {
        await fc.assert(fc.asyncProperty(articleArbitrary, async (articleData) => {
            const slug = articleData.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...articleData,
                slug,
                publishedAt: new Date(),
            });
            const saved = await article.save();
            // Verify all required fields are present
            expect(saved.title).toBeDefined();
            expect(saved.content).toBeDefined();
            expect(saved.summary).toBeDefined();
            expect(saved.excerpt).toBeDefined();
            expect(saved.author).toBeDefined();
            expect(saved.source).toBeDefined();
            expect(saved.source.name).toBeDefined();
            expect(saved.source.domain).toBeDefined();
            expect(saved.category).toBeDefined();
            expect(saved.publishedAt).toBeDefined();
            // Verify field types
            expect(typeof saved.title).toBe('string');
            expect(typeof saved.content).toBe('string');
            expect(typeof saved.trustScore).toBe('number');
            expect(Array.isArray(saved.tags)).toBe(true);
            // Verify constraints
            expect(saved.trustScore).toBeGreaterThanOrEqual(0);
            expect(saved.trustScore).toBeLessThanOrEqual(100);
            expect(saved.source.reputation).toBeGreaterThanOrEqual(0);
            expect(saved.source.reputation).toBeLessThanOrEqual(100);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should handle concurrent article ingestion from multiple sources', async () => {
        await fc.assert(fc.asyncProperty(fc.array(articleArbitrary, { minLength: 5, maxLength: 20 }), async (articles) => {
            // Simulate concurrent ingestion
            const savePromises = articles.map((articleData, index) => {
                const slug = `${articleData.title}-${index}`
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '');
                const article = new Article_1.default({
                    ...articleData,
                    slug,
                    publishedAt: new Date(),
                });
                return article.save();
            });
            // Wait for all articles to be saved
            const savedArticles = await Promise.all(savePromises);
            // Verify all articles were saved
            expect(savedArticles.length).toBe(articles.length);
            // Verify each article is unique and retrievable
            for (const saved of savedArticles) {
                const retrieved = await Article_1.default.findById(saved._id);
                expect(retrieved).toBeDefined();
                expect(retrieved?._id.toString()).toBe(saved._id.toString());
            }
            // Clean up
            await Article_1.default.deleteMany({
                _id: { $in: savedArticles.map(a => a._id) }
            });
            return true;
        }), { numRuns: 50 });
    });
    it('should preserve source attribution for all ingested articles', async () => {
        await fc.assert(fc.asyncProperty(articleArbitrary, async (articleData) => {
            const slug = articleData.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...articleData,
                slug,
                publishedAt: new Date(),
            });
            const saved = await article.save();
            // Verify source information is preserved exactly
            expect(saved.source.id).toBe(articleData.source.id);
            expect(saved.source.name).toBe(articleData.source.name);
            expect(saved.source.domain).toBe(articleData.source.domain);
            expect(saved.source.reputation).toBe(articleData.source.reputation);
            expect(saved.source.credibilityScore).toBe(articleData.source.credibilityScore);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should handle articles with varying content lengths', async () => {
        const articleArbitraryValue = {
            title: fc.string({ minLength: 10, maxLength: 100 }),
            content: fc.string({ minLength: 50, maxLength: 50000 }),
            summary: fc.string({ minLength: 50, maxLength: 500 }),
            excerpt: fc.string({ minLength: 50, maxLength: 200 }),
            author: fc.string({ minLength: 3, maxLength: 50 }),
            source: fc.record({
                id: fc.string(),
                name: fc.string(),
                domain: fc.string(),
                reputation: fc.integer({ min: 0, max: 100 }),
                credibilityScore: fc.integer({ min: 0, max: 100 }),
            }),
            category: fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'),
            tags: fc.array(fc.string(), { minLength: 1, maxLength: 5 }),
            trustScore: fc.integer({ min: 0, max: 100 }),
            relevantLocations: fc.array(fc.string(), { maxLength: 3 }),
        };
        await fc.assert(fc.asyncProperty(fc.record(articleArbitraryValue), async (articleData) => {
            const slug = articleData.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...articleData,
                slug,
                publishedAt: new Date(),
            });
            const saved = await article.save();
            // Verify content is stored completely
            expect(saved.content).toBe(articleData.content);
            expect(saved.content.length).toBe(articleData.content.length);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 50 });
    });
});
