"use strict";
/**
 * Database Population Script
 *
 * This script populates the database with initial content from configured RSS sources.
 * Run with: npm run populate
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../config/database");
const RSSIngestionService_1 = require("../services/RSSIngestionService");
const newsSources_1 = require("../config/newsSources");
const Source_1 = __importDefault(require("../models/Source"));
const TrustEngine_1 = require("../services/TrustEngine");
const logger_1 = __importDefault(require("../utils/logger"));
async function populateDatabase() {
    try {
        logger_1.default.info('Starting database population...');
        // Connect to database
        await (0, database_1.connectDatabase)();
        logger_1.default.info('Connected to database');
        const rssService = new RSSIngestionService_1.RSSIngestionService();
        const trustEngine = new TrustEngine_1.TrustEngine();
        // Initialize sources in database
        logger_1.default.info(`Initializing ${newsSources_1.FREE_RSS_SOURCES.length} sources...`);
        for (const sourceConfig of newsSources_1.FREE_RSS_SOURCES) {
            // Extract domain from URL
            const domain = new URL(sourceConfig.url).hostname;
            const existingSource = await Source_1.default.findOne({
                $or: [
                    { name: sourceConfig.name },
                    { domain: domain }
                ]
            });
            if (!existingSource) {
                await Source_1.default.create({
                    name: sourceConfig.name,
                    domain: domain,
                    reputation: getTrustScoreForTier(sourceConfig.trustTier),
                    credibilityScore: getTrustScoreForTier(sourceConfig.trustTier),
                    rssUrl: sourceConfig.url,
                    category: sourceConfig.category,
                    region: sourceConfig.region,
                    language: sourceConfig.language,
                    trustTier: sourceConfig.trustTier,
                    enabled: sourceConfig.enabled,
                    lastIngestion: null,
                    consecutiveFailures: 0,
                    totalArticlesIngested: 0,
                    correctionRate: 0,
                    editorialStandards: getTrustScoreForTier(sourceConfig.trustTier),
                });
                // Initialize source reputation
                await trustEngine.initializeSourceReputation(sourceConfig.id, sourceConfig.name);
                logger_1.default.info(`✓ Initialized source: ${sourceConfig.name}`);
            }
            else {
                logger_1.default.info(`- Source already exists: ${sourceConfig.name} (domain: ${domain})`);
            }
        }
        // Fetch articles from each enabled source
        logger_1.default.info('\nFetching articles from RSS feeds...');
        const enabledSources = newsSources_1.FREE_RSS_SOURCES.filter(s => s.enabled);
        let totalArticles = 0;
        let successfulSources = 0;
        let failedSources = 0;
        // Convert sources to RSS feed configs
        const feedConfigs = enabledSources.map(source => ({
            url: source.url,
            sourceId: source.id,
            sourceName: source.name,
            category: source.category,
        }));
        for (const config of feedConfigs) {
            try {
                logger_1.default.info(`\nFetching from ${config.sourceName}...`);
                const result = await rssService.ingestFeed(config);
                if (result.success > 0) {
                    totalArticles += result.success;
                    successfulSources++;
                    logger_1.default.info(`✓ Fetched ${result.success} articles from ${config.sourceName}`);
                }
                else {
                    logger_1.default.warn(`⚠ No articles fetched from ${config.sourceName}`);
                }
            }
            catch (error) {
                failedSources++;
                logger_1.default.error(`✗ Failed to fetch from ${config.sourceName}:`, error);
            }
        }
        // Summary
        logger_1.default.info('\n' + '='.repeat(60));
        logger_1.default.info('DATABASE POPULATION COMPLETE');
        logger_1.default.info('='.repeat(60));
        logger_1.default.info(`Total sources configured: ${newsSources_1.FREE_RSS_SOURCES.length}`);
        logger_1.default.info(`Enabled sources: ${enabledSources.length}`);
        logger_1.default.info(`Successful fetches: ${successfulSources}`);
        logger_1.default.info(`Failed fetches: ${failedSources}`);
        logger_1.default.info(`Total articles ingested: ${totalArticles}`);
        logger_1.default.info('='.repeat(60));
    }
    catch (error) {
        logger_1.default.error('Error populating database:', error);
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
// Run the script
populateDatabase();
