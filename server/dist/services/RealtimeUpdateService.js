"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeUpdateService = void 0;
const socket_io_1 = require("socket.io");
const Article_1 = __importDefault(require("../models/Article"));
const logger_1 = require("../utils/logger");
const logger = (0, logger_1.createLogger)('realtime-updates');
class RealtimeUpdateService {
    constructor() {
        this.io = null;
        this.connectedClients = new Set();
    }
    /**
     * Initialize Socket.IO server
     */
    initialize(httpServer) {
        this.io = new socket_io_1.Server(httpServer, {
            cors: {
                origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
                methods: ['GET', 'POST'],
                credentials: true,
            },
            transports: ['websocket', 'polling'],
        });
        this.setupEventHandlers();
        logger.info('Real-time update service initialized');
    }
    /**
     * Setup Socket.IO event handlers
     */
    setupEventHandlers() {
        if (!this.io)
            return;
        this.io.on('connection', (socket) => {
            this.connectedClients.add(socket.id);
            logger.info('Client connected', { socketId: socket.id, total: this.connectedClients.size });
            // Send initial stats
            this.sendInitialStats(socket.id);
            // Handle client subscriptions
            socket.on('subscribe', (data) => {
                if (data.categories) {
                    data.categories.forEach(category => {
                        socket.join(`category:${category}`);
                    });
                    logger.debug('Client subscribed to categories', { socketId: socket.id, categories: data.categories });
                }
            });
            socket.on('unsubscribe', (data) => {
                if (data.categories) {
                    data.categories.forEach(category => {
                        socket.leave(`category:${category}`);
                    });
                    logger.debug('Client unsubscribed from categories', { socketId: socket.id, categories: data.categories });
                }
            });
            socket.on('disconnect', () => {
                this.connectedClients.delete(socket.id);
                logger.info('Client disconnected', { socketId: socket.id, total: this.connectedClients.size });
            });
        });
    }
    /**
     * Send initial statistics to a client
     */
    async sendInitialStats(socketId) {
        try {
            const [totalArticles, recentArticles, articlesWithImages] = await Promise.all([
                Article_1.default.countDocuments(),
                Article_1.default.countDocuments({
                    publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
                }),
                Article_1.default.countDocuments({
                    'featuredImage.url': { $exists: true },
                }),
            ]);
            this.emitToClient(socketId, 'stats_update', {
                totalArticles,
                recentArticles,
                articlesWithImages,
                imagePercentage: Math.round((articlesWithImages / totalArticles) * 100),
                timestamp: new Date(),
            });
        }
        catch (error) {
            logger.error('Failed to send initial stats', error);
        }
    }
    /**
     * Broadcast new article to all connected clients
     */
    broadcastNewArticle(article) {
        if (!this.io)
            return;
        const event = {
            type: 'new_article',
            data: {
                id: article._id,
                title: article.title,
                category: article.category,
                source: article.source,
                publishedAt: article.publishedAt,
                imageUrl: article.featuredImage?.url || article.imageUrl,
                trustScore: article.trustScore,
            },
            timestamp: new Date(),
        };
        // Broadcast to all clients
        this.io.emit('new_article', event);
        // Broadcast to category-specific rooms
        this.io.to(`category:${article.category}`).emit('category_update', event);
        logger.debug('Broadcasted new article', { articleId: article._id, category: article.category });
    }
    /**
     * Broadcast article update
     */
    broadcastArticleUpdate(article) {
        if (!this.io)
            return;
        const event = {
            type: 'article_updated',
            data: {
                id: article._id,
                title: article.title,
                category: article.category,
                trustScore: article.trustScore,
                views: article.views,
            },
            timestamp: new Date(),
        };
        this.io.emit('article_updated', event);
        logger.debug('Broadcasted article update', { articleId: article._id });
    }
    /**
     * Broadcast ingestion started event
     */
    broadcastIngestionStarted(priority, sourceCount) {
        if (!this.io)
            return;
        const event = {
            type: 'ingestion_started',
            data: {
                priority,
                sourceCount,
                message: `Starting ingestion of ${sourceCount} ${priority}-priority sources`,
            },
            timestamp: new Date(),
        };
        this.io.emit('ingestion_started', event);
        logger.debug('Broadcasted ingestion started', { priority, sourceCount });
    }
    /**
     * Broadcast ingestion completed event
     */
    broadcastIngestionCompleted(stats) {
        if (!this.io)
            return;
        const event = {
            type: 'ingestion_completed',
            data: stats,
            timestamp: new Date(),
        };
        this.io.emit('ingestion_completed', event);
        logger.debug('Broadcasted ingestion completed', stats);
    }
    /**
     * Broadcast statistics update
     */
    async broadcastStatsUpdate() {
        if (!this.io)
            return;
        try {
            const [totalArticles, recentArticles, articlesWithImages] = await Promise.all([
                Article_1.default.countDocuments(),
                Article_1.default.countDocuments({
                    publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
                }),
                Article_1.default.countDocuments({
                    'featuredImage.url': { $exists: true },
                }),
            ]);
            const event = {
                type: 'stats_update',
                data: {
                    totalArticles,
                    recentArticles,
                    articlesWithImages,
                    imagePercentage: Math.round((articlesWithImages / totalArticles) * 100),
                },
                timestamp: new Date(),
            };
            this.io.emit('stats_update', event);
            logger.debug('Broadcasted stats update', event.data);
        }
        catch (error) {
            logger.error('Failed to broadcast stats update', error);
        }
    }
    /**
     * Emit event to specific client
     */
    emitToClient(socketId, event, data) {
        if (!this.io)
            return;
        this.io.to(socketId).emit(event, data);
    }
    /**
     * Get connected clients count
     */
    getConnectedClientsCount() {
        return this.connectedClients.size;
    }
    /**
     * Get Socket.IO instance
     */
    getIO() {
        return this.io;
    }
}
exports.RealtimeUpdateService = RealtimeUpdateService;
exports.default = new RealtimeUpdateService();
