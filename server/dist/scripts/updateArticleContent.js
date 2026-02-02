"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Article_1 = __importDefault(require("../models/Article"));
const ContentFetchingService_1 = __importDefault(require("../services/ContentFetchingService"));
const database_1 = require("../config/database");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config({ path: '../.env' });
/**
 * Update existing articles with full content
 */
async function updateArticleContent() {
    try {
        console.log('Connecting to MongoDB...');
        await (0, database_1.connectDatabase)();
        console.log('✅ Connected to MongoDB');
        // Find articles with short content (likely just RSS excerpts)
        const articles = await Article_1.default.find({
            $expr: { $lt: [{ $strLenCP: '$content' }, 1000] } // Content less than 1000 characters
        }).limit(10); // Process 10 articles at a time
        console.log(`Found ${articles.length} articles with short content`);
        if (articles.length === 0) {
            console.log('No articles found with short content');
            return;
        }
        let updated = 0;
        let failed = 0;
        for (const article of articles) {
            try {
                console.log(`\n🔄 Processing: ${article.title}`);
                console.log(`   Current content length: ${article.content.length} chars`);
                console.log(`   Source: ${article.source.domain}`);
                // Use the RSS URL or try to construct the article URL
                let articleUrl = '';
                // For some sources, we can construct the URL from domain and slug
                if (article.source.domain === 'www.nature.com') {
                    // Nature articles follow a pattern
                    articleUrl = `https://www.nature.com/articles/${article.slug}`;
                }
                else if (article.source.domain === 'techcrunch.com') {
                    // TechCrunch articles
                    articleUrl = `https://techcrunch.com/${article.slug}/`;
                }
                else if (article.source.domain === 'www.wired.com') {
                    // Wired articles
                    articleUrl = `https://www.wired.com/story/${article.slug}/`;
                }
                else if (article.source.domain === 'www.space.com') {
                    // Space.com articles
                    articleUrl = `https://www.space.com/${article.slug}`;
                }
                else if (article.source.domain === 'www.newscientist.com') {
                    // New Scientist articles
                    articleUrl = `https://www.newscientist.com/article/${article.slug}/`;
                }
                else {
                    console.log(`⏭️ Cannot construct URL for domain: ${article.source.domain}`);
                    continue;
                }
                console.log(`   Fetching from: ${articleUrl}`);
                const fetchedContent = await ContentFetchingService_1.default.fetchArticleContent(articleUrl);
                if (fetchedContent && fetchedContent.content && fetchedContent.content.length > article.content.length) {
                    // Update the article with full content
                    const oldLength = article.content.length;
                    article.content = fetchedContent.content;
                    article.summary = generateSummary(fetchedContent.content);
                    article.excerpt = generateExcerpt(fetchedContent.content);
                    if (fetchedContent.author && fetchedContent.author !== 'Unknown') {
                        article.author = fetchedContent.author;
                    }
                    await article.save();
                    updated++;
                    console.log(`✅ Updated: ${article.title}`);
                    console.log(`   Content: ${oldLength} → ${fetchedContent.content.length} chars`);
                }
                else {
                    failed++;
                    console.log(`❌ Failed to get better content for: ${article.title}`);
                    if (fetchedContent) {
                        console.log(`   Fetched length: ${fetchedContent.content?.length || 0} chars`);
                    }
                }
                // Add delay to be respectful to servers
                await new Promise(resolve => setTimeout(resolve, 3000));
            }
            catch (error) {
                failed++;
                console.error(`❌ Error updating ${article.title}:`, error);
            }
        }
        console.log(`\n📊 Update complete:`);
        console.log(`   ✅ Updated: ${updated}`);
        console.log(`   ❌ Failed: ${failed}`);
    }
    catch (error) {
        console.error('Error updating article content:', error);
    }
    finally {
        if (mongoose_1.default.connection.readyState === 1) {
            await mongoose_1.default.connection.close();
            console.log('Database connection closed');
        }
    }
}
/**
 * Generate summary from content
 */
function generateSummary(content) {
    const cleaned = content.replace(/<[^>]*>/g, '').trim();
    return cleaned.substring(0, 300).trim() + (cleaned.length > 300 ? '...' : '');
}
/**
 * Generate excerpt from content
 */
function generateExcerpt(content) {
    const cleaned = content.replace(/<[^>]*>/g, '').trim();
    return cleaned.substring(0, 150).trim() + (cleaned.length > 150 ? '...' : '');
}
// Run the script
if (require.main === module) {
    updateArticleContent()
        .then(() => process.exit(0))
        .catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
exports.default = updateArticleContent;
