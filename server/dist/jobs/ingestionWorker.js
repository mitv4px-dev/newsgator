"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleIngestionJob = scheduleIngestionJob;
exports.triggerImmediateIngestion = triggerImmediateIngestion;
exports.getIngestionStats = getIngestionStats;
const queues_1 = require("./queues");
const RSSIngestionService_1 = __importDefault(require("../services/RSSIngestionService"));
const logger_1 = require("../utils/logger");
const logger = (0, logger_1.createLogger)('ingestion-worker');
// Process RSS ingestion jobs
queues_1.ingestionQueue.process('rss', 5, async (job) => {
    const { sourceId, sourceName, url, category } = job.data;
    logger.info('Processing RSS ingestion job', {
        jobId: job.id,
        source: sourceName,
        url
    });
    try {
        const result = await RSSIngestionService_1.default.ingestFeed({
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
    }
    catch (error) {
        logger.error('RSS ingestion failed', error, {
            jobId: job.id,
            source: sourceName,
        });
        throw error;
    }
});
// Process deduplication jobs
queues_1.deduplicationQueue.process(async (job) => {
    const { articleId, title } = job.data;
    logger.debug('Processing deduplication job', { jobId: job.id, articleId });
    // TODO: Implement similarity check against existing articles
    // For now, just log and return
    return { articleId, isDuplicate: false };
});
// Schedule recurring ingestion jobs
async function scheduleIngestionJob(data, repeatOptions) {
    const jobOptions = {
        priority: data.priority || 5,
    };
    if (repeatOptions) {
        jobOptions.repeat = repeatOptions;
    }
    return queues_1.ingestionQueue.add('rss', data, jobOptions);
}
// Schedule immediate ingestion
async function triggerImmediateIngestion(data) {
    return queues_1.ingestionQueue.add('rss', data, { priority: 1 });
}
// Get queue stats
async function getIngestionStats() {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
        queues_1.ingestionQueue.getWaitingCount(),
        queues_1.ingestionQueue.getActiveCount(),
        queues_1.ingestionQueue.getCompletedCount(),
        queues_1.ingestionQueue.getFailedCount(),
        queues_1.ingestionQueue.getDelayedCount(),
    ]);
    return { waiting, active, completed, failed, delayed };
}
exports.default = {
    scheduleIngestionJob,
    triggerImmediateIngestion,
    getIngestionStats,
};
