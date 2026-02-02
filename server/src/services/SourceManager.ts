import Source from '../models/Source';
import { FREE_RSS_SOURCES, NewsSourceConfig, getTrustScoreForTier } from '../config/newsSources';
import { scheduleIngestionJob, getIngestionStats } from '../jobs/ingestionWorker';
import { createLogger } from '../utils/logger';

const logger = createLogger('source-manager');

export interface SourceHealth {
  sourceId: string;
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastSuccess: Date | null;
  lastFailure: Date | null;
  consecutiveFailures: number;
  totalArticles: number;
}

export class SourceManager {
  /**
   * Initialize all configured sources in the database
   */
  async initializeSources(): Promise<void> {
    logger.info('Initializing news sources', { count: FREE_RSS_SOURCES.length });

    for (const config of FREE_RSS_SOURCES) {
      if (!config.enabled) continue;

      try {
        await this.ensureSourceExists(config);
      } catch (error) {
        logger.error('Failed to initialize source', error as Error, { 
          sourceId: config.id 
        });
      }
    }

    logger.info('Source initialization complete');
  }

  /**
   * Ensure a source exists in the database
   */
  private async ensureSourceExists(config: NewsSourceConfig): Promise<void> {
    const existing = await Source.findOne({ name: config.name });

    if (!existing) {
      const domain = new URL(config.url).hostname;
      const trustScore = getTrustScoreForTier(config.trustTier);

      await Source.create({
        name: config.name,
        domain,
        reputation: trustScore,
        credibilityScore: trustScore,
        rssUrl: config.url,
        category: config.category,
        region: config.region,
        language: config.language,
        trustTier: config.trustTier,
        enabled: config.enabled,
        lastIngestion: null,
        consecutiveFailures: 0,
      });

      logger.info('Created new source', { name: config.name });
    }
  }

  /**
   * Schedule all enabled sources for ingestion
   */
  async scheduleAllSources(): Promise<void> {
    const enabledSources = FREE_RSS_SOURCES.filter((s) => s.enabled);
    logger.info('Scheduling ingestion jobs', { count: enabledSources.length });

    for (const config of enabledSources) {
      try {
        const source = await Source.findOne({ name: config.name });
        if (!source) continue;

        // Check if source is disabled due to failures
        if (source.consecutiveFailures >= 5) {
          logger.warn('Source disabled due to failures', { 
            name: config.name,
            failures: source.consecutiveFailures 
          });
          continue;
        }

        await scheduleIngestionJob(
          {
            type: 'rss',
            sourceId: source._id.toString(),
            sourceName: config.name,
            url: config.url,
            category: config.category,
          },
          { cron: config.updateFrequency }
        );

        logger.debug('Scheduled source', { name: config.name });
      } catch (error) {
        logger.error('Failed to schedule source', error as Error, { 
          name: config.name 
        });
      }
    }
  }

  /**
   * Record successful ingestion
   */
  async recordSuccess(sourceId: string, articlesIngested: number): Promise<void> {
    await Source.findByIdAndUpdate(sourceId, {
      lastIngestion: new Date(),
      consecutiveFailures: 0,
      $inc: { totalArticlesIngested: articlesIngested },
    });
  }

  /**
   * Record failed ingestion
   */
  async recordFailure(sourceId: string, error: string): Promise<void> {
    const source = await Source.findByIdAndUpdate(
      sourceId,
      {
        lastFailure: new Date(),
        lastError: error,
        $inc: { consecutiveFailures: 1 },
      },
      { new: true }
    );

    // Auto-disable after 5 consecutive failures
    if (source && source.consecutiveFailures >= 5) {
      await Source.findByIdAndUpdate(sourceId, { enabled: false });
      logger.warn('Source auto-disabled', { 
        sourceId, 
        name: source.name,
        failures: source.consecutiveFailures 
      });
    }
  }

  /**
   * Get health status for all sources
   */
  async getSourceHealth(): Promise<SourceHealth[]> {
    const sources = await Source.find({});
    
    return sources.map((source) => ({
      sourceId: source._id.toString(),
      name: source.name,
      status: this.calculateHealthStatus(source),
      lastSuccess: source.lastIngestion || null,
      lastFailure: source.lastFailure || null,
      consecutiveFailures: source.consecutiveFailures || 0,
      totalArticles: source.totalArticlesIngested || 0,
    }));
  }

  /**
   * Calculate health status based on source data
   */
  private calculateHealthStatus(source: any): 'healthy' | 'degraded' | 'unhealthy' {
    if (!source.enabled) return 'unhealthy';
    if (source.consecutiveFailures >= 5) return 'unhealthy';
    if (source.consecutiveFailures >= 2) return 'degraded';
    return 'healthy';
  }

  /**
   * Re-enable a disabled source
   */
  async reEnableSource(sourceId: string): Promise<void> {
    await Source.findByIdAndUpdate(sourceId, {
      enabled: true,
      consecutiveFailures: 0,
    });
    logger.info('Source re-enabled', { sourceId });
  }

  /**
   * Get ingestion queue statistics
   */
  async getQueueStats(): Promise<any> {
    return getIngestionStats();
  }

  /**
   * Trigger immediate ingestion for a source
   */
  async triggerIngestion(sourceId: string): Promise<void> {
    const source = await Source.findById(sourceId);
    if (!source) throw new Error('Source not found');

    const config = FREE_RSS_SOURCES.find((s) => s.name === source.name);
    if (!config) throw new Error('Source configuration not found');

    const { triggerImmediateIngestion } = await import('../jobs/ingestionWorker');
    
    await triggerImmediateIngestion({
      type: 'rss',
      sourceId: source._id.toString(),
      sourceName: source.name,
      url: config.url,
      category: config.category,
      priority: 1,
    });

    logger.info('Triggered immediate ingestion', { sourceId, name: source.name });
  }
}

export default new SourceManager();
