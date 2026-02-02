"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateArticleValidation = exports.createArticleValidation = void 0;
const express_validator_1 = require("express-validator");
exports.createArticleValidation = [
    (0, express_validator_1.body)('title')
        .isString()
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 10, max: 300 })
        .withMessage('Title must be between 10 and 300 characters'),
    (0, express_validator_1.body)('content')
        .isString()
        .trim()
        .notEmpty()
        .withMessage('Content is required')
        .isLength({ min: 100 })
        .withMessage('Content must be at least 100 characters'),
    (0, express_validator_1.body)('summary')
        .isString()
        .trim()
        .notEmpty()
        .withMessage('Summary is required')
        .isLength({ min: 50, max: 500 })
        .withMessage('Summary must be between 50 and 500 characters'),
    (0, express_validator_1.body)('excerpt')
        .isString()
        .trim()
        .notEmpty()
        .withMessage('Excerpt is required')
        .isLength({ min: 30, max: 200 })
        .withMessage('Excerpt must be between 30 and 200 characters'),
    (0, express_validator_1.body)('author')
        .isString()
        .trim()
        .notEmpty()
        .withMessage('Author is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Author name must be between 2 and 100 characters'),
    (0, express_validator_1.body)('source')
        .isObject()
        .withMessage('Source must be an object'),
    (0, express_validator_1.body)('source.id')
        .isString()
        .notEmpty()
        .withMessage('Source ID is required'),
    (0, express_validator_1.body)('source.name')
        .isString()
        .notEmpty()
        .withMessage('Source name is required'),
    (0, express_validator_1.body)('source.domain')
        .isString()
        .notEmpty()
        .withMessage('Source domain is required'),
    (0, express_validator_1.body)('source.reputation')
        .isInt({ min: 0, max: 100 })
        .withMessage('Source reputation must be between 0 and 100'),
    (0, express_validator_1.body)('source.credibilityScore')
        .isInt({ min: 0, max: 100 })
        .withMessage('Source credibility score must be between 0 and 100'),
    (0, express_validator_1.body)('category')
        .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
        .withMessage('Invalid category'),
    (0, express_validator_1.body)('tags')
        .isArray({ min: 1 })
        .withMessage('At least one tag is required'),
    (0, express_validator_1.body)('tags.*')
        .isString()
        .trim()
        .notEmpty()
        .withMessage('Tags must be non-empty strings'),
    (0, express_validator_1.body)('trustScore')
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage('Trust score must be between 0 and 100'),
];
exports.updateArticleValidation = [
    (0, express_validator_1.body)('title')
        .optional()
        .isString()
        .trim()
        .isLength({ min: 10, max: 300 })
        .withMessage('Title must be between 10 and 300 characters'),
    (0, express_validator_1.body)('content')
        .optional()
        .isString()
        .trim()
        .isLength({ min: 100 })
        .withMessage('Content must be at least 100 characters'),
    (0, express_validator_1.body)('summary')
        .optional()
        .isString()
        .trim()
        .isLength({ min: 50, max: 500 })
        .withMessage('Summary must be between 50 and 500 characters'),
    (0, express_validator_1.body)('category')
        .optional()
        .isIn(['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'])
        .withMessage('Invalid category'),
    (0, express_validator_1.body)('trustScore')
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage('Trust score must be between 0 and 100'),
];
