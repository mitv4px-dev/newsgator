"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Article_1 = __importDefault(require("../models/Article"));
const ContentFetchingService_1 = __importDefault(require("../services/ContentFetchingService"));
const database_1 = require("../config/database");
async function updateSingleArticle() {
    try {
        await (0, database_1.connectDatabase)();
        console.log('Connected to MongoDB');
        // Get the specific article we've been testing
        const article = await Article_1.default.findOne({
            slug: 'economic-inequality-does-not-equate-to-poor-well-being-or-mental-health'
        });
        if (!article) {
            console.log('Article not found');
            return;
        }
        console.log(`Current article content length: ${article.content.length} chars`);
        console.log(`Current content: "${article.content.substring(0, 200)}..."`);
        // Try to fetch full content from Nature
        const natureUrl = `https://www.nature.com/articles/d41586-025-03833-8`;
        console.log(`\nFetching full content from: ${natureUrl}`);
        const fetchedContent = await ContentFetchingService_1.default.fetchArticleContent(natureUrl);
        if (fetchedContent && fetchedContent.content) {
            console.log(`\nFetched content length: ${fetchedContent.content.length} chars`);
            console.log(`Fetched content preview: "${fetchedContent.content.substring(0, 200)}..."`);
            if (fetchedContent.content.length > article.content.length) {
                // Update the article
                article.content = fetchedContent.content;
                article.summary = generateSummary(fetchedContent.content);
                article.excerpt = generateExcerpt(fetchedContent.content);
                if (fetchedContent.author && fetchedContent.author !== 'Unknown') {
                    article.author = fetchedContent.author;
                }
                await article.save();
                console.log(`\n✅ Article updated successfully!`);
                console.log(`New content length: ${article.content.length} chars`);
            }
            else {
                console.log(`\n⚠️ Fetched content is not longer than existing content`);
            }
        }
        else {
            console.log(`\n❌ Failed to fetch content`);
        }
    }
    catch (error) {
        console.error('Error:', error);
    }
    finally {
        await mongoose_1.default.connection.close();
        console.log('\nDatabase connection closed');
    }
}
function generateSummary(content) {
    const cleaned = content.replace(/<[^>]*>/g, '').trim();
    return cleaned.substring(0, 300).trim() + (cleaned.length > 300 ? '...' : '');
}
function generateExcerpt(content) {
    const cleaned = content.replace(/<[^>]*>/g, '').trim();
    return cleaned.substring(0, 150).trim() + (cleaned.length > 150 ? '...' : '');
}
updateSingleArticle();
