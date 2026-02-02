import express, { Request, Response } from 'express'
import { body, validationResult } from 'express-validator'
import RSSIngestionService from '../services/RSSIngestionService'
import IngestionScheduler from '../services/IngestionScheduler'
import { getNewsAPIService } from '../services/NewsAPIService'

const router = express.Router()

// POST /api/ingestion/rss - Manually trigger RSS feed ingestion
router.post(
  '/rss',
  [
    body('url').isURL().withMessage('Valid URL is required'),
    body('sourceId').isString().notEmpty().withMessage('Source ID is required'),
    body('sourceName').isString().notEmpty().withMessage('Source name is required'),
    body('category')
      .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
      .withMessage('Invalid category'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const result = await RSSIngestionService.ingestFeed({
        url: req.body.url,
        sourceId: req.body.sourceId,
        sourceName: req.body.sourceName,
        category: req.body.category,
      })

      res.json({
        message: 'RSS ingestion completed',
        result,
      })
    } catch (error) {
      console.error('RSS ingestion error:', error)
      res.status(500).json({ error: 'Failed to ingest RSS feed' })
    }
  }
)

// POST /api/ingestion/newsapi - Fetch articles from NewsAPI
router.post(
  '/newsapi',
  [
    body('category')
      .optional()
      .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
      .withMessage('Invalid category'),
    body('country').optional().isString(),
    body('query').optional().isString(),
    body('pageSize').optional().isInt({ min: 1, max: 100 }),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const newsAPI = getNewsAPIService()
      const result = await newsAPI.fetchArticles({
        category: req.body.category,
        country: req.body.country,
        query: req.body.query,
        pageSize: req.body.pageSize,
      })

      res.json({
        message: 'NewsAPI ingestion completed',
        result,
        remainingQuota: newsAPI.getRemainingQuota(),
      })
    } catch (error) {
      console.error('NewsAPI ingestion error:', error)
      res.status(500).json({ error: 'Failed to fetch from NewsAPI' })
    }
  }
)

// POST /api/ingestion/schedule - Schedule RSS feed ingestion
router.post(
  '/schedule',
  [
    body('url').isURL().withMessage('Valid URL is required'),
    body('sourceId').isString().notEmpty().withMessage('Source ID is required'),
    body('sourceName').isString().notEmpty().withMessage('Source name is required'),
    body('category')
      .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
      .withMessage('Invalid category'),
    body('schedule').isString().notEmpty().withMessage('Cron schedule is required'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      IngestionScheduler.scheduleFeed({
        url: req.body.url,
        sourceId: req.body.sourceId,
        sourceName: req.body.sourceName,
        category: req.body.category,
        schedule: req.body.schedule,
      })

      res.json({
        message: 'Feed scheduled successfully',
        schedule: req.body.schedule,
      })
    } catch (error) {
      console.error('Schedule error:', error)
      res.status(500).json({ error: 'Failed to schedule feed' })
    }
  }
)

// GET /api/ingestion/schedules - Get active schedules
router.get('/schedules', (req: Request, res: Response) => {
  try {
    const schedules = IngestionScheduler.getActiveSchedules()
    res.json({ schedules })
  } catch (error) {
    console.error('Error fetching schedules:', error)
    res.status(500).json({ error: 'Failed to fetch schedules' })
  }
})

// GET /api/ingestion/quota - Get NewsAPI quota
router.get('/quota', (req: Request, res: Response) => {
  try {
    const newsAPI = getNewsAPIService()
    res.json({
      remaining: newsAPI.getRemainingQuota(),
    })
  } catch (error) {
    console.error('Error fetching quota:', error)
    res.status(500).json({ error: 'Failed to fetch quota' })
  }
})

// DELETE /api/ingestion/schedule - Stop a scheduled feed
router.delete(
  '/schedule',
  [
    body('sourceId').isString().notEmpty().withMessage('Source ID is required'),
    body('url').isURL().withMessage('Valid URL is required'),
  ],
  (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      IngestionScheduler.stopFeed(req.body.sourceId, req.body.url)

      res.json({ message: 'Schedule stopped successfully' })
    } catch (error) {
      console.error('Error stopping schedule:', error)
      res.status(500).json({ error: 'Failed to stop schedule' })
    }
  }
)

export default router
