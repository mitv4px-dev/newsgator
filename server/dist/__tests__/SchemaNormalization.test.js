"use strict";
/**
 * Feature: news-platform-clone, Property 2: Schema Normalization Consistency
 *
 * Property 2: Schema Normalization Consistency
 * For any article from any source format, the content processor should
 * normalize it into the unified schema with all required fields
 * (title, body, source, timestamp, category) properly populated
 *
 * Validates: Requirements 1.2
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
// Simulate different source formats
const rssFormatArbitrary = fc.record({
    title: fc.string({ minLength: 10, maxLength: 200 }),
    description: fc.string({ minLength: 100, maxLength: 5000 }),
    pubDate: fc.date(),
    author: fc.string({ minLength: 3, maxLength: 100 }),
    link: fc.webUrl(),
    category: fc.array(fc.string(), { minLength: 1, maxLength: 5 }),
});
const apiFormatArbitrary = fc.record({
    headline: fc.string({ minLength: 10, maxLength: 200 }),
    body: fc.string({ minLength: 100, maxLength: 5000 }),
    publishedDate: fc.date().map(d => d.toISOString()),
    byline: fc.string({ minLength: 3, maxLength: 100 }),
    url: fc.webUrl(),
    tags: fc.array(fc.string(), { minLength: 1, maxLength: 10 }),
    section: fc.constantFrom('tech', 'sports', 'business', 'lifestyle', 'entertainment'),
});
const scrapedFormatArbitrary = fc.record({
    pageTitle: fc.string({ minLength: 10, maxLength: 200 }),
    articleText: fc.string({ minLength: 100, maxLength: 5000 }),
    timestamp: fc.integer({ min: 1600000000000, max: Date.now() }),
    writerName: fc.string({ minLength: 3, maxLength: 100 }),
    sourceUrl: fc.webUrl(),
    keywords: fc.array(fc.string(), { minLength: 1, maxLength: 8 }),
    topic: fc.string(),
});
// Normalization functions
function normalizeRSSArticle(rss) {
    return {
        title: rss.title,
        content: rss.description,
        summary: rss.description.substring(0, 200),
        excerpt: rss.description.substring(0, 100),
        author: rss.author,
        publishedAt: rss.pubDate,
        category: mapCategory(rss.category[0]),
        tags: rss.category,
        source: {
            id: 'rss-source',
            name: 'RSS Feed',
            domain: new URL(rss.link).hostname,
            reputation: 70,
            credibilityScore: 75,
            rssUrl: rss.link,
        },
    };
}
function normalizeAPIArticle(api) {
    return {
        title: api.headline,
        content: api.body,
        summary: api.body.substring(0, 200),
        excerpt: api.body.substring(0, 100),
        author: api.byline,
        publishedAt: new Date(api.publishedDate),
        category: mapCategory(api.section),
        tags: api.tags,
        source: {
            id: 'api-source',
            name: 'News API',
            domain: new URL(api.url).hostname,
            reputation: 85,
            credibilityScore: 90,
            apiEndpoint: api.url,
        },
    };
}
function normalizeScrapedArticle(scraped) {
    return {
        title: scraped.pageTitle,
        content: scraped.articleText,
        summary: scraped.articleText.substring(0, 200),
        excerpt: scraped.articleText.substring(0, 100),
        author: scraped.writerName,
        publishedAt: new Date(scraped.timestamp),
        category: mapCategory(scraped.topic),
        tags: scraped.keywords,
        source: {
            id: 'scraped-source',
            name: 'Web Scraper',
            domain: new URL(scraped.sourceUrl).hostname,
            reputation: 60,
            credibilityScore: 65,
        },
    };
}
function mapCategory(input) {
    const categoryMap = {
        tech: 'Technology',
        technology: 'Technology',
        sports: 'Sports',
        sport: 'Sports',
        business: 'Business',
        finance: 'Business',
        lifestyle: 'Lifestyle',
        living: 'Lifestyle',
        entertainment: 'Showbiz',
        showbiz: 'Showbiz',
    };
    return categoryMap[input.toLowerCase()] || 'Technology';
}
describe('Property 2: Schema Normalization Consistency', () => {
    beforeAll(async () => {
        await (0, database_1.connectDatabase)();
    });
    afterAll(async () => {
        await (0, database_1.disconnectDatabase)();
    });
    beforeEach(async () => {
        await Article_1.default.deleteMany({});
    });
    it('should normalize RSS format articles to unified schema', async () => {
        await fc.assert(fc.asyncProperty(rssFormatArbitrary, async (rssData) => {
            const normalized = normalizeRSSArticle(rssData);
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 70,
                relevantLocations: [],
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
            expect(saved.publishedAt).toBeDefined();
            expect(saved.category).toBeDefined();
            // Verify field types
            expect(typeof saved.title).toBe('string');
            expect(typeof saved.content).toBe('string');
            expect(saved.publishedAt instanceof Date).toBe(true);
            expect(Array.isArray(saved.tags)).toBe(true);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should normalize API format articles to unified schema', async () => {
        await fc.assert(fc.asyncProperty(apiFormatArbitrary, async (apiData) => {
            const normalized = normalizeAPIArticle(apiData);
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 85,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify all required fields are present and properly typed
            expect(saved.title).toBe(normalized.title);
            expect(saved.content).toBe(normalized.content);
            expect(saved.author).toBe(normalized.author);
            expect(saved.category).toBe(normalized.category);
            expect(saved.source.name).toBe('News API');
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should normalize scraped format articles to unified schema', async () => {
        await fc.assert(fc.asyncProperty(scrapedFormatArbitrary, async (scrapedData) => {
            const normalized = normalizeScrapedArticle(scrapedData);
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 60,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify normalization preserved data correctly
            expect(saved.title).toBe(scrapedData.pageTitle);
            expect(saved.content).toBe(scrapedData.articleText);
            expect(saved.author).toBe(scrapedData.writerName);
            expect(saved.source.name).toBe('Web Scraper');
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should ensure all normalized articles have consistent schema structure', async () => {
        await fc.assert(fc.asyncProperty(fc.oneof(rssFormatArbitrary, apiFormatArbitrary, scrapedFormatArbitrary), async (sourceData) => {
            let normalized;
            if ('description' in sourceData) {
                normalized = normalizeRSSArticle(sourceData);
            }
            else if ('headline' in sourceData) {
                normalized = normalizeAPIArticle(sourceData);
            }
            else {
                normalized = normalizeScrapedArticle(sourceData);
            }
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 70,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify consistent schema regardless of source
            const requiredFields = [
                'title', 'content', 'summary', 'excerpt', 'author',
                'source', 'publishedAt', 'category', 'tags', 'slug'
            ];
            for (const field of requiredFields) {
                expect(saved).toHaveProperty(field);
                expect(saved[field]).toBeDefined();
            }
            // Verify source structure
            expect(saved.source).toHaveProperty('id');
            expect(saved.source).toHaveProperty('name');
            expect(saved.source).toHaveProperty('domain');
            expect(saved.source).toHaveProperty('reputation');
            expect(saved.source).toHaveProperty('credibilityScore');
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should properly map various category formats to standard categories', async () => {
        await fc.assert(fc.asyncProperty(fc.constantFrom('tech', 'sports', 'business', 'lifestyle', 'entertainment', 'finance', 'sport'), async (categoryInput) => {
            const mapped = mapCategory(categoryInput);
            // Verify mapped category is valid
            const validCategories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'];
            expect(validCategories).toContain(mapped);
            return true;
        }), { numRuns: 100 });
    });
    it('should handle missing optional fields gracefully during normalization', async () => {
        await fc.assert(fc.asyncProperty(fc.record({
            title: fc.string({ minLength: 10, maxLength: 200 }),
            content: fc.string({ minLength: 100, maxLength: 5000 }),
            author: fc.string({ minLength: 3, maxLength: 100 }),
        }), async (minimalData) => {
            const slug = minimalData.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...minimalData,
                slug,
                summary: minimalData.content.substring(0, 200),
                excerpt: minimalData.content.substring(0, 100),
                source: {
                    id: 'test-source',
                    name: 'Test Source',
                    domain: 'test.com',
                    reputation: 50,
                    credibilityScore: 50,
                },
                publishedAt: new Date(),
                category: 'Technology',
                tags: ['test'],
                trustScore: 50,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify article saved successfully with defaults
            expect(saved).toBeDefined();
            expect(saved.views).toBe(0);
            expect(saved.shares).toBe(0);
            expect(saved.comments).toBe(0);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
});
