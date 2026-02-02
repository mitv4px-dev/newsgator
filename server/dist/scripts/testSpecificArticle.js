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
 * Test content fetching with a specific article
 */
async function testSpecificArticle() {
    try {
        console.log('Connecting to MongoDB...');
        await (0, database_1.connectDatabase)();
        console.log('✅ Connected to MongoDB');
        // Find an article from a source that should have good content
        const article = await Article_1.default.findOne({
            'source.domain': 'www.nature.com',
            $expr: { $lt: [{ $strLenCP: '$content' }, 500] }
        }).select('title slug content source');
        if (!article) {
            console.log('No suitable article found');
            return;
        }
        console.log(`\n📄 Testing article: "${article.title}"`);
        console.log(`Source: ${article.source.name} (${article.source.domain})`);
        console.log(`Current content length: ${article.content.length} chars`);
        console.log(`Slug: ${article.slug}`);
        // Try different URL patterns for Nature
        const urlPatterns = [
            `https://www.nature.com/articles/${article.slug}`,
            `https://www.nature.com/articles/${article.slug}.html`,
            `https://www.nature.com/news/${article.slug}`,
        ];
        for (const url of urlPatterns) {
            console.log(`\n🔍 Testing URL: ${url}`);
            try {
                const fetchedContent = await ContentFetchingService_1.default.fetchArticleContent(url);
                if (fetchedContent && fetchedContent.content) {
                    console.log(`✅ Success! Content length: ${fetchedContent.content.length} chars`);
                    console.log(`Title: ${fetchedContent.title}`);
                    console.log(`Author: ${fetchedContent.author}`);
                    console.log(`Preview: "${fetchedContent.content.substring(0, 200)}..."`);
                    break;
                }
                else {
                    console.log(`❌ No content returned`);
                }
            }
            catch (error) {
                console.log(`❌ Error: ${error instanceof Error ? error.message : String(error)}`);
            }
        }
    }
    catch (error) {
        console.error('Error:', error);
    }
    finally {
        if (mongoose_1.default.connection.readyState === 1) {
            await mongoose_1.default.connection.close();
            console.log('\nDatabase connection closed');
        }
    }
}
// Run the script
if (require.main === module) {
    testSpecificArticle()
        .then(() => process.exit(0))
        .catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
exports.default = testSpecificArticle;
