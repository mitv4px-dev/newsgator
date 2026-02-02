"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const Category_1 = __importDefault(require("../models/Category"));
const Article_1 = __importDefault(require("../models/Article"));
const router = express_1.default.Router();
// GET /api/categories - Get all categories
router.get('/', async (req, res) => {
    try {
        const categories = await Category_1.default.find().sort({ name: 1 }).lean();
        res.json(categories);
    }
    catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});
// GET /api/categories/:slug - Get category by slug
router.get('/:slug', [(0, express_validator_1.param)('slug').isString()], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const category = await Category_1.default.findOne({ slug: req.params.slug });
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json(category);
    }
    catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ error: 'Failed to fetch category' });
    }
});
// GET /api/categories/:slug/articles - Get articles by category
router.get('/:slug/articles', [(0, express_validator_1.param)('slug').isString()], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const slug = req.params.slug.toLowerCase();
        // Map slug to category name
        const categoryMap = {
            'technology': 'Technology',
            'business': 'Business',
            'sports': 'Sports',
            'world': 'World News',
            'entertainment': 'Entertainment',
            'lifestyle': 'Lifestyle'
        };
        const categoryName = categoryMap[slug];
        if (!categoryName) {
            return res.status(404).json({ error: 'Category not found' });
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const articles = await Article_1.default.find({ category: categoryName })
            .sort({ publishedAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
        const total = await Article_1.default.countDocuments({ category: categoryName });
        res.json({
            articles,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        console.error('Error fetching category articles:', error);
        res.status(500).json({ error: 'Failed to fetch category articles' });
    }
});
exports.default = router;
