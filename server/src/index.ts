import express from 'express'
import { createServer } from 'http'
import cors from 'cors'
import { connectDatabase } from './config/database'
import { config, validateConfig } from './config/env'
import { createLogger } from './utils/logger'
import { rateLimiter, authRateLimiter, searchRateLimiter } from './middleware/rateLimiter'
import { securityHeaders, sanitizeBody, requestLogger, errorHandler } from './middleware/security'
import { initializeQueues, closeQueues } from './jobs/queues'
import healthRoutes from './routes/health'
import articleRoutes from './routes/articles'
import categoryRoutes from './routes/categories'
import ingestionRoutes from './routes/ingestion'
import searchRoutes from './routes/search'
import recommendationRoutes from './routes/recommendations'
import trustRoutes from './routes/trust'
import authRoutes from './routes/auth'
import preferencesRoutes from './routes/preferences'
import communityRoutes from './routes/community'
import adminSourcesRoutes from './routes/admin/sources'
import adminAutoRefreshRoutes from './routes/admin/autoRefresh'
import contentRoutes from './routes/content'
import paywallRoutes from './routes/paywall'
import SearchService from './services/SearchService'
import SourceManager from './services/SourceManager'
import AutoRefreshService from './services/AutoRefreshService'
import RealtimeUpdateService from './services/RealtimeUpdateService'

const logger = createLogger('server')

const app = express()
const httpServer = createServer(app)
const PORT = config.PORT

// Security middleware (first)
app.use(securityHeaders)

// CORS configuration
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Input sanitization
app.use(sanitizeBody)

// Request logging
app.use(requestLogger)

// Global rate limiting
app.use(rateLimiter())

// Health routes (no rate limiting)
app.use('/health', healthRoutes)

// API Routes with appropriate rate limiting
app.use('/api/articles', articleRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/ingestion', ingestionRoutes)
app.use('/api/search', searchRateLimiter, searchRoutes)
app.use('/api/recommendations', recommendationRoutes)
app.use('/api/trust', trustRoutes)
app.use('/api/auth', authRateLimiter, authRoutes)
app.use('/api/preferences', preferencesRoutes)
app.use('/api/community', communityRoutes)

// Admin routes (TODO: add admin authentication middleware)
app.use('/api/admin/sources', adminSourcesRoutes)
app.use('/api/admin/auto-refresh', adminAutoRefreshRoutes)

// Content aggregation routes
app.use('/api/content', contentRoutes)

// Paywall bypass routes (TESTING ONLY - See PAYWALL_BYPASS_GUIDE.md)
app.use('/api/paywall', paywallRoutes)

// Error handling middleware (last)
app.use(errorHandler)

// Start server
const startServer = async (): Promise<void> => {
  try {
    // Validate configuration
    validateConfig()
    logger.info('Configuration validated', { env: config.NODE_ENV })
    
    // Connect to database
    await connectDatabase()
    logger.info('Database connected')
    
    // Initialize job queues (skip if Redis not available)
    try {
      initializeQueues()
      logger.info('Job queues initialized')
    } catch (error) {
      logger.warn('Job queues not available, continuing without background jobs', error as Error)
    }
    
    // Initialize search index (skip if Elasticsearch not available)
    try {
      await SearchService.initializeIndex()
      logger.info('Search index initialized')
    } catch (error) {
      logger.warn('Search index not available, continuing with basic search', error as Error)
    }
    
    // Initialize news sources
    await SourceManager.initializeSources()
    logger.info('News sources initialized')
    
    // Initialize real-time update service
    RealtimeUpdateService.initialize(httpServer)
    logger.info('Real-time update service initialized')
    
    // Start auto-refresh service for continuous updates
    AutoRefreshService.start()
    logger.info('Auto-refresh service started')
    
    // Schedule ingestion jobs (only in production or if explicitly enabled)
    if (config.NODE_ENV === 'production' || process.env.ENABLE_SCHEDULED_INGESTION === 'true') {
      await SourceManager.scheduleAllSources()
      logger.info('Ingestion jobs scheduled')
    }
    
    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`, {
        port: PORT,
        env: config.NODE_ENV,
        cors: config.CORS_ORIGIN,
        websocket: 'enabled',
      })
    })
  } catch (error) {
    logger.error('Failed to start server', error as Error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully')
  try {
    AutoRefreshService.stop()
    await closeQueues()
  } catch (error) {
    logger.warn('Error during shutdown', error as Error)
  }
  process.exit(0)
})

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully')
  try {
    AutoRefreshService.stop()
    await closeQueues()
  } catch (error) {
    logger.warn('Error during shutdown', error as Error)
  }
  process.exit(0)
})

startServer()

export default app
