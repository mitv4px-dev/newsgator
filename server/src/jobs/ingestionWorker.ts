import Bull from 'bull';
import { ingestionQueue, deduplicationQueue } from './queues';
import RSSIngestionService from '../services/RSSIngestionService';
import { createLogger } from '../utils/logger';

const logger = createLogger('ingestion-worker');

export interface IngestionJobData {
  type: 'rss' | 'api';
  sourceId: string;
  sourceName: string;
  url: string;
  category: string;
  priority?: number;
}

export interface DeduplicationJobData {
  articleId: string;
  title: string;
  content: string;
}

// Process RSS ingestion jobs
ingestionQueue.process('rss', 5, async (job: Bull.Job<IngestionJobData>) => {
  const { sourceId, sourceName, url, category } = job.data;
  
  logger.info('Processing RSS ingestion job', { 
    jobId: job.id, 
    source: sourceName,
    url 
  });

  try {
    const result = await RSSIngestionService.ingestFeed({
      url,
      sourceId,
      sourceName,
      category,
    });

    logger.info('RSS ingestion completed', {
      jobId: job.id,
      source: sourceName,
      success: result.success,
      failed: result.failed,
    });

    return result;
  } catch (error) {
    logger.error('RSS ingestion failed', error as Error, {
      jobId: job.id,
      source: sourceName,
    });
    throw error;
  }
});

// Process deduplication jobs
deduplicationQueue.process(async (job: Bull.Job<DeduplicationJobData>) => {
  const { articleId, title } = job.data;
  
  logger.debug('Processing deduplication job', { jobId: job.id, articleId });

  // TODO: Implement similarity check against existing articles
  // For now, just log and return
  return { articleId, isDuplicate: false };
});

// Schedule recurring ingestion jobs
export async function scheduleIngestionJob(
  data: IngestionJobData,
  repeatOptions?: Bull.JobOptions['repeat']
): Promise<Bull.Job<IngestionJobData>> {
  const jobOptions: Bull.JobOptions = {
    priority: data.priority || 5,
  };

  if (repeatOptions) {
    jobOptions.repeat = repeatOptions;
  }

  return ingestionQueue.add('rss', data, jobOptions);
}

// Schedule immediate ingestion
export async function triggerImmediateIngestion(
  data: IngestionJobData
): Promise<Bull.Job<IngestionJobData>> {
  return ingestionQueue.add('rss', data, { priority: 1 });
}

// Get queue stats
export async function getIngestionStats(): Promise<{
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
}> {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    ingestionQueue.getWaitingCount(),
    ingestionQueue.getActiveCount(),
    ingestionQueue.getCompletedCount(),
    ingestionQueue.getFailedCount(),
    ingestionQueue.getDelayedCount(),
  ]);

  return { waiting, active, completed, failed, delayed };
}

export default {
  scheduleIngestionJob,
  triggerImmediateIngestion,
  getIngestionStats,
};
