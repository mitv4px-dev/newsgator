import mongoose from 'mongoose'
import { config } from '../config/env'
import RSSIngestionService from '../services/RSSIngestionService'
import { FREE_RSS_SOURCES } from '../config/newsSources'

/**
 * Refresh articles by re-ingesting from RSS feeds with image extraction
 * This will fetch new articles with images from all configured sources
 */
async function refreshArticlesWithImages() {
  try {
    console.log('🚀 Starting article refresh with image extraction...\n')

    // Connect to MongoDB
    await mongoose.connect(config.MONGODB_URI)
    console.log('✅ Connected to MongoDB\n')

    // Get enabled sources
    const enabledSources = FREE_RSS_SOURCES.filter(source => source.enabled)
    console.log(`📰 Found ${enabledSources.length} enabled RSS sources\n`)

    // Prepare feed configs
    const feedConfigs = enabledSources.map(source => ({
      url: source.url,
      sourceId: source.id,
      sourceName: source.name,
      category: source.category,
    }))

    // Ingest from all feeds
    let totalSuccess = 0
    let totalFailed = 0

    for (const config of feedConfigs) {
      console.log(`\n📡 Fetching from ${config.sourceName} (${config.category})...`)
      try {
        const result = await RSSIngestionService.ingestFeed(config)
        totalSuccess += result.success
        totalFailed += result.failed
        console.log(`   ✅ ${result.success} articles, ❌ ${result.failed} failed`)
      } catch (error) {
        console.error(`   ❌ Failed to ingest from ${config.sourceName}:`, error)
        totalFailed++
      }

      // Small delay between sources to avoid overwhelming servers
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    console.log('\n' + '='.repeat(60))
    console.log('📊 INGESTION SUMMARY')
    console.log('='.repeat(60))
    console.log(`✅ Total articles ingested: ${totalSuccess}`)
    console.log(`❌ Total failures: ${totalFailed}`)
    console.log(`📰 Sources processed: ${feedConfigs.length}`)
    console.log('='.repeat(60))

  } catch (error) {
    console.error('❌ Error during article refresh:', error)
    process.exit(1)
  } finally {
    await mongoose.disconnect()
    console.log('\n✅ Disconnected from MongoDB')
    process.exit(0)
  }
}

// Run the script
refreshArticlesWithImages()
