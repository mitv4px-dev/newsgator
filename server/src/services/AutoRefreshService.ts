import cron from 'node-cron'
import RSSIngestionService from './RSSIngestionService'
import { FREE_RSS_SOURCES, NewsSourceConfig } from '../config/newsSources'
import Article from '../models/Article'
import Source from '../models/Source'
import RealtimeUpdateService from './RealtimeUpdateService'

interface IngestionStats {
  lastRun: Date
  articlesAdded: number
  articlesFailed: number
  sourcesProcessed: number
  sourcesFailed: number
  averageProcessingTime: number
}

export class AutoRefreshService {
  private stats: Map<string, IngestionStats> = new Map()
  private isRunning: boolean = false
  private scheduledJobs: Map<string, cron.ScheduledTask> = new Map()

  /**
   * Initialize auto-refresh with multiple schedules
   */
  start(): void {
    console.log('🚀 Starting Auto-Refresh Service...')

    // High-priority sources (every 15 minutes)
    this.scheduleJob('high-priority', '*/15 * * * *', () => {
      this.ingestSourcesByPriority('high')
    })

    // Medium-priority sources (every 30 minutes)
    this.scheduleJob('medium-priority', '*/30 * * * *', () => {
      this.ingestSourcesByPriority('medium')
    })

    // Low-priority sources (every hour)
    this.scheduleJob('low-priority', '0 * * * *', () => {
      this.ingestSourcesByPriority('low')
    })

    // Cleanup old articles (daily at 3 AM)
    this.scheduleJob('cleanup', '0 3 * * *', () => {
      this.cleanupOldArticles()
    })

    // Update source reputation (every 6 hours)
    this.scheduleJob('reputation', '0 */6 * * *', () => {
      this.updateSourceReputations()
    })

    // Health check (every 5 minutes)
    this.scheduleJob('health-check', '*/5 * * * *', () => {
      this.performHealthCheck()
    })

    console.log('✅ Auto-Refresh Service started with 6 scheduled jobs')
  }

  /**
   * Stop all scheduled jobs
   */
  stop(): void {
    console.log('🛑 Stopping Auto-Refresh Service...')
    this.scheduledJobs.forEach((job, name) => {
      job.stop()
      console.log(`  Stopped: ${name}`)
    })
    this.scheduledJobs.clear()
    console.log('✅ Auto-Refresh Service stopped')
  }

  /**
   * Schedule a cron job
   */
  private scheduleJob(name: string, schedule: string, callback: () => void): void {
    const job = cron.schedule(schedule, async () => {
      if (this.isRunning) {
        console.log(`⏭️  Skipping ${name} - previous job still running`)
        return
      }

      try {
        this.isRunning = true
        console.log(`\n⏰ Running scheduled job: ${name}`)
        await callback()
      } catch (error) {
        console.error(`❌ Error in ${name}:`, error)
      } finally {
        this.isRunning = false
      }
    })

    this.scheduledJobs.set(name, job)
    console.log(`  Scheduled: ${name} (${schedule})`)
  }

  /**
   * Ingest sources by priority level
   */
  private async ingestSourcesByPriority(priority: 'high' | 'medium' | 'low'): Promise<void> {
    const sources = this.getSourcesByPriority(priority)
    console.log(`📰 Ingesting ${sources.length} ${priority}-priority sources...`)

    // Broadcast ingestion started
    RealtimeUpdateService.broadcastIngestionStarted(priority, sources.length)

    const startTime = Date.now()
    let totalSuccess = 0
    let totalFailed = 0
    let sourcesProcessed = 0
    let sourcesFailed = 0

    for (const source of sources) {
      try {
        const result = await RSSIngestionService.ingestFeed({
          url: source.url,
          sourceId: source.id,
          sourceName: source.name,
          category: source.category,
        })

        totalSuccess += result.success
        totalFailed += result.failed
        sourcesProcessed++

        // Broadcast new articles in real-time
        if (result.articles && result.articles.length > 0) {
          for (const article of result.articles) {
            RealtimeUpdateService.broadcastNewArticle(article)
          }
        }

        // Small delay between sources
        await this.sleep(1000)
      } catch (error) {
        console.error(`❌ Failed to ingest ${source.name}:`, error)
        sourcesFailed++
      }
    }

    const processingTime = Date.now() - startTime

    // Store stats
    this.stats.set(priority, {
      lastRun: new Date(),
      articlesAdded: totalSuccess,
      articlesFailed: totalFailed,
      sourcesProcessed,
      sourcesFailed,
      averageProcessingTime: processingTime / sources.length,
    })

    console.log(`✅ ${priority}-priority ingestion complete:`)
    console.log(`   Articles: ${totalSuccess} added, ${totalFailed} failed`)
    console.log(`   Sources: ${sourcesProcessed} processed, ${sourcesFailed} failed`)
    console.log(`   Time: ${(processingTime / 1000).toFixed(2)}s`)

    // Broadcast ingestion completed
    RealtimeUpdateService.broadcastIngestionCompleted({
      priority,
      articlesAdded: totalSuccess,
      articlesFailed: totalFailed,
      sourcesProcessed,
      sourcesFailed,
      processingTime,
    })

    // Broadcast updated stats
    await RealtimeUpdateService.broadcastStatsUpdate()
  }

  /**
   * Get sources by priority
   */
  private getSourcesByPriority(priority: 'high' | 'medium' | 'low'): NewsSourceConfig[] {
    const priorityMap: Record<string, string[]> = {
      high: ['TechCrunch', 'BBC World', 'Reuters World', 'The Verge', 'Ars Technica'],
      medium: ['Wired', 'CNBC', 'ESPN', 'The Guardian', 'NPR News'],
      low: [], // All others
    }

    if (priority === 'low') {
      const highAndMedium = [...priorityMap.high, ...priorityMap.medium]
      return FREE_RSS_SOURCES.filter(
        s => s.enabled && !highAndMedium.includes(s.name)
      )
    }

    return FREE_RSS_SOURCES.filter(
      s => s.enabled && priorityMap[priority].includes(s.name)
    )
  }

  /**
   * Clean up old articles
   */
  private async cleanupOldArticles(): Promise<void> {
    console.log('🧹 Cleaning up old articles...')

    try {
      // Delete articles older than 30 days with low engagement
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

      const result = await Article.deleteMany({
        publishedAt: { $lt: thirtyDaysAgo },
        views: { $lt: 10 },
        shares: { $lt: 2 },
        comments: { $lt: 1 },
      })

      console.log(`✅ Deleted ${result.deletedCount} old articles`)

      // Also clean up articles with broken content
      const brokenResult = await Article.deleteMany({
        $or: [
          { content: { $regex: /^Content not available$/i } },
          { content: { $exists: false } },
          { content: '' },
        ],
        publishedAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      })

      console.log(`✅ Deleted ${brokenResult.deletedCount} broken articles`)
    } catch (error) {
      console.error('❌ Error cleaning up articles:', error)
    }
  }

  /**
   * Update source reputations based on article performance
   */
  private async updateSourceReputations(): Promise<void> {
    console.log('📊 Updating source reputations...')

    try {
      const sources = await Source.find()

      for (const source of sources) {
        // Get articles from this source
        const articles = await Article.find({ 'source.id': source._id.toString() })
          .limit(50)
          .sort({ publishedAt: -1 })

        if (articles.length === 0) continue

        // Calculate average engagement
        const avgViews = articles.reduce((sum, a) => sum + a.views, 0) / articles.length
        const avgShares = articles.reduce((sum, a) => sum + a.shares, 0) / articles.length
        const avgTrust = articles.reduce((sum, a) => sum + a.trustScore, 0) / articles.length

        // Calculate new reputation (weighted average)
        const newReputation = Math.min(
          100,
          Math.max(
            0,
            avgTrust * 0.5 + // 50% trust score
            Math.min(avgViews / 100, 25) + // 25% views (capped)
            Math.min(avgShares * 5, 25) // 25% shares (capped)
          )
        )

        // Update source
        source.reputation = Math.round(newReputation)
        await source.save()

        console.log(`  ${source.name}: ${source.reputation}`)
      }

      console.log('✅ Source reputations updated')
    } catch (error) {
      console.error('❌ Error updating reputations:', error)
    }
  }

  /**
   * Perform health check
   */
  private async performHealthCheck(): Promise<void> {
    try {
      const totalArticles = await Article.countDocuments()
      const recentArticles = await Article.countDocuments({
        publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })

      const articlesWithImages = await Article.countDocuments({
        'featuredImage.url': { $exists: true },
      })

      console.log('💚 Health Check:')
      console.log(`   Total articles: ${totalArticles}`)
      console.log(`   Last 24h: ${recentArticles}`)
      console.log(`   With images: ${articlesWithImages} (${Math.round(articlesWithImages / totalArticles * 100)}%)`)

      // Alert if no recent articles
      if (recentArticles === 0) {
        console.warn('⚠️  WARNING: No articles ingested in the last 24 hours!')
      }
    } catch (error) {
      console.error('❌ Health check failed:', error)
    }
  }

  /**
   * Get ingestion statistics
   */
  getStats(): Map<string, IngestionStats> {
    return this.stats
  }

  /**
   * Manual trigger for immediate ingestion
   */
  async triggerImmediateIngestion(priority?: 'high' | 'medium' | 'low'): Promise<void> {
    if (this.isRunning) {
      throw new Error('Ingestion already in progress')
    }

    if (priority) {
      await this.ingestSourcesByPriority(priority)
    } else {
      // Ingest all priorities
      await this.ingestSourcesByPriority('high')
      await this.ingestSourcesByPriority('medium')
      await this.ingestSourcesByPriority('low')
    }
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

export default new AutoRefreshService()
