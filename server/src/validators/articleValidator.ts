import { body, ValidationChain } from 'express-validator'

export const createArticleValidation: ValidationChain[] = [
  body('title')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 10, max: 300 })
    .withMessage('Title must be between 10 and 300 characters'),

  body('content')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 100 })
    .withMessage('Content must be at least 100 characters'),

  body('summary')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Summary is required')
    .isLength({ min: 50, max: 500 })
    .withMessage('Summary must be between 50 and 500 characters'),

  body('excerpt')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Excerpt is required')
    .isLength({ min: 30, max: 200 })
    .withMessage('Excerpt must be between 30 and 200 characters'),

  body('author')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Author is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Author name must be between 2 and 100 characters'),

  body('source')
    .isObject()
    .withMessage('Source must be an object'),

  body('source.id')
    .isString()
    .notEmpty()
    .withMessage('Source ID is required'),

  body('source.name')
    .isString()
    .notEmpty()
    .withMessage('Source name is required'),

  body('source.domain')
    .isString()
    .notEmpty()
    .withMessage('Source domain is required'),

  body('source.reputation')
    .isInt({ min: 0, max: 100 })
    .withMessage('Source reputation must be between 0 and 100'),

  body('source.credibilityScore')
    .isInt({ min: 0, max: 100 })
    .withMessage('Source credibility score must be between 0 and 100'),

  body('category')
    .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
    .withMessage('Invalid category'),

  body('tags')
    .isArray({ min: 1 })
    .withMessage('At least one tag is required'),

  body('tags.*')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Tags must be non-empty strings'),

  body('trustScore')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Trust score must be between 0 and 100'),
]

export const updateArticleValidation: ValidationChain[] = [
  body('title')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 300 })
    .withMessage('Title must be between 10 and 300 characters'),

  body('content')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 100 })
    .withMessage('Content must be at least 100 characters'),

  body('summary')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 50, max: 500 })
    .withMessage('Summary must be between 50 and 500 characters'),

  body('category')
    .optional()
    .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
    .withMessage('Invalid category'),

  body('trustScore')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Trust score must be between 0 and 100'),
]
