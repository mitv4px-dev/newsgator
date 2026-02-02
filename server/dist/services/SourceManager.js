"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SourceManager = void 0;
const Source_1 = __importDefault(require("../models/Source"));
const newsSources_1 = require("../config/newsSources");
const ingestionWorker_1 = require("../jobs/ingestionWorker");
const logger_1 = require("../utils/logger");
const logger = (0, logger_1.createLogger)('source-manager');
class SourceManager {
    /**
     * Initialize all configured sources in the database
     */
    async initializeSources() {
        logger.info('Initializing news sources', { count: newsSources_1.FREE_RSS_SOURCES.length });
        for (const config of newsSources_1.FREE_RSS_SOURCES) {
            if (!config.enabled)
                continue;
            try {
                await this.ensureSourceExists(config);
            }
            catch (error) {
                logger.error('Failed to initialize source', error, {
                    sourceId: config.id
                });
            }
        }
        logger.info('Source initialization complete');
    }
    /**
     * Ensure a source exists in the database
     */
    async ensureSourceExists(config) {
        const existing = await Source_1.default.findOne({ name: config.name });
        if (!existing) {
            const domain = new URL(config.url).hostname;
            const trustScore = (0, newsSources_1.getTrustScoreForTier)(config.trustTier);
            await Source_1.default.create({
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
    async scheduleAllSources() {
        const enabledSources = newsSources_1.FREE_RSS_SOURCES.filter((s) => s.enabled);
        logger.info('Scheduling ingestion jobs', { count: enabledSources.length });
        for (const config of enabledSources) {
            try {
                const source = await Source_1.default.findOne({ name: config.name });
                if (!source)
                    continue;
                // Check if source is disabled due to failures
                if (source.consecutiveFailures >= 5) {
                    logger.warn('Source disabled due to failures', {
                        name: config.name,
                        failures: source.consecutiveFailures
                    });
                    continue;
                }
                await (0, ingestionWorker_1.scheduleIngestionJob)({
                    type: 'rss',
                    sourceId: source._id.toString(),
                    sourceName: config.name,
                    url: config.url,
                    category: config.category,
                }, { cron: config.updateFrequency });
                logger.debug('Scheduled source', { name: config.name });
            }
            catch (error) {
                logger.error('Failed to schedule source', error, {
                    name: config.name
                });
            }
        }
    }
    /**
     * Record successful ingestion
     */
    async recordSuccess(sourceId, articlesIngested) {
        await Source_1.default.findByIdAndUpdate(sourceId, {
            lastIngestion: new Date(),
            consecutiveFailures: 0,
            $inc: { totalArticlesIngested: articlesIngested },
        });
    }
    /**
     * Record failed ingestion
     */
    async recordFailure(sourceId, error) {
        const source = await Source_1.default.findByIdAndUpdate(sourceId, {
            lastFailure: new Date(),
            lastError: error,
            $inc: { consecutiveFailures: 1 },
        }, { new: true });
        // Auto-disable after 5 consecutive failures
        if (source && source.consecutiveFailures >= 5) {
            await Source_1.default.findByIdAndUpdate(sourceId, { enabled: false });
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
    async getSourceHealth() {
        const sources = await Source_1.default.find({});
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
    calculateHealthStatus(source) {
        if (!source.enabled)
            return 'unhealthy';
        if (source.consecutiveFailures >= 5)
            return 'unhealthy';
        if (source.consecutiveFailures >= 2)
            return 'degraded';
        return 'healthy';
    }
    /**
     * Re-enable a disabled source
     */
    async reEnableSource(sourceId) {
        await Source_1.default.findByIdAndUpdate(sourceId, {
            enabled: true,
            consecutiveFailures: 0,
        });
        logger.info('Source re-enabled', { sourceId });
    }
    /**
     * Get ingestion queue statistics
     */
    async getQueueStats() {
        return (0, ingestionWorker_1.getIngestionStats)();
    }
    /**
     * Trigger immediate ingestion for a source
     */
    async triggerIngestion(sourceId) {
        const source = await Source_1.default.findById(sourceId);
        if (!source)
            throw new Error('Source not found');
        const config = newsSources_1.FREE_RSS_SOURCES.find((s) => s.name === source.name);
        if (!config)
            throw new Error('Source configuration not found');
        const { triggerImmediateIngestion } = await Promise.resolve().then(() => __importStar(require('../jobs/ingestionWorker')));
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
exports.SourceManager = SourceManager;
exports.default = new SourceManager();
