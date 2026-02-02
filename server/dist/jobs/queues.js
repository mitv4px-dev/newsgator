"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.trustCalculationQueue = exports.deduplicationQueue = exports.ingestionQueue = void 0;
exports.initializeQueues = initializeQueues;
exports.closeQueues = closeQueues;
const bull_1 = __importDefault(require("bull"));
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const logger = (0, logger_1.createLogger)('job-queue');
// Queue configurations
const defaultJobOptions = {
    attempts: 3,
    backoff: {
        type: 'exponential',
        delay: 5000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
};
// Create queues
exports.ingestionQueue = new bull_1.default('news-ingestion', env_1.config.REDIS_URL, {
    defaultJobOptions,
});
exports.deduplicationQueue = new bull_1.default('deduplication', env_1.config.REDIS_URL, {
    defaultJobOptions,
});
exports.trustCalculationQueue = new bull_1.default('trust-calculation', env_1.config.REDIS_URL, {
    defaultJobOptions,
});
// Queue event handlers
function setupQueueEvents(queue, name) {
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
function initializeQueues() {
    try {
        setupQueueEvents(exports.ingestionQueue, 'ingestion');
        setupQueueEvents(exports.deduplicationQueue, 'deduplication');
        setupQueueEvents(exports.trustCalculationQueue, 'trust-calculation');
        logger.info('Job queues initialized');
    }
    catch (error) {
        logger.warn('Failed to initialize job queues - Redis not available', error);
        throw error; // Re-throw so the server can handle it gracefully
    }
}
// Graceful shutdown
async function closeQueues() {
    try {
        await Promise.all([
            exports.ingestionQueue.close(),
            exports.deduplicationQueue.close(),
            exports.trustCalculationQueue.close(),
        ]);
        logger.info('Job queues closed');
    }
    catch (error) {
        logger.warn('Error closing job queues', error);
    }
}
exports.default = {
    ingestionQueue: exports.ingestionQueue,
    deduplicationQueue: exports.deduplicationQueue,
    trustCalculationQueue: exports.trustCalculationQueue,
    initializeQueues,
    closeQueues,
};
