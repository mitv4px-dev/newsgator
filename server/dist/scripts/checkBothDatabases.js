"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Article_1 = __importDefault(require("../models/Article"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config({ path: '../.env' });
/**
 * Check both databases to see where articles are stored
 */
async function checkBothDatabases() {
    try {
        console.log('Checking both databases...\n');
        // Check newsgator database (from .env)
        console.log('1. Checking newsgator database:');
        await mongoose_1.default.connect('mongodb://localhost:27017/newsgator');
        console.log('✅ Connected to newsgator database');
        const newsgatorCount = await Article_1.default.countDocuments();
        console.log(`📊 Articles in newsgator: ${newsgatorCount}`);
        if (newsgatorCount > 0) {
            const sample = await Article_1.default.findOne().select('title content source');
            console.log(`📄 Sample: "${sample?.title}" (${sample?.content.length} chars)`);
        }
        await mongoose_1.default.disconnect();
        console.log('Disconnected from newsgator\n');
        // Check news-platform database (default)
        console.log('2. Checking news-platform database:');
        await mongoose_1.default.connect('mongodb://localhost:27017/news-platform');
        console.log('✅ Connected to news-platform database');
        const newsPlatformCount = await Article_1.default.countDocuments();
        console.log(`📊 Articles in news-platform: ${newsPlatformCount}`);
        if (newsPlatformCount > 0) {
            const sample = await Article_1.default.findOne().select('title content source');
            console.log(`📄 Sample: "${sample?.title}" (${sample?.content.length} chars)`);
        }
        await mongoose_1.default.disconnect();
        console.log('Disconnected from news-platform');
    }
    catch (error) {
        console.error('❌ Error:', error);
    }
}
// Run the script
if (require.main === module) {
    checkBothDatabases()
        .then(() => process.exit(0))
        .catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
exports.default = checkBothDatabases;
