import express, { Request, Response } from 'express'
import { query, param, validationResult } from 'express-validator'
import Article from '../models/Article'
import { createArticleValidation, updateArticleValidation } from '../validators/articleValidator'

const router = express.Router()

// Cache middleware for frequently accessed endpoints
const cache = (duration: number) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.set('Cache-Control', `public, max-age=${duration}`)
    next()
  }
}

// GET /api/articles - Get all articles with pagination and filtering
router.get(
  '/',
  cache(60), // Cache for 1 minute
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('category').optional().isString(),
    query('tag').optional().isString(),
    query('sort').optional().isIn(['publishedAt', 'views', 'trustScore', 'title']),
    query('order').optional().isIn(['asc', 'desc']),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 10
      const skip = (page - 1) * limit
      const sort = req.query.sort as string || 'publishedAt'
      const order = req.query.order as string || 'desc'

      const filter: any = {}
      if (req.query.category) {
        filter.category = req.query.category
      }
      if (req.query.tag) {
        filter.tags = req.query.tag
      }

      // Build sort object
      const sortObj: any = {}
      sortObj[sort] = order === 'desc' ? -1 : 1

      // Use aggregation for better performance with large datasets
      const pipeline = [
        { $match: filter },
        { $sort: sortObj },
        { $skip: skip },
        { $limit: limit },
        {
          $project: {
            _id: 1,
            slug: 1,
            title: 1,
            excerpt: 1,
            summary: 1,
            author: 1,
            category: 1,
            publishedAt: 1,
            updatedAt: 1,
            source: 1,
            tags: 1,
            featuredImage: 1,
            imageUrl: 1,
            trustScore: 1,
            views: 1,
            shares: 1,
            comments: 1,
            reactions: 1,
            factCheckStatus: 1,
            confirmationCount: 1
          }
        }
      ]

      const [articles, totalResult] = await Promise.all([
        Article.aggregate(pipeline),
        Article.countDocuments(filter)
      ])

      res.json({
        articles,
        pagination: {
          page,
          limit,
          total: totalResult,
          pages: Math.ceil(totalResult / limit),
        },
        meta: {
          sort,
          order,
          filters: filter
        }
      })
    } catch (error) {
      console.error('Error fetching articles:', error)
      res.status(500).json({ error: 'Failed to fetch articles' })
    }
  }
)

// GET /api/articles/trending - Get trending articles
router.get('/trending', cache(300), async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10
    
    // Get articles with high engagement in the last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    
    const trendingArticles = await Article.aggregate([
      {
        $match: {
          publishedAt: { $gte: oneDayAgo }
        }
      },
      {
        $addFields: {
          engagementScore: {
            $add: [
              { $multiply: ['$views', 1] },
              { $multiply: ['$shares', 3] },
              { $multiply: ['$comments', 5] },
              { $multiply: ['$reactions.like', 2] },
              { $multiply: ['$trustScore', 0.1] }
            ]
          }
        }
      },
      { $sort: { engagementScore: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          slug: 1,
          title: 1,
          excerpt: 1,
          category: 1,
          publishedAt: 1,
          source: 1,
          featuredImage: 1,
          imageUrl: 1,
          trustScore: 1,
          views: 1,
          shares: 1,
          engagementScore: 1
        }
      }
    ])

    res.json({
      articles: trendingArticles,
      meta: {
        type: 'trending',
        timeframe: '24h',
        count: trendingArticles.length
      }
    })
  } catch (error) {
    console.error('Error fetching trending articles:', error)
    res.status(500).json({ error: 'Failed to fetch trending articles' })
  }
})

// GET /api/articles/:slug - Get single article by slug
router.get('/:slug', cache(300), [param('slug').isString()], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const article = await Article.findOne({ slug: req.params.slug })

    if (!article) {
      return res.status(404).json({ error: 'Article not found' })
    }

    // Increment view count asynchronously (don't wait for it)
    Article.updateOne(
      { slug: req.params.slug },
      { $inc: { views: 1 } }
    ).exec().catch(err => console.error('Error updating view count:', err))

    // Get related articles
    const relatedArticles = await Article.find({
      $and: [
        { slug: { $ne: req.params.slug } },
        {
          $or: [
            { category: article.category },
            { tags: { $in: article.tags } }
          ]
        }
      ]
    })
    .sort({ publishedAt: -1 })
    .limit(5)
    .select('slug title category publishedAt source trustScore featuredImage imageUrl')
    .lean()

    res.json({
      article,
      related: relatedArticles
    })
  } catch (error) {
    console.error('Error fetching article:', error)
    res.status(500).json({ error: 'Failed to fetch article' })
  }
})

// POST /api/articles - Create new article
router.post('/', createArticleValidation, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    // Generate slug from title
    const slug = req.body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    // Check if slug already exists
    const existingArticle = await Article.findOne({ slug })
    if (existingArticle) {
      return res.status(409).json({ error: 'Article with this title already exists' })
    }

    const article = new Article({
      ...req.body,
      slug,
      publishedAt: new Date(),
    })

    await article.save()

    res.status(201).json(article)
  } catch (error) {
    console.error('Error creating article:', error)
    res.status(500).json({ error: 'Failed to create article' })
  }
})

// PUT /api/articles/:slug - Update article
router.put('/:slug', [param('slug').isString(), ...updateArticleValidation], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const article = await Article.findOneAndUpdate(
      { slug: req.params.slug },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    )

    if (!article) {
      return res.status(404).json({ error: 'Article not found' })
    }

    res.json(article)
  } catch (error) {
    console.error('Error updating article:', error)
    res.status(500).json({ error: 'Failed to update article' })
  }
})

// DELETE /api/articles/:slug - Delete article
router.delete('/:slug', [param('slug').isString()], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const article = await Article.findOneAndDelete({ slug: req.params.slug })

    if (!article) {
      return res.status(404).json({ error: 'Article not found' })
    }

    res.json({ message: 'Article deleted successfully' })
  } catch (error) {
    console.error('Error deleting article:', error)
    res.status(500).json({ error: 'Failed to delete article' })
  }
})

export default router
