"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IngestionScheduler = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const RSSIngestionService_1 = __importDefault(require("./RSSIngestionService"));
class IngestionScheduler {
    constructor() {
        this.tasks = new Map();
    }
    /**
     * Schedule RSS feed ingestion
     */
    scheduleFeed(config) {
        const taskId = `${config.sourceId}-${config.url}`;
        // Stop existing task if any
        if (this.tasks.has(taskId)) {
            this.tasks.get(taskId)?.stop();
        }
        // Create new scheduled task
        const task = node_cron_1.default.schedule(config.schedule, async () => {
            console.log(`Running scheduled ingestion for ${config.sourceName}`);
            try {
                await RSSIngestionService_1.default.ingestFeed({
                    url: config.url,
                    sourceId: config.sourceId,
                    sourceName: config.sourceName,
                    category: config.category,
                });
            }
            catch (error) {
                console.error(`Scheduled ingestion failed for ${config.sourceName}:`, error);
            }
        });
        this.tasks.set(taskId, task);
        console.log(`Scheduled feed: ${config.sourceName} (${config.schedule})`);
    }
    /**
     * Schedule multiple feeds
     */
    scheduleMultipleFeeds(configs) {
        configs.forEach(config => this.scheduleFeed(config));
    }
    /**
     * Stop a scheduled feed
     */
    stopFeed(sourceId, url) {
        const taskId = `${sourceId}-${url}`;
        const task = this.tasks.get(taskId);
        if (task) {
            task.stop();
            this.tasks.delete(taskId);
            console.log(`Stopped scheduled feed: ${taskId}`);
        }
    }
    /**
     * Stop all scheduled feeds
     */
    stopAll() {
        this.tasks.forEach((task, taskId) => {
            task.stop();
            console.log(`Stopped scheduled feed: ${taskId}`);
        });
        this.tasks.clear();
    }
    /**
     * Get active schedules
     */
    getActiveSchedules() {
        return Array.from(this.tasks.keys());
    }
}
exports.IngestionScheduler = IngestionScheduler;
exports.default = new IngestionScheduler();
