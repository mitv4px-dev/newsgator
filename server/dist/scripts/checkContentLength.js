"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
async function checkContentLength() {
    try {
        await (0, database_1.connectDatabase)();
        console.log('Connected to MongoDB');
        // Get a few articles to check their content length
        const articles = await Article_1.default.find({}).limit(10).select('title content');
        console.log('Article content lengths:');
        articles.forEach((article, index) => {
            console.log(`${index + 1}. "${article.title.substring(0, 50)}..." - ${article.content.length} chars`);
            console.log(`   Content preview: "${article.content.substring(0, 100)}..."`);
            console.log('');
        });
    }
    catch (error) {
        console.error('Error:', error);
    }
    finally {
        await mongoose_1.default.connection.close();
    }
}
checkContentLength();
