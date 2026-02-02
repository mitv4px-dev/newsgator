"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("../config/env");
const Article_1 = __importDefault(require("../models/Article"));
const ContentFetchingService_1 = __importDefault(require("../services/ContentFetchingService"));
/**
 * Update existing articles to add images by re-fetching content
 */
async function addImagesToExistingArticles() {
    try {
        console.log('🖼️  Starting image extraction for existing articles...\n');
        // Connect to MongoDB
        await mongoose_1.default.connect(env_1.config.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        // Find articles without featured images
        const articlesWithoutImages = await Article_1.default.find({
            $or: [
                { featuredImage: { $exists: false } },
                { 'featuredImage.url': { $exists: false } },
            ]
        }).limit(100); // Process 100 at a time
        console.log(`📰 Found ${articlesWithoutImages.length} articles without images\n`);
        let updated = 0;
        let failed = 0;
        let skipped = 0;
        for (const article of articlesWithoutImages) {
            // Try to get URL from source
            const articleUrl = article.source.apiEndpoint || article.source.rssUrl;
            if (!articleUrl) {
                console.log(`⏭️  Skipping "${article.title}" - no URL available`);
                skipped++;
                continue;
            }
            try {
                console.log(`🔍 Fetching images for: ${article.title}`);
                const content = await ContentFetchingService_1.default.fetchArticleContent(articleUrl);
                if (content && content.images && content.images.length > 0) {
                    article.featuredImage = {
                        url: content.images[0],
                        alt: article.title,
                    };
                    await article.save();
                    console.log(`   ✅ Added image: ${content.images[0].substring(0, 60)}...`);
                    updated++;
                }
                else {
                    console.log(`   ⚠️  No images found`);
                    failed++;
                }
            }
            catch (error) {
                console.error(`   ❌ Failed to fetch images:`, error instanceof Error ? error.message : error);
                failed++;
            }
            // Small delay to avoid overwhelming servers
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        console.log('\n' + '='.repeat(60));
        console.log('📊 IMAGE EXTRACTION SUMMARY');
        console.log('='.repeat(60));
        console.log(`✅ Articles updated with images: ${updated}`);
        console.log(`❌ Failed to extract images: ${failed}`);
        console.log(`⏭️  Skipped (no URL): ${skipped}`);
        console.log(`📰 Total processed: ${articlesWithoutImages.length}`);
        console.log('='.repeat(60));
    }
    catch (error) {
        console.error('❌ Error during image extraction:', error);
        process.exit(1);
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log('\n✅ Disconnected from MongoDB');
        process.exit(0);
    }
}
// Run the script
addImagesToExistingArticles();
