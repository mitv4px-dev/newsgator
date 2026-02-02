"use strict";
/**
 * Paywall Bypass API Routes
 *
 * IMPORTANT: These endpoints are for TESTING and DEVELOPMENT only.
 * See PaywallBypassService for legal warnings and considerations.
 *
 * In production, consider:
 * - Requiring authentication
 * - Rate limiting
 * - Logging all bypass attempts
 * - Implementing user consent/acknowledgment
 * - Consulting with legal counsel
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const EnhancedContentFetchingService_1 = __importDefault(require("../services/EnhancedContentFetchingService"));
const PaywallBypassService_1 = __importDefault(require("../services/PaywallBypassService"));
const logger_1 = require("../utils/logger");
const router = express_1.default.Router();
/**
 * POST /api/paywall/bypass
 * Attempt to bypass paywall for a given URL
 */
router.post('/bypass', async (req, res) => {
    try {
        const { url, method } = req.body;
        if (!url) {
            return res.status(400).json({
                success: false,
                error: 'URL is required',
            });
        }
        // Validate URL
        try {
            new URL(url);
        }
        catch {
            return res.status(400).json({
                success: false,
                error: 'Invalid URL format',
            });
        }
        logger_1.logger.info(`Paywall bypass requested for: ${url}`);
        const result = await EnhancedContentFetchingService_1.default.fetchWithBypass(url, {
            bypassPaywall: true,
            preferredMethod: method || 'auto',
        });
        if (result) {
            return res.json({
                success: true,
                data: {
                    title: result.title,
                    content: result.content,
                    author: result.author,
                    publishedDate: result.publishedDate,
                    bypassUsed: result.bypassUsed,
                    bypassMethod: result.bypassMethod,
                    contentLength: result.content?.length || 0,
                },
            });
        }
        return res.status(404).json({
            success: false,
            error: 'Failed to fetch content',
        });
    }
    catch (error) {
        logger_1.logger.error('Paywall bypass error:', error);
        return res.status(500).json({
            success: false,
            error: 'Internal server error',
        });
    }
});
/**
 * POST /api/paywall/check
 * Check if a URL is likely behind a paywall
 */
router.post('/check', async (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({
                success: false,
                error: 'URL is required',
            });
        }
        const isPaywalled = PaywallBypassService_1.default.isLikelyPaywalled(url);
        return res.json({
            success: true,
            data: {
                url,
                isLikelyPaywalled: isPaywalled,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Paywall check error:', error);
        return res.status(500).json({
            success: false,
            error: 'Internal server error',
        });
    }
});
/**
 * GET /api/paywall/legal-notice
 * Display legal notice and warnings
 */
router.get('/legal-notice', (req, res) => {
    res.json({
        notice: {
            title: 'Paywall Bypass Legal Notice',
            warnings: [
                'This feature is provided for EDUCATIONAL and RESEARCH purposes only.',
                'Bypassing paywalls may violate Terms of Service agreements.',
                'May infringe on copyright and intellectual property rights.',
                'Could violate laws such as CFAA (US) or similar legislation in other jurisdictions.',
                'Use at your own risk. Developers are not responsible for legal consequences.',
            ],
            recommendations: [
                'Use official RSS feeds when available.',
                'Partner with news organizations for legitimate API access.',
                'Encourage users to subscribe to quality journalism.',
                'Consider implementing micropayment systems.',
                'Respect content creators and their business models.',
            ],
            ethicalConsiderations: [
                'Journalism requires funding to survive.',
                'Quality reporting depends on subscription revenue.',
                'Bypassing paywalls harms independent journalism.',
                'Consider the societal value of supporting news organizations.',
            ],
        },
    });
});
exports.default = router;
