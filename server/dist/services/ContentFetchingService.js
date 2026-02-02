"use strict";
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
exports.ContentFetchingService = void 0;
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
const url_1 = require("url");
class ContentFetchingService {
    constructor() {
        this.userAgent = 'Mozilla/5.0 (compatible; NewsGator/1.0; +https://newsgator.com/bot)';
        this.timeout = 15000; // 15 seconds
        this.maxContentLength = 500000; // 500KB max content (increased for full articles)
    }
    /**
     * Fetch full article content from URL
     */
    async fetchArticleContent(url) {
        try {
            const response = await axios_1.default.get(url, {
                headers: {
                    'User-Agent': this.userAgent,
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Accept-Encoding': 'gzip, deflate',
                    'Connection': 'keep-alive',
                },
                timeout: this.timeout,
                maxContentLength: this.maxContentLength,
            });
            if (response.status !== 200) {
                throw new Error(`HTTP ${response.status}`);
            }
            return this.extractContent(response.data, url);
        }
        catch (error) {
            console.error(`Failed to fetch content from ${url}:`, error);
            return null;
        }
    }
    /**
     * Extract article content from HTML
     */
    extractContent(html, url) {
        const $ = cheerio.load(html);
        const domain = new url_1.URL(url).hostname;
        // Try different extraction strategies based on domain
        switch (domain) {
            case 'www.nature.com':
                return this.extractNatureContent($, url);
            case 'www.espn.com':
                return this.extractESPNContent($, url);
            case 'www.cnbc.com':
                return this.extractCNBCContent($, url);
            case 'www.gq.com':
                return this.extractGQContent($, url);
            case 'www.vogue.com':
                return this.extractVogueContent($, url);
            case 'www.rollingstone.com':
                return this.extractRollingStoneContent($, url);
            default:
                return this.extractGenericContent($, url);
        }
    }
    /**
     * Extract images from HTML
     */
    extractImages($, url) {
        const images = [];
        const baseUrl = new url_1.URL(url);
        // Try Open Graph image first
        const ogImage = $('meta[property="og:image"]').attr('content');
        if (ogImage) {
            images.push(this.normalizeImageUrl(ogImage, baseUrl));
        }
        // Try Twitter card image
        const twitterImage = $('meta[name="twitter:image"]').attr('content');
        if (twitterImage && !images.includes(twitterImage)) {
            images.push(this.normalizeImageUrl(twitterImage, baseUrl));
        }
        // Try featured/hero images
        const heroSelectors = [
            'article img[class*="hero"]',
            'article img[class*="featured"]',
            'article img[class*="lead"]',
            '.article-image img',
            '.featured-image img',
            '.hero-image img',
            'figure.lead img',
            'picture img',
        ];
        for (const selector of heroSelectors) {
            $(selector).each((_, el) => {
                const src = $(el).attr('src') || $(el).attr('data-src');
                if (src && this.isValidImageUrl(src)) {
                    const normalized = this.normalizeImageUrl(src, baseUrl);
                    if (!images.includes(normalized)) {
                        images.push(normalized);
                    }
                }
            });
        }
        // Try article body images
        $('article img, .article-content img, .content img').each((_, el) => {
            const src = $(el).attr('src') || $(el).attr('data-src');
            if (src && this.isValidImageUrl(src)) {
                const normalized = this.normalizeImageUrl(src, baseUrl);
                if (!images.includes(normalized) && images.length < 10) {
                    images.push(normalized);
                }
            }
        });
        return images.slice(0, 5); // Limit to 5 images
    }
    /**
     * Normalize image URL to absolute URL
     */
    normalizeImageUrl(imageUrl, baseUrl) {
        try {
            // Already absolute URL
            if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
                return imageUrl;
            }
            // Protocol-relative URL
            if (imageUrl.startsWith('//')) {
                return `https:${imageUrl}`;
            }
            // Absolute path
            if (imageUrl.startsWith('/')) {
                return `${baseUrl.protocol}//${baseUrl.host}${imageUrl}`;
            }
            // Relative path
            return new url_1.URL(imageUrl, baseUrl.href).href;
        }
        catch {
            return imageUrl;
        }
    }
    /**
     * Check if URL is a valid image
     */
    isValidImageUrl(url) {
        if (!url || url.length < 5)
            return false;
        // Skip tracking pixels and small images
        if (url.includes('1x1') || url.includes('pixel'))
            return false;
        // Check for image extensions
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];
        const lowerUrl = url.toLowerCase();
        return imageExtensions.some(ext => lowerUrl.includes(ext)) ||
            lowerUrl.includes('image') ||
            lowerUrl.includes('img');
    }
    /**
     * Extract content from Nature articles
     */
    extractNatureContent($, url) {
        try {
            const title = $('h1.c-article-title, h1[data-test="article-title"]').first().text().trim();
            // Nature articles have content in specific divs
            const contentSelectors = [
                '.c-article-body',
                '.article-item-body',
                '[data-test="article-body"]',
                '.main-content'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const element = $(selector);
                if (element.length > 0) {
                    // Remove unwanted elements
                    element.find('script, style, .ad, .advertisement, .social-share').remove();
                    content = element.text().trim();
                    break;
                }
            }
            const author = $('.c-article-author-list, .author-list, [data-test="author"]').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'Unknown',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting Nature content:', error);
            return null;
        }
    }
    /**
     * Extract content from ESPN articles
     */
    extractESPNContent($, url) {
        try {
            const title = $('h1, .headline, .article-header h1').first().text().trim();
            const contentSelectors = [
                '.article-body',
                '.story-body',
                '.content-body',
                '.main-content p'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const elements = $(selector);
                if (elements.length > 0) {
                    elements.find('script, style, .ad, .advertisement').remove();
                    content = elements.map((_, el) => $(el).text()).get().join('\n\n').trim();
                    break;
                }
            }
            const author = $('.author, .byline, .writer').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'ESPN',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting ESPN content:', error);
            return null;
        }
    }
    /**
     * Extract content from CNBC articles
     */
    extractCNBCContent($, url) {
        try {
            const title = $('h1.ArticleHeader-headline, h1.story-headline').first().text().trim();
            const contentSelectors = [
                '.ArticleBody-articleBody',
                '.story-body',
                '.group'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const elements = $(selector + ' p');
                if (elements.length > 0) {
                    elements.find('script, style, .ad').remove();
                    content = elements.map((_, el) => $(el).text()).get().join('\n\n').trim();
                    break;
                }
            }
            const author = $('.Author-authorName, .byline').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'CNBC',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting CNBC content:', error);
            return null;
        }
    }
    /**
     * Extract content from GQ articles
     */
    extractGQContent($, url) {
        try {
            const title = $('h1[data-testid="ContentHeaderHed"], h1.content-header__hed').first().text().trim();
            const contentSelectors = [
                '[data-testid="BodyWrapper"]',
                '.article-content',
                '.content-body'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const elements = $(selector + ' p');
                if (elements.length > 0) {
                    elements.find('script, style, .ad').remove();
                    content = elements.map((_, el) => $(el).text()).get().join('\n\n').trim();
                    break;
                }
            }
            const author = $('.byline__name, .author').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'GQ',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting GQ content:', error);
            return null;
        }
    }
    /**
     * Extract content from Vogue articles
     */
    extractVogueContent($, url) {
        try {
            const title = $('h1[data-testid="ContentHeaderHed"], h1.content-header__hed').first().text().trim();
            const contentSelectors = [
                '[data-testid="BodyWrapper"]',
                '.article-content',
                '.content-body'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const elements = $(selector + ' p');
                if (elements.length > 0) {
                    elements.find('script, style, .ad').remove();
                    content = elements.map((_, el) => $(el).text()).get().join('\n\n').trim();
                    break;
                }
            }
            const author = $('.byline__name, .author').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'Vogue',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting Vogue content:', error);
            return null;
        }
    }
    /**
     * Extract content from Rolling Stone articles
     */
    extractRollingStoneContent($, url) {
        try {
            const title = $('h1.c-title, h1.entry-title').first().text().trim();
            const contentSelectors = [
                '.c-content',
                '.entry-content',
                '.article-content'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const elements = $(selector + ' p');
                if (elements.length > 0) {
                    elements.find('script, style, .ad').remove();
                    content = elements.map((_, el) => $(el).text()).get().join('\n\n').trim();
                    break;
                }
            }
            const author = $('.c-byline, .author').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'Rolling Stone',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting Rolling Stone content:', error);
            return null;
        }
    }
    /**
     * Generic content extraction for unknown sites
     */
    extractGenericContent($, url) {
        try {
            // Try common title selectors
            const title = $('h1, .title, .headline, [property="og:title"]').first().text().trim() ||
                $('title').text().trim();
            // Try common content selectors
            const contentSelectors = [
                'article',
                '.article-content',
                '.content',
                '.post-content',
                '.entry-content',
                '.story-body',
                'main p'
            ];
            let content = '';
            for (const selector of contentSelectors) {
                const elements = $(selector);
                if (elements.length > 0) {
                    elements.find('script, style, .ad, .advertisement, nav, header, footer').remove();
                    if (selector.includes('p')) {
                        content = elements.map((_, el) => $(el).text()).get().join('\n\n').trim();
                    }
                    else {
                        content = elements.text().trim();
                    }
                    if (content.length > 200) { // Only use if we got substantial content
                        break;
                    }
                }
            }
            const author = $('.author, .byline, .writer, [rel="author"]').first().text().trim();
            const images = this.extractImages($, url);
            return {
                title: title || 'Untitled',
                content: content || 'Content not available',
                author: author || 'Unknown',
                images,
            };
        }
        catch (error) {
            console.error('Error extracting generic content:', error);
            return null;
        }
    }
    /**
     * Check if URL is accessible for scraping
     */
    async isAccessible(url) {
        try {
            const response = await axios_1.default.head(url, {
                headers: { 'User-Agent': this.userAgent },
                timeout: 5000,
            });
            return response.status === 200;
        }
        catch {
            return false;
        }
    }
}
exports.ContentFetchingService = ContentFetchingService;
exports.default = new ContentFetchingService();
