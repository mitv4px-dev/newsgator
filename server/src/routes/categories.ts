import express, { Request, Response } from 'express'
import { param, validationResult } from 'express-validator'
import Category from '../models/Category'
import Article from '../models/Article'

const router = express.Router()

// GET /api/categories - Get all categories
router.get('/', async (req: Request, res: Response) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean()
    res.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    res.status(500).json({ error: 'Failed to fetch categories' })
  }
})

// GET /api/categories/:slug - Get category by slug
router.get('/:slug', [param('slug').isString()], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const category = await Category.findOne({ slug: req.params.slug })

    if (!category) {
      return res.status(404).json({ error: 'Category not found' })
    }

    res.json(category)
  } catch (error) {
    console.error('Error fetching category:', error)
    res.status(500).json({ error: 'Failed to fetch category' })
  }
})

// GET /api/categories/:slug/articles - Get articles by category
router.get('/:slug/articles', [param('slug').isString()], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const slug = req.params.slug.toLowerCase()
    
    // Map slug to category name
    const categoryMap: { [key: string]: string } = {
      'technology': 'Technology',
      'business': 'Business', 
      'sports': 'Sports',
      'world': 'World News',
      'entertainment': 'Entertainment',
      'lifestyle': 'Lifestyle'
    }
    
    const categoryName = categoryMap[slug]
    
    if (!categoryName) {
      return res.status(404).json({ error: 'Category not found' })
    }

    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const articles = await Article.find({ category: categoryName })
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const total = await Article.countDocuments({ category: categoryName })

    res.json({ 
      articles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching category articles:', error)
    res.status(500).json({ error: 'Failed to fetch category articles' })
  }
})

export default router
