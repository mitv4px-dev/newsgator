"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config({ path: '../.env' });
/**
 * Test database connection and check articles
 */
async function testConnection() {
    try {
        console.log('Testing database connection...');
        console.log('MongoDB URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/newsgator');
        await (0, database_1.connectDatabase)();
        console.log('✅ Connected to MongoDB');
        // Check connection state
        console.log('Connection state:', mongoose_1.default.connection.readyState);
        console.log('Database name:', mongoose_1.default.connection.db?.databaseName);
        // Count articles
        const articleCount = await Article_1.default.countDocuments();
        console.log(`📊 Total articles: ${articleCount}`);
        if (articleCount > 0) {
            // Get a sample article
            const sampleArticle = await Article_1.default.findOne().select('title content source publishedAt');
            console.log('\n📄 Sample article:');
            console.log(`Title: ${sampleArticle?.title}`);
            console.log(`Source: ${sampleArticle?.source.name}`);
            console.log(`Content length: ${sampleArticle?.content.length} chars`);
            console.log(`Published: ${sampleArticle?.publishedAt}`);
        }
        // List collections
        const collections = await mongoose_1.default.connection.db?.listCollections().toArray();
        console.log('\n📁 Collections:', collections?.map(c => c.name));
    }
    catch (error) {
        console.error('❌ Error:', error);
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
    testConnection()
        .then(() => process.exit(0))
        .catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
exports.default = testConnection;
