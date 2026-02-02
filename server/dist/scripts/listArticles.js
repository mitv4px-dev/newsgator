"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
async function listArticles() {
    try {
        await (0, database_1.connectDatabase)();
        console.log('Connected to MongoDB');
        const articles = await Article_1.default.find({}).limit(5).select('slug title content');
        console.log(`Found ${articles.length} articles:`);
        articles.forEach((article, index) => {
            console.log(`\n${index + 1}. Slug: ${article.slug}`);
            console.log(`   Title: ${article.title}`);
            console.log(`   Content length: ${article.content.length} chars`);
            console.log(`   Content preview: "${article.content.substring(0, 100)}..."`);
        });
    }
    catch (error) {
        console.error('Error:', error);
    }
    finally {
        await mongoose_1.default.connection.close();
        console.log('\nDatabase connection closed');
    }
}
listArticles();
