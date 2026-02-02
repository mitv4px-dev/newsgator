/**
 * Test Content Aggregation System
 * 
 * Tests all content sources in priority order
 */

import UnifiedContentService from '../services/UnifiedContentService';
import { getNewsAPIService } from '../services/NewsAPIService';
import RSSIngestionService from '../services/RSSIngestionService';
import { logger } from '../utils/logger';

async function testAggregation() {
  console.log('\n' + '='.repeat(80));
  console.log('CONTENT AGGREGATION TEST');
  console.log('='.repeat(80) + '\n');

  // Test 1: Get Stats
  console.log('📊 Getting system stats...\n');
  try {
    const stats = await UnifiedContentService.getStats();
    console.log('✅ System Stats:');
    console.log(`   Enabled Sources: ${stats.enabledSources.join(', ')}`);
    console.log(`   RSS Feeds: ${stats.rssFeeds}`);
    console.log(`   NewsAPI Quota: ${stats.newsApiQuota}/100`);
    console.log(`   Bypass Enabled: ${stats.bypassEnabled ? '⚠️  YES' : '✅ NO'}\n`);
  } catch (error) {
    console.error('❌ Stats failed:', error);
  }

  // Test 2: RSS Feed
  console.log('📡 Testing RSS Feed (LEGAL ✅)...\n');
  try {
    const rssResult = await RSSIngestionService.ingestFeed({
      url: 'https://feeds.arstechnica.com/arstechnica/index',
      sourceId: 'ars-technica',
      sourceName: 'Ars Technica',
      category: 'Technology',
    });
    console.log(`✅ RSS Test: ${rssResult.success} articles, ${rssResult.failed} failed\n`);
  } catch (error) {
    console.error('❌ RSS test failed:', error);
  }

  // Test 3: NewsAPI
  console.log('📰 Testing NewsAPI.org (LEGAL ✅)...\n');
  try {
    const newsAPI = getNewsAPIService();
    const newsResult = await newsAPI.fetchArticles({
      category: 'technology',
      country: 'us',
      pageSize: 5,
    });
    console.log(`✅ NewsAPI Test: ${newsResult.success} articles, ${newsResult.failed} failed\n`);
  } catch (error) {
    console.error('❌ NewsAPI test failed:', error);
    console.error('   Make sure NEWS_API_KEY is set in .env\n');
  }

  // Test 4: Full Aggregation
  console.log('🔄 Testing Full Aggregation...\n');
  try {
    const result = await UnifiedContentService.aggregateContent({
      categories: ['Technology'],
      maxArticlesPerSource: 5,
      enableBypass: false,
    });

    console.log('✅ Aggregation Complete:');
    console.log(`   Total Articles: ${result.totalArticles}`);
    console.log(`   RSS: ${result.bySource.rss}`);
    console.log(`   NewsAPI: ${result.bySource.newsapi}`);
    console.log(`   Direct: ${result.bySource.direct}`);
    console.log(`   Bypass: ${result.bySource.bypass}`);
    console.log(`   Failed: ${result.failed}`);
    console.log(`   Duration: ${result.duration}ms\n`);
  } catch (error) {
    console.error('❌ Aggregation failed:', error);
  }

  console.log('='.repeat(80));
  console.log('TEST COMPLETE');
  console.log('='.repeat(80) + '\n');
}

// Run test
testAggregation()
  .then(() => {
    console.log('✅ All tests completed\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Test suite failed:', error);
    process.exit(1);
  });
