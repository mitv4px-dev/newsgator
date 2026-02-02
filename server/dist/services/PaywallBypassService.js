"use strict";
/**
 * PaywallBypassService
 *
 * IMPORTANT LEGAL NOTICE:
 * This service is provided for EDUCATIONAL and RESEARCH purposes only.
 *
 * LEGAL CONSIDERATIONS:
 * - Bypassing paywalls may violate Terms of Service agreements
 * - May infringe on copyright and intellectual property rights
 * - Could violate the Computer Fraud and Abuse Act (CFAA) in the US
 * - May breach the Digital Millennium Copyright Act (DMCA)
 * - Different jurisdictions have different laws
 *
 * ETHICAL CONSIDERATIONS:
 * - Journalism requires funding to survive
 * - Quality reporting depends on subscription revenue
 * - Bypassing paywalls harms independent journalism
 *
 * RECOMMENDED ALTERNATIVES:
 * - Use official RSS feeds (often provide full content)
 * - Partner with news organizations for API access
 * - Use services like Apple News+ or Google News
 * - Implement a "pay per article" micropayment system
 * - Encourage users to subscribe to quality journalism
 *
 * USE AT YOUR OWN RISK. The developers are not responsible for any
 * legal consequences arising from the use of this service.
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
exports.PaywallBypassService = void 0;
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
const logger_1 = require("../utils/logger");
class PaywallBypassService {
    constructor() {
        this.TIMEOUT = 10000;
    }
    /**
     * Attempt to bypass paywall using multiple methods
     */
    async bypassPaywall(url) {
        logger_1.logger.info(`Attempting to bypass paywall for: ${url}`);
        // Try methods in order of reliability
        const methods = [
            () => this.tryGoogleCache(url),
            () => this.tryArchiveService(url),
            () => this.tryBotUserAgent(url),
            () => this.tryReaderMode(url),
        ];
        for (const method of methods) {
            try {
                const result = await method();
                if (result.success) {
                    return result;
                }
            }
            catch (error) {
                logger_1.logger.warn(`Bypass method failed: ${error}`);
                continue;
            }
        }
        return {
            success: false,
            error: 'All bypass methods failed',
        };
    }
    /**
     * Method 1: Try Google Cache
     * Google often has cached versions that bypass paywalls
     */
    async tryGoogleCache(url) {
        try {
            const cacheUrl = `https://webcache.googleusercontent.com/search?q=cache:${encodeURIComponent(url)}`;
            const response = await axios_1.default.get(cacheUrl, {
                timeout: this.TIMEOUT,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
            });
            const $ = cheerio.load(response.data);
            // Remove scripts and styles
            $('script, style, iframe, .paywall, .subscription-wall').remove();
            const content = this.extractArticleContent($);
            if (content && content.length > 200) {
                return {
                    success: true,
                    content,
                    method: 'google-cache',
                    title: $('h1').first().text().trim(),
                };
            }
            return { success: false };
        }
        catch (error) {
            return { success: false };
        }
    }
    /**
     * Method 2: Try Archive.org Wayback Machine
     */
    async tryArchiveService(url) {
        try {
            // Get latest snapshot
            const availabilityUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`;
            const availabilityResponse = await axios_1.default.get(availabilityUrl, {
                timeout: this.TIMEOUT,
            });
            const snapshot = availabilityResponse.data?.archived_snapshots?.closest;
            if (!snapshot?.available) {
                return { success: false };
            }
            const archiveUrl = snapshot.url;
            const response = await axios_1.default.get(archiveUrl, {
                timeout: this.TIMEOUT,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
            });
            const $ = cheerio.load(response.data);
            $('script, style, iframe, .paywall, .subscription-wall').remove();
            const content = this.extractArticleContent($);
            if (content && content.length > 200) {
                return {
                    success: true,
                    content,
                    method: 'archive-org',
                    title: $('h1').first().text().trim(),
                };
            }
            return { success: false };
        }
        catch (error) {
            return { success: false };
        }
    }
    /**
     * Method 3: Try with Search Engine Bot User-Agent
     * Some sites allow bots to access full content for SEO
     */
    async tryBotUserAgent(url) {
        try {
            const botUserAgents = [
                'Googlebot/2.1 (+http://www.google.com/bot.html)',
                'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
                'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
            ];
            for (const userAgent of botUserAgents) {
                const response = await axios_1.default.get(url, {
                    timeout: this.TIMEOUT,
                    headers: {
                        'User-Agent': userAgent,
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                        'Accept-Language': 'en-US,en;q=0.5',
                        'Referer': 'https://www.google.com/',
                    },
                });
                const $ = cheerio.load(response.data);
                $('script, style, iframe, .paywall, .subscription-wall').remove();
                const content = this.extractArticleContent($);
                if (content && content.length > 200) {
                    return {
                        success: true,
                        content,
                        method: 'bot-user-agent',
                        title: $('h1').first().text().trim(),
                    };
                }
            }
            return { success: false };
        }
        catch (error) {
            return { success: false };
        }
    }
    /**
     * Method 4: Try Reader Mode Extraction
     * Extract content before JavaScript paywall loads
     */
    async tryReaderMode(url) {
        try {
            const response = await axios_1.default.get(url, {
                timeout: this.TIMEOUT,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
            });
            const $ = cheerio.load(response.data);
            // Remove common paywall elements
            $('script, style, iframe, ' +
                '.paywall, .subscription-wall, .piano-inline-content-wrapper, ' +
                '.tp-modal, .tp-backdrop, [id*="paywall"], [class*="paywall"], ' +
                '[id*="subscription"], [class*="subscription"]').remove();
            const content = this.extractArticleContent($);
            if (content && content.length > 200) {
                return {
                    success: true,
                    content,
                    method: 'reader-mode',
                    title: $('h1').first().text().trim(),
                };
            }
            return { success: false };
        }
        catch (error) {
            return { success: false };
        }
    }
    /**
     * Extract article content using common selectors
     */
    extractArticleContent($) {
        // Try common article selectors
        const selectors = [
            'article',
            '[role="article"]',
            '.article-content',
            '.article-body',
            '.post-content',
            '.entry-content',
            '.story-body',
            'main article',
            '#article-content',
        ];
        for (const selector of selectors) {
            const element = $(selector);
            if (element.length > 0) {
                const text = element.text().trim();
                if (text.length > 200) {
                    return text;
                }
            }
        }
        // Fallback: get all paragraphs
        const paragraphs = $('p')
            .map((_, el) => $(el).text().trim())
            .get()
            .filter(text => text.length > 50);
        return paragraphs.join('\n\n');
    }
    /**
     * Check if URL is likely behind a paywall
     */
    isLikelyPaywalled(url) {
        const paywallDomains = [
            'nytimes.com',
            'wsj.com',
            'washingtonpost.com',
            'ft.com',
            'economist.com',
            'bloomberg.com',
            'medium.com',
            'substack.com',
        ];
        return paywallDomains.some(domain => url.includes(domain));
    }
}
exports.PaywallBypassService = PaywallBypassService;
exports.default = new PaywallBypassService();
