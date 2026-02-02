import cron from 'node-cron'
import RSSIngestionService from './RSSIngestionService'

interface FeedSchedule {
  url: string
  sourceId: string
  sourceName: string
  category: string
  schedule: string // Cron expression
}

export class IngestionScheduler {
  private tasks: Map<string, cron.ScheduledTask> = new Map()

  /**
   * Schedule RSS feed ingestion
   */
  scheduleFeed(config: FeedSchedule): void {
    const taskId = `${config.sourceId}-${config.url}`

    // Stop existing task if any
    if (this.tasks.has(taskId)) {
      this.tasks.get(taskId)?.stop()
    }

    // Create new scheduled task
    const task = cron.schedule(config.schedule, async () => {
      console.log(`Running scheduled ingestion for ${config.sourceName}`)
      try {
        await RSSIngestionService.ingestFeed({
          url: config.url,
          sourceId: config.sourceId,
          sourceName: config.sourceName,
          category: config.category,
        })
      } catch (error) {
        console.error(`Scheduled ingestion failed for ${config.sourceName}:`, error)
      }
    })

    this.tasks.set(taskId, task)
    console.log(`Scheduled feed: ${config.sourceName} (${config.schedule})`)
  }

  /**
   * Schedule multiple feeds
   */
  scheduleMultipleFeeds(configs: FeedSchedule[]): void {
    configs.forEach(config => this.scheduleFeed(config))
  }

  /**
   * Stop a scheduled feed
   */
  stopFeed(sourceId: string, url: string): void {
    const taskId = `${sourceId}-${url}`
    const task = this.tasks.get(taskId)
    
    if (task) {
      task.stop()
      this.tasks.delete(taskId)
      console.log(`Stopped scheduled feed: ${taskId}`)
    }
  }

  /**
   * Stop all scheduled feeds
   */
  stopAll(): void {
    this.tasks.forEach((task, taskId) => {
      task.stop()
      console.log(`Stopped scheduled feed: ${taskId}`)
    })
    this.tasks.clear()
  }

  /**
   * Get active schedules
   */
  getActiveSchedules(): string[] {
    return Array.from(this.tasks.keys())
  }
}

export default new IngestionScheduler()
