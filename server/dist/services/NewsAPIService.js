"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsAPIService = void 0;
exports.getNewsAPIService = getNewsAPIService;
const axios_1 = __importDefault(require("axios"));
const Article_1 = __importDefault(require("../models/Article"));
const Source_1 = __importDefault(require("../models/Source"));
class NewsAPIService {
    constructor(config) {
        this.requestCount = 0;
        this.requestLimit = 100; // Per day for free tier
        this.lastResetTime = new Date();
        this.apiKey = config.apiKey;
        this.client = axios_1.default.create({
            baseURL: config.baseUrl || 'https://newsapi.org/v2',
            timeout: 10000,
            headers: {
                'X-Api-Key': this.apiKey,
            },
        });
    }
    /**
     * Fetch articles from NewsAPI
     */
    async fetchArticles(params) {
        // Check rate limit
        if (!this.checkRateLimit()) {
            throw new Error('API rate limit exceeded. Please try again later.');
        }
        let success = 0;
        let failed = 0;
        try {
            const response = await this.client.get('/top-headlines', {
                params: {
                    category: params.category?.toLowerCase(),
                    country: params.country || 'us',
                    q: params.query,
                    pageSize: params.pageSize || 20,
                },
            });
            this.incrementRequestCount();
            if (response.data.status !== 'ok') {
                throw new Error('NewsAPI returned error status');
            }
            for (const article of response.data.articles) {
                try {
                    await this.processArticle(article, params.category || 'Technology');
                    success++;
                }
                catch (error) {
                    console.error(`Failed to process article: ${article.title}`, error);
                    failed++;
                }
            }
            console.log(`NewsAPI ingestion complete: ${success} success, ${failed} failed`);
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                if (error.response?.status === 429) {
                    throw new Error('NewsAPI rate limit exceeded');
                }
                throw new Error(`NewsAPI request failed: ${error.message}`);
            }
            throw error;
        }
        return { success, failed };
    }
    /**
     * Process a single NewsAPI article
     */
    async processArticle(article, category) {
        // Skip articles without required fields
        if (!article.title || !article.description) {
            console.log('Skipping article with missing required fields');
            return;
        }
        // Generate slug
        const slug = this.generateSlug(article.title);
        // Check if article already exists
        const existing = await Article_1.default.findOne({ slug });
        if (existing) {
            console.log(`Article already exists: ${article.title}`);
            return;
        }
        // Get or create source
        const source = await this.getOrCreateSource(article.source);
        // Normalize content
        const content = article.content || article.description;
        const cleanContent = this.cleanContent(content);
        // Prepare article data
        const articleData = {
            slug,
            title: article.title,
            content: cleanContent,
            summary: this.generateSummary(cleanContent),
            excerpt: this.generateExcerpt(cleanContent),
            author: article.author || 'Unknown',
            source: {
                id: source._id.toString(),
                name: source.name,
                domain: source.domain,
                reputation: source.reputation,
                credibilityScore: source.credibilityScore,
                apiEndpoint: article.url,
            },
            publishedAt: new Date(article.publishedAt),
            category: this.mapCategory(category),
            tags: this.extractTags(article),
            trustScore: source.reputation,
            relevantLocations: [],
        };
        // Add featured image if available
        if (article.urlToImage && this.isValidImageUrl(article.urlToImage)) {
            articleData.featuredImage = {
                url: article.urlToImage,
                alt: article.title,
            };
        }
        const newArticle = new Article_1.default(articleData);
        await newArticle.save();
        console.log(`Article saved: ${article.title} ${article.urlToImage ? '🖼️' : ''}`);
    }
    /**
     * Check if URL is a valid image
     */
    isValidImageUrl(url) {
        if (!url || url.length < 10)
            return false;
        try {
            new URL(url); // Validate URL format
            // Skip tracking pixels and small images
            if (url.includes('1x1') || url.includes('pixel'))
                return false;
            // Check for image extensions or image-related paths
            const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
            const lowerUrl = url.toLowerCase();
            return imageExtensions.some(ext => lowerUrl.includes(ext)) ||
                lowerUrl.includes('image') ||
                lowerUrl.includes('img');
        }
        catch {
            return false;
        }
    }
    /**
     * Get or create source
     */
    async getOrCreateSource(sourceData) {
        const sourceName = sourceData.name || 'Unknown Source';
        let source = await Source_1.default.findOne({ name: sourceName });
        if (!source) {
            source = new Source_1.default({
                name: sourceName,
                domain: this.extractDomain(sourceName),
                reputation: 75,
                credibilityScore: 80,
            });
            await source.save();
        }
        return source;
    }
    /**
     * Extract domain from source name
     */
    extractDomain(sourceName) {
        return sourceName
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '')
            .substring(0, 50) + '.com';
    }
    /**
     * Map category to standard format
     */
    mapCategory(category) {
        const categoryMap = {
            technology: 'Technology',
            tech: 'Technology',
            sports: 'Sports',
            sport: 'Sports',
            business: 'Business',
            finance: 'Business',
            entertainment: 'Showbiz',
            lifestyle: 'Lifestyle',
            health: 'Lifestyle',
        };
        return categoryMap[category.toLowerCase()] || 'Technology';
    }
    /**
     * Generate slug from title
     */
    generateSlug(title) {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
            .substring(0, 100);
    }
    /**
     * Clean content
     */
    cleanContent(content) {
        return content
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/\[.*?\]/g, '') // Remove [+1234 chars] type annotations
            .trim();
    }
    /**
     * Generate summary
     */
    generateSummary(content) {
        const cleaned = this.cleanContent(content);
        return cleaned.substring(0, 300).trim() + (cleaned.length > 300 ? '...' : '');
    }
    /**
     * Generate excerpt
     */
    generateExcerpt(content) {
        const cleaned = this.cleanContent(content);
        return cleaned.substring(0, 150).trim() + (cleaned.length > 150 ? '...' : '');
    }
    /**
     * Extract tags from article
     */
    extractTags(article) {
        const tags = [];
        // Extract from title
        const titleWords = article.title
            .toLowerCase()
            .split(/\s+/)
            .filter(word => word.length > 4)
            .slice(0, 3);
        tags.push(...titleWords);
        // Add source as tag
        if (article.source.name) {
            tags.push(article.source.name.toLowerCase().replace(/\s+/g, '-'));
        }
        // Ensure at least one tag
        if (tags.length === 0) {
            tags.push('news');
        }
        return [...new Set(tags)].slice(0, 10);
    }
    /**
     * Check rate limit
     */
    checkRateLimit() {
        const now = new Date();
        const hoursSinceReset = (now.getTime() - this.lastResetTime.getTime()) / (1000 * 60 * 60);
        // Reset counter every 24 hours
        if (hoursSinceReset >= 24) {
            this.requestCount = 0;
            this.lastResetTime = now;
        }
        return this.requestCount < this.requestLimit;
    }
    /**
     * Increment request count
     */
    incrementRequestCount() {
        this.requestCount++;
    }
    /**
     * Get remaining quota
     */
    getRemainingQuota() {
        return Math.max(0, this.requestLimit - this.requestCount);
    }
}
exports.NewsAPIService = NewsAPIService;
// Export singleton instance
let newsAPIService = null;
function getNewsAPIService(apiKey) {
    if (!newsAPIService) {
        const key = apiKey || process.env.NEWS_API_KEY;
        if (!key) {
            throw new Error('NewsAPI key is required');
        }
        newsAPIService = new NewsAPIService({ apiKey: key });
    }
    return newsAPIService;
}
exports.default = NewsAPIService;
