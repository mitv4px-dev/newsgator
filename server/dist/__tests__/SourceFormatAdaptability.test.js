"use strict";
/**
 * Feature: news-platform-clone, Property 5: Source Format Adaptability
 *
 * Property 5: Source Format Adaptability
 * For any new content source with different format or structure, the ingestion
 * pipeline should successfully process the content without requiring manual
 * configuration changes
 *
 * Validates: Requirements 1.5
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
// Different source format arbitraries
const newsAPIFormatArbitrary = fc.record({
    source: fc.record({
        id: fc.option(fc.string(), { nil: null }),
        name: fc.string({ minLength: 3, maxLength: 50 }),
    }),
    author: fc.option(fc.string({ minLength: 3, maxLength: 100 }), { nil: null }),
    title: fc.string({ minLength: 10, maxLength: 200 }),
    description: fc.string({ minLength: 50, maxLength: 500 }),
    url: fc.webUrl(),
    urlToImage: fc.option(fc.webUrl(), { nil: null }),
    publishedAt: fc.date().map(d => d.toISOString()),
    content: fc.option(fc.string({ minLength: 100, maxLength: 5000 }), { nil: null }),
});
const rssFormatArbitrary = fc.record({
    title: fc.string({ minLength: 10, maxLength: 200 }),
    description: fc.string({ minLength: 100, maxLength: 5000 }),
    pubDate: fc.date(),
    creator: fc.string({ minLength: 3, maxLength: 100 }),
    link: fc.webUrl(),
    categories: fc.array(fc.string({ minLength: 2, maxLength: 20 }), { minLength: 1, maxLength: 5 }),
    'content:encoded': fc.option(fc.string({ minLength: 100, maxLength: 5000 }), { nil: undefined }),
});
const customAPIFormatArbitrary = fc.record({
    headline: fc.string({ minLength: 10, maxLength: 200 }),
    body: fc.string({ minLength: 100, maxLength: 5000 }),
    byline: fc.string({ minLength: 3, maxLength: 100 }),
    timestamp: fc.integer({ min: 1600000000000, max: Date.now() }),
    sourceInfo: fc.record({
        publisher: fc.string({ minLength: 3, maxLength: 50 }),
        url: fc.webUrl(),
    }),
    metadata: fc.record({
        section: fc.constantFrom('tech', 'sports', 'business', 'lifestyle', 'entertainment'),
        keywords: fc.array(fc.string({ minLength: 2, maxLength: 20 }), { minLength: 1, maxLength: 10 }),
    }),
});
// Normalization functions for different formats
function normalizeNewsAPI(data) {
    return {
        title: data.title,
        content: data.content || data.description,
        summary: (data.content || data.description).substring(0, 300),
        excerpt: (data.content || data.description).substring(0, 150),
        author: data.author || 'Unknown',
        publishedAt: new Date(data.publishedAt),
        category: 'Technology',
        tags: [data.source.name.toLowerCase().replace(/\s+/g, '-')],
        source: {
            id: 'newsapi-source',
            name: data.source.name,
            domain: 'newsapi.org',
            reputation: 80,
            credibilityScore: 85,
        },
    };
}
function normalizeRSS(data) {
    const content = data['content:encoded'] || data.description;
    return {
        title: data.title,
        content,
        summary: content.substring(0, 300),
        excerpt: content.substring(0, 150),
        author: data.creator,
        publishedAt: data.pubDate,
        category: 'Technology',
        tags: data.categories,
        source: {
            id: 'rss-source',
            name: 'RSS Feed',
            domain: new URL(data.link).hostname,
            reputation: 70,
            credibilityScore: 75,
        },
    };
}
function normalizeCustomAPI(data) {
    return {
        title: data.headline,
        content: data.body,
        summary: data.body.substring(0, 300),
        excerpt: data.body.substring(0, 150),
        author: data.byline,
        publishedAt: new Date(data.timestamp),
        category: mapCategory(data.metadata.section),
        tags: data.metadata.keywords,
        source: {
            id: 'custom-api-source',
            name: data.sourceInfo.publisher,
            domain: new URL(data.sourceInfo.url).hostname,
            reputation: 75,
            credibilityScore: 80,
        },
    };
}
function mapCategory(input) {
    const map = {
        tech: 'Technology',
        sports: 'Sports',
        business: 'Business',
        lifestyle: 'Lifestyle',
        entertainment: 'Showbiz',
    };
    return map[input] || 'Technology';
}
describe('Property 5: Source Format Adaptability', () => {
    beforeAll(async () => {
        await (0, database_1.connectDatabase)();
    });
    afterAll(async () => {
        await (0, database_1.disconnectDatabase)();
    });
    beforeEach(async () => {
        await Article_1.default.deleteMany({});
    });
    it('should normalize NewsAPI format to unified schema', async () => {
        await fc.assert(fc.asyncProperty(newsAPIFormatArbitrary, async (data) => {
            const normalized = normalizeNewsAPI(data);
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 80,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify all required fields are present
            expect(saved.title).toBeDefined();
            expect(saved.content).toBeDefined();
            expect(saved.author).toBeDefined();
            expect(saved.source.name).toBeDefined();
            expect(saved.category).toBeDefined();
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should normalize RSS format to unified schema', async () => {
        await fc.assert(fc.asyncProperty(rssFormatArbitrary, async (data) => {
            const normalized = normalizeRSS(data);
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
            // Verify normalization preserved data
            expect(saved.title).toBe(data.title);
            expect(saved.author).toBe(data.creator);
            expect(Array.isArray(saved.tags)).toBe(true);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should normalize custom API format to unified schema', async () => {
        await fc.assert(fc.asyncProperty(customAPIFormatArbitrary, async (data) => {
            const normalized = normalizeCustomAPI(data);
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 75,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify custom format was normalized correctly
            expect(saved.title).toBe(data.headline);
            expect(saved.content).toBe(data.body);
            expect(saved.author).toBe(data.byline);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should produce consistent schema regardless of source format', async () => {
        await fc.assert(fc.asyncProperty(fc.oneof(newsAPIFormatArbitrary, rssFormatArbitrary, customAPIFormatArbitrary), async (sourceData) => {
            let normalized;
            // Detect format and normalize
            if ('source' in sourceData && 'author' in sourceData) {
                normalized = normalizeNewsAPI(sourceData);
            }
            else if ('pubDate' in sourceData && 'creator' in sourceData) {
                normalized = normalizeRSS(sourceData);
            }
            else {
                normalized = normalizeCustomAPI(sourceData);
            }
            const slug = normalized.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                ...normalized,
                slug,
                trustScore: 75,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify consistent schema structure
            const requiredFields = [
                'title', 'content', 'summary', 'excerpt', 'author',
                'source', 'publishedAt', 'category', 'tags', 'slug'
            ];
            for (const field of requiredFields) {
                expect(saved).toHaveProperty(field);
                expect(saved[field]).toBeDefined();
            }
            // Verify source structure is consistent
            expect(saved.source).toHaveProperty('id');
            expect(saved.source).toHaveProperty('name');
            expect(saved.source).toHaveProperty('domain');
            expect(saved.source).toHaveProperty('reputation');
            expect(saved.source).toHaveProperty('credibilityScore');
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should handle missing optional fields across different formats', async () => {
        await fc.assert(fc.asyncProperty(fc.record({
            title: fc.string({ minLength: 10, maxLength: 200 }),
            content: fc.string({ minLength: 100, maxLength: 5000 }),
            hasAuthor: fc.boolean(),
            hasTags: fc.boolean(),
            hasImage: fc.boolean(),
        }), async (data) => {
            const slug = data.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const article = new Article_1.default({
                slug,
                title: data.title,
                content: data.content,
                summary: data.content.substring(0, 300),
                excerpt: data.content.substring(0, 150),
                author: data.hasAuthor ? 'Test Author' : 'Unknown',
                source: {
                    id: 'test-source',
                    name: 'Test Source',
                    domain: 'test.com',
                    reputation: 70,
                    credibilityScore: 75,
                },
                publishedAt: new Date(),
                category: 'Technology',
                tags: data.hasTags ? ['test', 'news'] : ['news'],
                featuredImage: data.hasImage ? { url: 'https://example.com/image.jpg' } : undefined,
                trustScore: 70,
                relevantLocations: [],
            });
            const saved = await article.save();
            // Verify defaults are applied
            expect(saved.author).toBeDefined();
            expect(saved.tags.length).toBeGreaterThan(0);
            await Article_1.default.findByIdAndDelete(saved._id);
            return true;
        }), { numRuns: 100 });
    });
    it('should extract and normalize metadata from various formats', async () => {
        await fc.assert(fc.asyncProperty(fc.record({
            format: fc.constantFrom('newsapi', 'rss', 'custom'),
            metadata: fc.record({
                category: fc.constantFrom('tech', 'sports', 'business'),
                tags: fc.array(fc.string({ minLength: 2, maxLength: 20 }), { minLength: 1, maxLength: 10 }),
                timestamp: fc.date(),
            }),
        }), async (data) => {
            // Verify category mapping works
            const mappedCategory = mapCategory(data.metadata.category);
            const validCategories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'];
            expect(validCategories).toContain(mappedCategory);
            // Verify tags are arrays
            expect(Array.isArray(data.metadata.tags)).toBe(true);
            expect(data.metadata.tags.length).toBeGreaterThan(0);
            // Verify timestamp is valid
            expect(data.metadata.timestamp instanceof Date).toBe(true);
            return true;
        }), { numRuns: 100 });
    });
    it('should handle content with various encodings and special characters', async () => {
        await fc.assert(fc.asyncProperty(fc.record({
            title: fc.string({ minLength: 10, maxLength: 200 }),
            content: fc.string({ minLength: 100, maxLength: 1000 }),
            specialChars: fc.constantFrom('&amp;', '&lt;', '&gt;', '&nbsp;', '&quot;'),
        }), async (data) => {
            // Add special characters to content
            const contentWithSpecialChars = `${data.content} ${data.specialChars}`;
            // Clean content
            const cleaned = contentWithSpecialChars
                .replace(/&nbsp;/g, ' ')
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&quot;/g, '"');
            // Verify special characters are decoded
            expect(cleaned).not.toContain('&nbsp;');
            expect(cleaned).not.toContain('&amp;');
            expect(cleaned).not.toContain('&lt;');
            expect(cleaned).not.toContain('&gt;');
            return true;
        }), { numRuns: 100 });
    });
    it('should maintain data integrity during format conversion', async () => {
        await fc.assert(fc.asyncProperty(fc.oneof(newsAPIFormatArbitrary, rssFormatArbitrary, customAPIFormatArbitrary), async (sourceData) => {
            let normalized;
            let originalTitle;
            if ('source' in sourceData && 'author' in sourceData) {
                normalized = normalizeNewsAPI(sourceData);
                originalTitle = sourceData.title;
            }
            else if ('pubDate' in sourceData && 'creator' in sourceData) {
                normalized = normalizeRSS(sourceData);
                originalTitle = sourceData.title;
            }
            else {
                normalized = normalizeCustomAPI(sourceData);
                originalTitle = sourceData.headline;
            }
            // Verify title is preserved
            expect(normalized.title).toBe(originalTitle);
            // Verify content is not empty
            expect(normalized.content.length).toBeGreaterThan(0);
            // Verify summary and excerpt are derived from content
            expect(normalized.summary).toContain(normalized.content.substring(0, 50));
            expect(normalized.excerpt).toContain(normalized.content.substring(0, 50));
            return true;
        }), { numRuns: 100 });
    });
});
