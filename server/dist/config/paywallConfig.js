"use strict";
/**
 * Paywall Bypass Configuration
 *
 * IMPORTANT: Keep ENABLED set to FALSE in production
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.paywallConfig = void 0;
exports.isBypassAllowed = isBypassAllowed;
exports.getWarningMessage = getWarningMessage;
exports.paywallConfig = {
    // KEEP THIS FALSE IN PRODUCTION
    enabled: process.env.ENABLE_PAYWALL_BYPASS === 'true' || false,
    // Require authentication to use bypass
    requireAuth: true,
    // Rate limiting
    rateLimit: {
        maxAttempts: parseInt(process.env.BYPASS_RATE_LIMIT || '10'),
        windowMs: 60 * 60 * 1000, // 1 hour
    },
    // Logging configuration
    logging: {
        logAttempts: true,
        logSuccess: true,
        logFailures: true,
    },
    // Whitelist specific domains (empty = all allowed)
    allowedDomains: [],
    // Blacklist specific domains
    blockedDomains: [
    // Add domains you want to explicitly block
    ],
    // Enable/disable specific bypass methods
    methods: {
        googleCache: true,
        archiveOrg: true,
        botUserAgent: false, // More risky
        readerMode: true,
    },
};
/**
 * Check if bypass is allowed for a given domain
 */
function isBypassAllowed(url) {
    if (!exports.paywallConfig.enabled) {
        return false;
    }
    try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname;
        // Check if domain is blocked
        if (exports.paywallConfig.blockedDomains.some(blocked => domain.includes(blocked))) {
            return false;
        }
        // If allowlist is empty, allow all (except blocked)
        if (exports.paywallConfig.allowedDomains.length === 0) {
            return true;
        }
        // Check if domain is in allowlist
        return exports.paywallConfig.allowedDomains.some(allowed => domain.includes(allowed));
    }
    catch {
        return false;
    }
}
/**
 * Get user-friendly warning message
 */
function getWarningMessage() {
    return `
⚠️  LEGAL WARNING ⚠️

Bypassing paywalls may be illegal and could result in:
- Copyright infringement lawsuits
- Terms of Service violations
- Criminal charges under CFAA or similar laws

This feature is for EDUCATIONAL purposes only.
Use at your own risk.

We strongly recommend:
- Using official RSS feeds
- Partnering with news organizations
- Supporting quality journalism through subscriptions

By proceeding, you acknowledge these risks and agree to use this feature responsibly.
  `.trim();
}
exports.default = exports.paywallConfig;
