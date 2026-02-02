"use strict";
/**
 * Test Paywall Bypass Service
 *
 * FOR TESTING AND DEVELOPMENT ONLY
 *
 * Usage:
 *   ts-node server/src/scripts/testPaywallBypass.ts <url>
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const PaywallBypassService_1 = __importDefault(require("../services/PaywallBypassService"));
const paywallConfig_1 = require("../config/paywallConfig");
async function testBypass(url) {
    console.log('\n' + '='.repeat(80));
    console.log('PAYWALL BYPASS TEST');
    console.log('='.repeat(80));
    console.log('\n' + (0, paywallConfig_1.getWarningMessage)() + '\n');
    console.log('='.repeat(80) + '\n');
    if (!paywallConfig_1.paywallConfig.enabled) {
        console.log('❌ Paywall bypass is DISABLED in configuration');
        console.log('   Set ENABLE_PAYWALL_BYPASS=true in .env to enable\n');
        return;
    }
    console.log(`Testing URL: ${url}\n`);
    // Check if likely paywalled
    const isPaywalled = PaywallBypassService_1.default.isLikelyPaywalled(url);
    console.log(`Likely paywalled: ${isPaywalled ? 'YES' : 'NO'}\n`);
    console.log('Attempting bypass...\n');
    const startTime = Date.now();
    const result = await PaywallBypassService_1.default.bypassPaywall(url);
    const duration = Date.now() - startTime;
    console.log('='.repeat(80));
    console.log('RESULTS');
    console.log('='.repeat(80) + '\n');
    console.log(`Success: ${result.success ? '✅ YES' : '❌ NO'}`);
    console.log(`Duration: ${duration}ms`);
    if (result.success) {
        console.log(`Method: ${result.method}`);
        console.log(`Title: ${result.title || 'N/A'}`);
        console.log(`Author: ${result.author || 'N/A'}`);
        console.log(`Content length: ${result.content?.length || 0} characters`);
        if (result.content) {
            console.log('\nContent preview (first 500 chars):');
            console.log('-'.repeat(80));
            console.log(result.content.substring(0, 500) + '...');
            console.log('-'.repeat(80));
        }
    }
    else {
        console.log(`Error: ${result.error || 'Unknown error'}`);
    }
    console.log('\n' + '='.repeat(80) + '\n');
}
// Get URL from command line
const url = process.argv[2];
if (!url) {
    console.error('Usage: ts-node testPaywallBypass.ts <url>');
    console.error('\nExample:');
    console.error('  ts-node testPaywallBypass.ts https://www.nytimes.com/2024/01/01/article.html');
    process.exit(1);
}
// Validate URL
try {
    new URL(url);
}
catch {
    console.error('Error: Invalid URL format');
    process.exit(1);
}
// Run test
testBypass(url)
    .then(() => {
    console.log('Test complete\n');
    process.exit(0);
})
    .catch((error) => {
    console.error('Test failed:', error);
    process.exit(1);
});
