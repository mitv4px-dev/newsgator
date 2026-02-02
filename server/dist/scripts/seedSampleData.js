"use strict";
/**
 * Sample Data Seeding Script
 *
 * Creates sample articles for testing and development when RSS feeds aren't available
 * Run with: npm run seed
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../config/database");
const Article_1 = __importDefault(require("../models/Article"));
const Source_1 = __importDefault(require("../models/Source"));
const Category_1 = __importDefault(require("../models/Category"));
const newsSources_1 = require("../config/newsSources");
const logger_1 = __importDefault(require("../utils/logger"));
const SAMPLE_ARTICLES_PER_SOURCE = 5;
const sampleTitles = {
    Technology: [
        'New AI Model Achieves Breakthrough in Natural Language Processing',
        'Quantum Computing Reaches New Milestone in Error Correction',
        'Major Tech Company Announces Revolutionary Chip Architecture',
        'Cybersecurity Experts Warn of Emerging Threat Vector',
        'Open Source Project Gains Massive Community Support',
    ],
    Business: [
        'Global Markets React to Central Bank Policy Changes',
        'Startup Raises Record Funding Round in Competitive Sector',
        'Industry Leaders Announce Strategic Partnership',
        'Economic Indicators Show Unexpected Growth Trends',
        'Corporate Earnings Exceed Analyst Expectations',
    ],
    Sports: [
        'Championship Team Secures Victory in Dramatic Final',
        'Rising Star Athlete Breaks Long-Standing Record',
        'Major League Announces Expansion Plans',
        'International Tournament Draws Record Viewership',
        'Team Management Makes Surprising Coaching Decision',
    ],
    World: [
        'International Summit Addresses Global Climate Concerns',
        'Diplomatic Relations Strengthen Between Major Nations',
        'Humanitarian Efforts Expand in Crisis Region',
        'Election Results Shape Political Landscape',
        'Cultural Exchange Program Launches New Initiative',
    ],
    Showbiz: [
        'Award-Winning Film Breaks Box Office Records',
        'Popular Series Renewed for Multiple Seasons',
        'Music Festival Announces Star-Studded Lineup',
        'Celebrity Launches Charitable Foundation',
        'Streaming Platform Unveils Original Content Strategy',
    ],
    Lifestyle: [
        'Health Experts Share Tips for Wellness in Modern Life',
        'Sustainable Living Trends Gain Mainstream Adoption',
        'Culinary Innovation Transforms Traditional Cuisine',
        'Fashion Week Showcases Emerging Designer Talent',
        'Travel Destination Named Top Choice for Adventure Seekers',
    ],
};
const sampleContent = {
    Technology: 'In a significant development for the technology sector, researchers and industry leaders have made substantial progress in advancing capabilities and addressing key challenges. The breakthrough demonstrates the potential for transformative impact across multiple applications and industries.',
    Business: 'Market analysts and business leaders are closely monitoring recent developments that signal important shifts in the economic landscape. The strategic moves reflect broader trends in corporate strategy and market dynamics, with implications for stakeholders across the sector.',
    Sports: 'In an exciting development for sports fans worldwide, recent events have captured attention and generated significant discussion among enthusiasts and analysts. The performance showcases exceptional skill and determination, setting new standards for excellence in athletic competition.',
    World: 'International observers note important developments in global affairs as nations work together to address shared challenges and opportunities. The collaborative efforts reflect growing recognition of interconnected interests and the importance of multilateral cooperation.',
    Showbiz: 'Entertainment industry insiders report significant developments that are reshaping the landscape of popular culture and media consumption. The creative achievements demonstrate the evolving nature of storytelling and audience engagement in the digital age.',
    Lifestyle: 'Lifestyle experts and enthusiasts are embracing new approaches to personal wellbeing and daily living. The innovative practices reflect changing priorities and values, offering fresh perspectives on achieving balance and fulfillment in contemporary life.',
};
async function seedSampleData() {
    try {
        logger_1.default.info('Starting sample data seeding...');
        await (0, database_1.connectDatabase)();
        logger_1.default.info('Connected to database');
        // Initialize categories
        const categories = ['Technology', 'Business', 'Sports', 'World', 'Showbiz', 'Lifestyle'];
        for (const categoryName of categories) {
            const existing = await Category_1.default.findOne({ name: categoryName });
            if (!existing) {
                await Category_1.default.create({
                    name: categoryName,
                    slug: categoryName.toLowerCase(),
                    description: `${categoryName} news and updates`,
                });
                logger_1.default.info(`✓ Created category: ${categoryName}`);
            }
        }
        // Initialize sources
        for (const sourceConfig of newsSources_1.FREE_RSS_SOURCES) {
            const existing = await Source_1.default.findOne({ sourceId: sourceConfig.id });
            if (!existing) {
                await Source_1.default.create({
                    sourceId: sourceConfig.id,
                    name: sourceConfig.name,
                    type: sourceConfig.type,
                    url: sourceConfig.url,
                    category: sourceConfig.category,
                    region: sourceConfig.region,
                    language: sourceConfig.language,
                    trustScore: getTrustScoreForTier(sourceConfig.trustTier),
                    enabled: sourceConfig.enabled,
                    lastFetchedAt: new Date(),
                    articleCount: 0,
                });
            }
        }
        logger_1.default.info(`✓ Initialized ${newsSources_1.FREE_RSS_SOURCES.length} sources`);
        // Create sample articles
        let totalArticles = 0;
        const enabledSources = newsSources_1.FREE_RSS_SOURCES.filter(s => s.enabled);
        for (const sourceConfig of enabledSources) {
            const titles = sampleTitles[sourceConfig.category] || sampleTitles.Technology;
            const content = sampleContent[sourceConfig.category] || sampleContent.Technology;
            for (let i = 0; i < SAMPLE_ARTICLES_PER_SOURCE; i++) {
                const title = `${titles[i % titles.length]} - ${sourceConfig.name}`;
                const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                // Check if article already exists
                const existing = await Article_1.default.findOne({ slug });
                if (existing)
                    continue;
                const publishedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Random time in last 7 days
                await Article_1.default.create({
                    title,
                    slug,
                    content: content + ' ' + generateAdditionalContent(sourceConfig.category),
                    summary: content.substring(0, 200) + '...',
                    excerpt: content.substring(0, 150) + '...',
                    author: `${sourceConfig.name} Editorial Team`,
                    source: {
                        id: sourceConfig.id,
                        name: sourceConfig.name,
                        domain: extractDomain(sourceConfig.url),
                        reputation: getTrustScoreForTier(sourceConfig.trustTier),
                        credibilityScore: getTrustScoreForTier(sourceConfig.trustTier),
                    },
                    publishedAt,
                    category: sourceConfig.category,
                    tags: generateTags(sourceConfig.category),
                    trustScore: getTrustScoreForTier(sourceConfig.trustTier),
                    views: Math.floor(Math.random() * 1000),
                    shares: Math.floor(Math.random() * 100),
                    comments: Math.floor(Math.random() * 50),
                });
                totalArticles++;
            }
            // Update source article count
            await Source_1.default.findOneAndUpdate({ sourceId: sourceConfig.id }, {
                $inc: { articleCount: SAMPLE_ARTICLES_PER_SOURCE },
                lastFetchedAt: new Date(),
            });
        }
        logger_1.default.info('\n' + '='.repeat(60));
        logger_1.default.info('SAMPLE DATA SEEDING COMPLETE');
        logger_1.default.info('='.repeat(60));
        logger_1.default.info(`Total sources: ${enabledSources.length}`);
        logger_1.default.info(`Total sample articles created: ${totalArticles}`);
        logger_1.default.info(`Articles per source: ${SAMPLE_ARTICLES_PER_SOURCE}`);
        logger_1.default.info('='.repeat(60));
    }
    catch (error) {
        logger_1.default.error('Error seeding sample data:', error);
        process.exit(1);
    }
    finally {
        await (0, database_1.disconnectDatabase)();
        logger_1.default.info('Disconnected from database');
        process.exit(0);
    }
}
function getTrustScoreForTier(tier) {
    switch (tier) {
        case 'high':
            return 85;
        case 'medium':
            return 70;
        case 'low':
            return 50;
        default:
            return 60;
    }
}
function extractDomain(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.hostname;
    }
    catch {
        return 'example.com';
    }
}
function generateTags(category) {
    const tagMap = {
        Technology: ['innovation', 'digital', 'tech', 'software', 'hardware'],
        Business: ['finance', 'markets', 'economy', 'corporate', 'investment'],
        Sports: ['competition', 'athletics', 'championship', 'team', 'performance'],
        World: ['international', 'politics', 'global', 'diplomacy', 'culture'],
        Showbiz: ['entertainment', 'media', 'celebrity', 'film', 'music'],
        Lifestyle: ['wellness', 'culture', 'trends', 'living', 'personal'],
    };
    const tags = tagMap[category] || tagMap.Technology;
    return tags.slice(0, 3);
}
function generateAdditionalContent(category) {
    const additions = [
        'Industry experts have weighed in on the implications of these developments, noting the potential for significant impact in the coming months.',
        'Stakeholders across the sector are monitoring the situation closely as events continue to unfold.',
        'The announcement has generated considerable interest among professionals and enthusiasts alike.',
        'Analysts suggest this represents an important milestone in the ongoing evolution of the field.',
        'Further details are expected to emerge as the story develops and additional information becomes available.',
    ];
    return additions[Math.floor(Math.random() * additions.length)];
}
// Run the script
seedSampleData();
