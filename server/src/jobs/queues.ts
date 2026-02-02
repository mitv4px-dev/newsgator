import Bull from 'bull';
import { config } from '../config/env';
import { createLogger } from '../utils/logger';

const logger = createLogger('job-queue');

// Queue configurations
const defaultJobOptions: Bull.JobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 5000,
  },
  removeOnComplete: 100,
  removeOnFail: 50,
};

// Create queues
export const ingestionQueue = new Bull('news-ingestion', config.REDIS_URL, {
  defaultJobOptions,
});

export const deduplicationQueue = new Bull('deduplication', config.REDIS_URL, {
  defaultJobOptions,
});

export const trustCalculationQueue = new Bull('trust-calculation', config.REDIS_URL, {
  defaultJobOptions,
});

// Queue event handlers
function setupQueueEvents(queue: Bull.Queue, name: string): void {
  queue.on('completed', (job) => {
    logger.debug(`Job completed`, { queue: name, jobId: job.id });
  });

  queue.on('failed', (job, err) => {
    logger.error(`Job failed`, err, { queue: name, jobId: job.id });
  });

  queue.on('stalled', (job) => {
    logger.warn(`Job stalled`, { queue: name, jobId: job.id });
  });

  queue.on('error', (err) => {
    logger.error(`Queue error`, err, { queue: name });
  });
}

// Initialize all queues
export function initializeQueues(): void {
  try {
    setupQueueEvents(ingestionQueue, 'ingestion');
    setupQueueEvents(deduplicationQueue, 'deduplication');
    setupQueueEvents(trustCalculationQueue, 'trust-calculation');
    logger.info('Job queues initialized');
  } catch (error) {
    logger.warn('Failed to initialize job queues - Redis not available', error as Error);
    throw error; // Re-throw so the server can handle it gracefully
  }
}

// Graceful shutdown
export async function closeQueues(): Promise<void> {
  try {
    await Promise.all([
      ingestionQueue.close(),
      deduplicationQueue.close(),
      trustCalculationQueue.close(),
    ]);
    logger.info('Job queues closed');
  } catch (error) {
    logger.warn('Error closing job queues', error as Error);
  }
}

export default {
  ingestionQueue,
  deduplicationQueue,
  trustCalculationQueue,
  initializeQueues,
  closeQueues,
};
