/**
 * Paywall Bypass Configuration
 * 
 * IMPORTANT: Keep ENABLED set to FALSE in production
 */

export interface PaywallConfig {
  enabled: boolean;
  requireAuth: boolean;
  rateLimit: {
    maxAttempts: number;
    windowMs: number;
  };
  logging: {
    logAttempts: boolean;
    logSuccess: boolean;
    logFailures: boolean;
  };
  allowedDomains: string[];
  blockedDomains: string[];
  methods: {
    googleCache: boolean;
    archiveOrg: boolean;
    botUserAgent: boolean;
    readerMode: boolean;
  };
}

export const paywallConfig: PaywallConfig = {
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
export function isBypassAllowed(url: string): boolean {
  if (!paywallConfig.enabled) {
    return false;
  }
  
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname;
    
    // Check if domain is blocked
    if (paywallConfig.blockedDomains.some(blocked => domain.includes(blocked))) {
      return false;
    }
    
    // If allowlist is empty, allow all (except blocked)
    if (paywallConfig.allowedDomains.length === 0) {
      return true;
    }
    
    // Check if domain is in allowlist
    return paywallConfig.allowedDomains.some(allowed => domain.includes(allowed));
  } catch {
    return false;
  }
}

/**
 * Get user-friendly warning message
 */
export function getWarningMessage(): string {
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

export default paywallConfig;
