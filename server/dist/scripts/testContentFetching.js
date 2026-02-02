"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ContentFetchingService_1 = __importDefault(require("../services/ContentFetchingService"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config({ path: '../.env' });
async function testContentFetching() {
    try {
        console.log('Testing content fetching...');
        // Test with a Nature article
        const natureUrl = 'https://www.nature.com/articles/d41586-025-03833-8';
        console.log(`\nFetching from: ${natureUrl}`);
        const content = await ContentFetchingService_1.default.fetchArticleContent(natureUrl);
        if (content) {
            console.log(`✅ Success!`);
            console.log(`Title: ${content.title}`);
            console.log(`Author: ${content.author}`);
            console.log(`Content length: ${content.content.length} chars`);
            console.log(`Content preview: "${content.content.substring(0, 300)}..."`);
        }
        else {
            console.log(`❌ Failed to fetch content`);
        }
    }
    catch (error) {
        console.error('Error:', error);
    }
}
testContentFetching();
