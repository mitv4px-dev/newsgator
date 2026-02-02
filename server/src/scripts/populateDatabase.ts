/**
 * Database Population Script
 * 
 * This script populates the database with initial content from configured RSS sources.
 * Run with: npm run populate
 */

import { connectDatabase, disconnectDatabase } from '../config/database';
import { RSSIngestionService } from '../services/RSSIngestionService';
import { FREE_RSS_SOURCES } from '../config/newsSources';
import Source from '../models/Source';
import { TrustEngine } from '../services/TrustEngine';
import logger from '../utils/logger';

async function populateDatabase() {
  try {
    logger.info('Starting database population...');
    
    // Connect to database
    await connectDatabase();
    logger.info('Connected to database');

    const rssService = new RSSIngestionService();
    const trustEngine = new TrustEngine();

    // Initialize sources in database
    logger.info(`Initializing ${FREE_RSS_SOURCES.length} sources...`);
    for (const sourceConfig of FREE_RSS_SOURCES) {
      // Extract domain from URL
      const domain = new URL(sourceConfig.url).hostname;
      
      const existingSource = await Source.findOne({ 
        $or: [
          { name: sourceConfig.name },
          { domain: domain }
        ]
      });
      
      if (!existingSource) {
        await Source.create({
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
        
        logger.info(`✓ Initialized source: ${sourceConfig.name}`);
      } else {
        logger.info(`- Source already exists: ${sourceConfig.name} (domain: ${domain})`);
      }
    }

    // Fetch articles from each enabled source
    logger.info('\nFetching articles from RSS feeds...');
    const enabledSources = FREE_RSS_SOURCES.filter(s => s.enabled);
    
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
        logger.info(`\nFetching from ${config.sourceName}...`);
        const result = await rssService.ingestFeed(config);
        
        if (result.success > 0) {
          totalArticles += result.success;
          successfulSources++;
          logger.info(`✓ Fetched ${result.success} articles from ${config.sourceName}`);
        } else {
          logger.warn(`⚠ No articles fetched from ${config.sourceName}`);
        }
      } catch (error) {
        failedSources++;
        logger.error(`✗ Failed to fetch from ${config.sourceName}:`, error as Error);
      }
    }

    // Summary
    logger.info('\n' + '='.repeat(60));
    logger.info('DATABASE POPULATION COMPLETE');
    logger.info('='.repeat(60));
    logger.info(`Total sources configured: ${FREE_RSS_SOURCES.length}`);
    logger.info(`Enabled sources: ${enabledSources.length}`);
    logger.info(`Successful fetches: ${successfulSources}`);
    logger.info(`Failed fetches: ${failedSources}`);
    logger.info(`Total articles ingested: ${totalArticles}`);
    logger.info('='.repeat(60));

  } catch (error) {
    logger.error('Error populating database:', error as Error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
    logger.info('Disconnected from database');
    process.exit(0);
  }
}

function getTrustScoreForTier(tier: 'high' | 'medium' | 'low'): number {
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
