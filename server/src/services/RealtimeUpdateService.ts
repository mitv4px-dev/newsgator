import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import Article from '../models/Article'
import { createLogger } from '../utils/logger'

const logger = createLogger('realtime-updates')

export interface UpdateEvent {
  type: 'new_article' | 'article_updated' | 'ingestion_started' | 'ingestion_completed' | 'stats_update'
  data: any
  timestamp: Date
}

export class RealtimeUpdateService {
  private io: SocketIOServer | null = null
  private connectedClients: Set<string> = new Set()

  /**
   * Initialize Socket.IO server
   */
  initialize(httpServer: HTTPServer): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    })

    this.setupEventHandlers()
    logger.info('Real-time update service initialized')
  }

  /**
   * Setup Socket.IO event handlers
   */
  private setupEventHandlers(): void {
    if (!this.io) return

    this.io.on('connection', (socket) => {
      this.connectedClients.add(socket.id)
      logger.info('Client connected', { socketId: socket.id, total: this.connectedClients.size })

      // Send initial stats
      this.sendInitialStats(socket.id)

      // Handle client subscriptions
      socket.on('subscribe', (data: { categories?: string[] }) => {
        if (data.categories) {
          data.categories.forEach(category => {
            socket.join(`category:${category}`)
          })
          logger.debug('Client subscribed to categories', { socketId: socket.id, categories: data.categories })
        }
      })

      socket.on('unsubscribe', (data: { categories?: string[] }) => {
        if (data.categories) {
          data.categories.forEach(category => {
            socket.leave(`category:${category}`)
          })
          logger.debug('Client unsubscribed from categories', { socketId: socket.id, categories: data.categories })
        }
      })

      socket.on('disconnect', () => {
        this.connectedClients.delete(socket.id)
        logger.info('Client disconnected', { socketId: socket.id, total: this.connectedClients.size })
      })
    })
  }

  /**
   * Send initial statistics to a client
   */
  private async sendInitialStats(socketId: string): Promise<void> {
    try {
      const [totalArticles, recentArticles, articlesWithImages] = await Promise.all([
        Article.countDocuments(),
        Article.countDocuments({
          publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        }),
        Article.countDocuments({
          'featuredImage.url': { $exists: true },
        }),
      ])

      this.emitToClient(socketId, 'stats_update', {
        totalArticles,
        recentArticles,
        articlesWithImages,
        imagePercentage: Math.round((articlesWithImages / totalArticles) * 100),
        timestamp: new Date(),
      })
    } catch (error) {
      logger.error('Failed to send initial stats', error as Error)
    }
  }

  /**
   * Broadcast new article to all connected clients
   */
  broadcastNewArticle(article: any): void {
    if (!this.io) return

    const event: UpdateEvent = {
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
    }

    // Broadcast to all clients
    this.io.emit('new_article', event)

    // Broadcast to category-specific rooms
    this.io.to(`category:${article.category}`).emit('category_update', event)

    logger.debug('Broadcasted new article', { articleId: article._id, category: article.category })
  }

  /**
   * Broadcast article update
   */
  broadcastArticleUpdate(article: any): void {
    if (!this.io) return

    const event: UpdateEvent = {
      type: 'article_updated',
      data: {
        id: article._id,
        title: article.title,
        category: article.category,
        trustScore: article.trustScore,
        views: article.views,
      },
      timestamp: new Date(),
    }

    this.io.emit('article_updated', event)
    logger.debug('Broadcasted article update', { articleId: article._id })
  }

  /**
   * Broadcast ingestion started event
   */
  broadcastIngestionStarted(priority: string, sourceCount: number): void {
    if (!this.io) return

    const event: UpdateEvent = {
      type: 'ingestion_started',
      data: {
        priority,
        sourceCount,
        message: `Starting ingestion of ${sourceCount} ${priority}-priority sources`,
      },
      timestamp: new Date(),
    }

    this.io.emit('ingestion_started', event)
    logger.debug('Broadcasted ingestion started', { priority, sourceCount })
  }

  /**
   * Broadcast ingestion completed event
   */
  broadcastIngestionCompleted(stats: {
    priority: string
    articlesAdded: number
    articlesFailed: number
    sourcesProcessed: number
    sourcesFailed: number
    processingTime: number
  }): void {
    if (!this.io) return

    const event: UpdateEvent = {
      type: 'ingestion_completed',
      data: stats,
      timestamp: new Date(),
    }

    this.io.emit('ingestion_completed', event)
    logger.debug('Broadcasted ingestion completed', stats)
  }

  /**
   * Broadcast statistics update
   */
  async broadcastStatsUpdate(): Promise<void> {
    if (!this.io) return

    try {
      const [totalArticles, recentArticles, articlesWithImages] = await Promise.all([
        Article.countDocuments(),
        Article.countDocuments({
          publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        }),
        Article.countDocuments({
          'featuredImage.url': { $exists: true },
        }),
      ])

      const event: UpdateEvent = {
        type: 'stats_update',
        data: {
          totalArticles,
          recentArticles,
          articlesWithImages,
          imagePercentage: Math.round((articlesWithImages / totalArticles) * 100),
        },
        timestamp: new Date(),
      }

      this.io.emit('stats_update', event)
      logger.debug('Broadcasted stats update', event.data)
    } catch (error) {
      logger.error('Failed to broadcast stats update', error as Error)
    }
  }

  /**
   * Emit event to specific client
   */
  private emitToClient(socketId: string, event: string, data: any): void {
    if (!this.io) return
    this.io.to(socketId).emit(event, data)
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount(): number {
    return this.connectedClients.size
  }

  /**
   * Get Socket.IO instance
   */
  getIO(): SocketIOServer | null {
    return this.io
  }
}

export default new RealtimeUpdateService()
