"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("../config/env");
const RSSIngestionService_1 = __importDefault(require("../services/RSSIngestionService"));
const newsSources_1 = require("../config/newsSources");
/**
 * Refresh articles by re-ingesting from RSS feeds with image extraction
 * This will fetch new articles with images from all configured sources
 */
async function refreshArticlesWithImages() {
    try {
        console.log('🚀 Starting article refresh with image extraction...\n');
        // Connect to MongoDB
        await mongoose_1.default.connect(env_1.config.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        // Get enabled sources
        const enabledSources = newsSources_1.FREE_RSS_SOURCES.filter(source => source.enabled);
        console.log(`📰 Found ${enabledSources.length} enabled RSS sources\n`);
        // Prepare feed configs
        const feedConfigs = enabledSources.map(source => ({
            url: source.url,
            sourceId: source.id,
            sourceName: source.name,
            category: source.category,
        }));
        // Ingest from all feeds
        let totalSuccess = 0;
        let totalFailed = 0;
        for (const config of feedConfigs) {
            console.log(`\n📡 Fetching from ${config.sourceName} (${config.category})...`);
            try {
                const result = await RSSIngestionService_1.default.ingestFeed(config);
                totalSuccess += result.success;
                totalFailed += result.failed;
                console.log(`   ✅ ${result.success} articles, ❌ ${result.failed} failed`);
            }
            catch (error) {
                console.error(`   ❌ Failed to ingest from ${config.sourceName}:`, error);
                totalFailed++;
            }
            // Small delay between sources to avoid overwhelming servers
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        console.log('\n' + '='.repeat(60));
        console.log('📊 INGESTION SUMMARY');
        console.log('='.repeat(60));
        console.log(`✅ Total articles ingested: ${totalSuccess}`);
        console.log(`❌ Total failures: ${totalFailed}`);
        console.log(`📰 Sources processed: ${feedConfigs.length}`);
        console.log('='.repeat(60));
    }
    catch (error) {
        console.error('❌ Error during article refresh:', error);
        process.exit(1);
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log('\n✅ Disconnected from MongoDB');
        process.exit(0);
    }
}
// Run the script
refreshArticlesWithImages();
