"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const cors_1 = __importDefault(require("cors"));
const database_1 = require("./config/database");
const env_1 = require("./config/env");
const logger_1 = require("./utils/logger");
const rateLimiter_1 = require("./middleware/rateLimiter");
const security_1 = require("./middleware/security");
const queues_1 = require("./jobs/queues");
const health_1 = __importDefault(require("./routes/health"));
const articles_1 = __importDefault(require("./routes/articles"));
const categories_1 = __importDefault(require("./routes/categories"));
const ingestion_1 = __importDefault(require("./routes/ingestion"));
const search_1 = __importDefault(require("./routes/search"));
const recommendations_1 = __importDefault(require("./routes/recommendations"));
const trust_1 = __importDefault(require("./routes/trust"));
const auth_1 = __importDefault(require("./routes/auth"));
const preferences_1 = __importDefault(require("./routes/preferences"));
const community_1 = __importDefault(require("./routes/community"));
const sources_1 = __importDefault(require("./routes/admin/sources"));
const autoRefresh_1 = __importDefault(require("./routes/admin/autoRefresh"));
const content_1 = __importDefault(require("./routes/content"));
const paywall_1 = __importDefault(require("./routes/paywall"));
const SearchService_1 = __importDefault(require("./services/SearchService"));
const SourceManager_1 = __importDefault(require("./services/SourceManager"));
const AutoRefreshService_1 = __importDefault(require("./services/AutoRefreshService"));
const RealtimeUpdateService_1 = __importDefault(require("./services/RealtimeUpdateService"));
const logger = (0, logger_1.createLogger)('server');
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const PORT = env_1.config.PORT;
// Security middleware (first)
app.use(security_1.securityHeaders);
// CORS configuration
app.use((0, cors_1.default)({
    origin: env_1.config.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
// Body parsing
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Input sanitization
app.use(security_1.sanitizeBody);
// Request logging
app.use(security_1.requestLogger);
// Global rate limiting
app.use((0, rateLimiter_1.rateLimiter)());
// Health routes (no rate limiting)
app.use('/health', health_1.default);
// API Routes with appropriate rate limiting
app.use('/api/articles', articles_1.default);
app.use('/api/categories', categories_1.default);
app.use('/api/ingestion', ingestion_1.default);
app.use('/api/search', rateLimiter_1.searchRateLimiter, search_1.default);
app.use('/api/recommendations', recommendations_1.default);
app.use('/api/trust', trust_1.default);
app.use('/api/auth', rateLimiter_1.authRateLimiter, auth_1.default);
app.use('/api/preferences', preferences_1.default);
app.use('/api/community', community_1.default);
// Admin routes (TODO: add admin authentication middleware)
app.use('/api/admin/sources', sources_1.default);
app.use('/api/admin/auto-refresh', autoRefresh_1.default);
// Content aggregation routes
app.use('/api/content', content_1.default);
// Paywall bypass routes (TESTING ONLY - See PAYWALL_BYPASS_GUIDE.md)
app.use('/api/paywall', paywall_1.default);
// Error handling middleware (last)
app.use(security_1.errorHandler);
// Start server
const startServer = async () => {
    try {
        // Validate configuration
        (0, env_1.validateConfig)();
        logger.info('Configuration validated', { env: env_1.config.NODE_ENV });
        // Connect to database
        await (0, database_1.connectDatabase)();
        logger.info('Database connected');
        // Initialize job queues (skip if Redis not available)
        try {
            (0, queues_1.initializeQueues)();
            logger.info('Job queues initialized');
        }
        catch (error) {
            logger.warn('Job queues not available, continuing without background jobs', error);
        }
        // Initialize search index (skip if Elasticsearch not available)
        try {
            await SearchService_1.default.initializeIndex();
            logger.info('Search index initialized');
        }
        catch (error) {
            logger.warn('Search index not available, continuing with basic search', error);
        }
        // Initialize news sources
        await SourceManager_1.default.initializeSources();
        logger.info('News sources initialized');
        // Initialize real-time update service
        RealtimeUpdateService_1.default.initialize(httpServer);
        logger.info('Real-time update service initialized');
        // Start auto-refresh service for continuous updates
        AutoRefreshService_1.default.start();
        logger.info('Auto-refresh service started');
        // Schedule ingestion jobs (only in production or if explicitly enabled)
        if (env_1.config.NODE_ENV === 'production' || process.env.ENABLE_SCHEDULED_INGESTION === 'true') {
            await SourceManager_1.default.scheduleAllSources();
            logger.info('Ingestion jobs scheduled');
        }
        httpServer.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`, {
                port: PORT,
                env: env_1.config.NODE_ENV,
                cors: env_1.config.CORS_ORIGIN,
                websocket: 'enabled',
            });
        });
    }
    catch (error) {
        logger.error('Failed to start server', error);
        process.exit(1);
    }
};
// Graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, shutting down gracefully');
    try {
        AutoRefreshService_1.default.stop();
        await (0, queues_1.closeQueues)();
    }
    catch (error) {
        logger.warn('Error during shutdown', error);
    }
    process.exit(0);
});
process.on('SIGINT', async () => {
    logger.info('SIGINT received, shutting down gracefully');
    try {
        AutoRefreshService_1.default.stop();
        await (0, queues_1.closeQueues)();
    }
    catch (error) {
        logger.warn('Error during shutdown', error);
    }
    process.exit(0);
});
startServer();
exports.default = app;
