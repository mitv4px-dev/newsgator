"use strict";
/**
 * Quick Populate Script
 * Fetches content from all sources and populates the database
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../config/database");
const UnifiedContentService_1 = __importDefault(require("../services/UnifiedContentService"));
const Article_1 = __importDefault(require("../models/Article"));
async function quickPopulate() {
    console.log('\n' + '='.repeat(80));
    console.log('QUICK POPULATE - Fetching Content from All Sources');
    console.log('='.repeat(80) + '\n');
    try {
        // Connect to database
        console.log('📦 Connecting to database...');
        await (0, database_1.connectDatabase)();
        console.log('✅ Database connected\n');
        // Check existing articles
        const existingCount = await Article_1.default.countDocuments();
        console.log(`📊 Existing articles in database: ${existingCount}\n`);
        // Get stats
        console.log('📊 Getting system stats...');
        const stats = await UnifiedContentService_1.default.getStats();
        console.log(`   Enabled Sources: ${stats.enabledSources.join(', ')}`);
        console.log(`   RSS Feeds: ${stats.rssFeeds}`);
        console.log(`   NewsAPI Quota: ${stats.newsApiQuota}/100`);
        console.log(`   Bypass Enabled: ${stats.bypassEnabled ? '⚠️  YES' : '✅ NO'}\n`);
        // Aggregate content
        console.log('🔄 Starting content aggregation...\n');
        const result = await UnifiedContentService_1.default.aggregateContent({
            categories: ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'],
            maxArticlesPerSource: 20,
            enableBypass: false,
        });
        console.log('\n' + '='.repeat(80));
        console.log('AGGREGATION COMPLETE');
        console.log('='.repeat(80));
        console.log(`\n✅ Total Articles Fetched: ${result.totalArticles}`);
        console.log(`   📡 RSS: ${result.bySource.rss}`);
        console.log(`   📰 NewsAPI: ${result.bySource.newsapi}`);
        console.log(`   🔗 Direct: ${result.bySource.direct}`);
        console.log(`   ⚠️  Bypass: ${result.bySource.bypass}`);
        console.log(`   ❌ Failed: ${result.failed}`);
        console.log(`   ⏱️  Duration: ${result.duration}ms\n`);
        // Check final count
        const finalCount = await Article_1.default.countDocuments();
        const newArticles = finalCount - existingCount;
        console.log(`📊 Total articles in database: ${finalCount}`);
        console.log(`📈 New articles added: ${newArticles}\n`);
        // Show sample articles
        console.log('📰 Sample Articles:');
        console.log('='.repeat(80));
        const samples = await Article_1.default.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('title category source.name featuredImage createdAt');
        samples.forEach((article, index) => {
            console.log(`\n${index + 1}. ${article.title}`);
            console.log(`   Category: ${article.category}`);
            console.log(`   Source: ${article.source.name}`);
            console.log(`   Image: ${article.featuredImage?.url ? '✅ Yes' : '❌ No'}`);
            console.log(`   Created: ${article.createdAt?.toLocaleString() || 'N/A'}`);
        });
        console.log('\n' + '='.repeat(80));
        console.log('✅ POPULATE COMPLETE');
        console.log('='.repeat(80));
        console.log('\nYou can now view articles at:');
        console.log('   Frontend: http://localhost:3000');
        console.log('   API: http://localhost:3001/api/articles\n');
    }
    catch (error) {
        console.error('\n❌ Error during population:', error);
        process.exit(1);
    }
    process.exit(0);
}
// Run
quickPopulate();
