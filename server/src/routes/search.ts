import express, { Request, Response } from 'express'
import { query, validationResult } from 'express-validator'
import SearchService from '../services/SearchService'

const router = express.Router()

// GET /api/search - Search articles
router.get(
  '/',
  [
    query('q').optional().isString(),
    query('category').optional().isString(),
    query('tags').optional().isString(),
    query('dateFrom').optional().isISO8601(),
    query('dateTo').optional().isISO8601(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const tags = req.query.tags 
        ? (req.query.tags as string).split(',').map(t => t.trim())
        : undefined

      const results = await SearchService.search({
        query: req.query.q as string,
        category: req.query.category as string,
        tags,
        dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
        dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      })

      res.json(results)
    } catch (error) {
      console.error('Search error:', error)
      res.status(500).json({ error: 'Search failed' })
    }
  }
)

// POST /api/search/reindex - Reindex all articles
router.post('/reindex', async (req: Request, res: Response) => {
  try {
    const count = await SearchService.indexAllArticles()
    res.json({ message: 'Reindexing complete', count })
  } catch (error) {
    console.error('Reindex error:', error)
    res.status(500).json({ error: 'Reindexing failed' })
  }
})

// GET /api/search/suggestions - Get search suggestions
router.get(
  '/suggestions',
  [query('q').isString().isLength({ min: 2 })],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const searchQuery = req.query.q as string
      const suggestions = await SearchService.getSuggestions(searchQuery)
      
      res.json({ suggestions })
    } catch (error) {
      console.error('Suggestions error:', error)
      res.status(500).json({ error: 'Failed to get suggestions' })
    }
  }
)

export default router
