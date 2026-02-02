"use strict";
/**
 * EnhancedContentFetchingService
 *
 * Extended content fetching with optional paywall bypass capabilities
 *
 * LEGAL WARNING: See PaywallBypassService for important legal notices
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedContentFetchingService = void 0;
const ContentFetchingService_1 = require("./ContentFetchingService");
const PaywallBypassService_1 = __importDefault(require("./PaywallBypassService"));
const logger_1 = require("../utils/logger");
class EnhancedContentFetchingService extends ContentFetchingService_1.ContentFetchingService {
    /**
     * Fetch article content with optional paywall bypass
     */
    async fetchWithBypass(url, options = {}) {
        const { bypassPaywall = false, preferredMethod = 'auto' } = options;
        // Try standard fetch first
        if (preferredMethod === 'standard' || preferredMethod === 'auto') {
            try {
                const standardResult = await this.fetchArticleContent(url);
                if (standardResult && this.isContentComplete(standardResult.content)) {
                    logger_1.logger.info(`Standard fetch successful for: ${url}`);
                    return {
                        ...standardResult,
                        bypassUsed: false,
                    };
                }
                logger_1.logger.info(`Standard fetch incomplete for: ${url}`);
            }
            catch (error) {
                logger_1.logger.warn(`Standard fetch failed for: ${url}`, error);
            }
        }
        // Try bypass if enabled and standard failed
        if (bypassPaywall || preferredMethod === 'bypass') {
            logger_1.logger.info(`Attempting paywall bypass for: ${url}`);
            const bypassResult = await PaywallBypassService_1.default.bypassPaywall(url);
            if (bypassResult.success && bypassResult.content) {
                logger_1.logger.info(`Paywall bypass successful using: ${bypassResult.method}`);
                return {
                    title: bypassResult.title || '',
                    content: bypassResult.content,
                    author: bypassResult.author,
                    publishedDate: bypassResult.publishedDate
                        ? new Date(bypassResult.publishedDate)
                        : undefined,
                    bypassUsed: true,
                    bypassMethod: bypassResult.method,
                };
            }
            logger_1.logger.warn(`Paywall bypass failed for: ${url}`);
        }
        return null;
    }
    /**
     * Check if content appears complete (not truncated by paywall)
     */
    isContentComplete(content) {
        // Heuristics to detect incomplete content
        const minLength = 500; // Minimum reasonable article length
        const paywallIndicators = [
            'subscribe to continue',
            'subscription required',
            'become a member',
            'sign up to read',
            'this article is for subscribers',
            'premium content',
            'paywall',
        ];
        if (content.length < minLength) {
            return false;
        }
        const lowerContent = content.toLowerCase();
        return !paywallIndicators.some(indicator => lowerContent.includes(indicator));
    }
    /**
     * Batch fetch with bypass support
     */
    async fetchMultiple(urls, options = {}) {
        const results = new Map();
        // Process in parallel with concurrency limit
        const concurrency = 5;
        for (let i = 0; i < urls.length; i += concurrency) {
            const batch = urls.slice(i, i + concurrency);
            const batchResults = await Promise.all(batch.map(url => this.fetchWithBypass(url, options)));
            batch.forEach((url, index) => {
                results.set(url, batchResults[index]);
            });
        }
        return results;
    }
}
exports.EnhancedContentFetchingService = EnhancedContentFetchingService;
exports.default = new EnhancedContentFetchingService();
