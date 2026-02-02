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
 * Check current article content lengths and identify articles that need full content
 */
async function checkArticleContent() {
    try {
        console.log('Connecting to MongoDB...');
        await (0, database_1.connectDatabase)();
        console.log('✅ Connected to MongoDB');
        // Get statistics on article content lengths
        const totalArticles = await Article_1.default.countDocuments();
        console.log(`\n📊 Total articles in database: ${totalArticles}`);
        // Find articles with short content (likely RSS excerpts)
        const shortArticles = await Article_1.default.find({
            $expr: { $lt: [{ $strLenCP: '$content' }, 1000] }
        }).select('title content source.domain source.name publishedAt').limit(20);
        console.log(`\n📝 Articles with short content (< 1000 chars): ${shortArticles.length}`);
        if (shortArticles.length > 0) {
            console.log('\nSample articles that need full content:');
            shortArticles.forEach((article, index) => {
                console.log(`${index + 1}. "${article.title}"`);
                console.log(`   Source: ${article.source.name} (${article.source.domain})`);
                console.log(`   Content length: ${article.content.length} chars`);
                console.log(`   Published: ${article.publishedAt.toDateString()}`);
                console.log(`   Preview: "${article.content.substring(0, 150)}..."`);
                console.log('');
            });
        }
        // Get content length distribution
        const pipeline = [
            {
                $project: {
                    title: 1,
                    contentLength: { $strLenCP: '$content' },
                    'source.domain': 1
                }
            },
            {
                $bucket: {
                    groupBy: '$contentLength',
                    boundaries: [0, 500, 1000, 2000, 5000, 10000, 50000, 100000],
                    default: '100000+',
                    output: {
                        count: { $sum: 1 },
                        avgLength: { $avg: '$contentLength' },
                        domains: { $addToSet: '$source.domain' }
                    }
                }
            }
        ];
        const distribution = await Article_1.default.aggregate(pipeline);
        console.log('\n📈 Content length distribution:');
        distribution.forEach(bucket => {
            const range = typeof bucket._id === 'number' ?
                `${bucket._id}-${bucket._id === 100000 ? '∞' : bucket._id}` :
                bucket._id;
            console.log(`   ${range} chars: ${bucket.count} articles (avg: ${Math.round(bucket.avgLength)} chars)`);
            console.log(`     Domains: ${bucket.domains.slice(0, 3).join(', ')}${bucket.domains.length > 3 ? '...' : ''}`);
        });
        // Check by source domain
        const byDomain = await Article_1.default.aggregate([
            {
                $group: {
                    _id: '$source.domain',
                    count: { $sum: 1 },
                    avgContentLength: { $avg: { $strLenCP: '$content' } },
                    shortContentCount: {
                        $sum: {
                            $cond: [{ $lt: [{ $strLenCP: '$content' }, 1000] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);
        console.log('\n🌐 Top domains by article count:');
        byDomain.forEach(domain => {
            const shortPercentage = Math.round((domain.shortContentCount / domain.count) * 100);
            console.log(`   ${domain._id}: ${domain.count} articles`);
            console.log(`     Avg content: ${Math.round(domain.avgContentLength)} chars`);
            console.log(`     Short content: ${domain.shortContentCount} (${shortPercentage}%)`);
        });
    }
    catch (error) {
        console.error('Error checking article content:', error);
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
    checkArticleContent()
        .then(() => process.exit(0))
        .catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
exports.default = checkArticleContent;
