"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const SearchService_1 = __importDefault(require("../services/SearchService"));
const router = express_1.default.Router();
// GET /api/search - Search articles
router.get('/', [
    (0, express_validator_1.query)('q').optional().isString(),
    (0, express_validator_1.query)('category').optional().isString(),
    (0, express_validator_1.query)('tags').optional().isString(),
    (0, express_validator_1.query)('dateFrom').optional().isISO8601(),
    (0, express_validator_1.query)('dateTo').optional().isISO8601(),
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).toInt(),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const tags = req.query.tags
            ? req.query.tags.split(',').map(t => t.trim())
            : undefined;
        const results = await SearchService_1.default.search({
            query: req.query.q,
            category: req.query.category,
            tags,
            dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom) : undefined,
            dateTo: req.query.dateTo ? new Date(req.query.dateTo) : undefined,
            page: req.query.page ? parseInt(req.query.page) : 1,
            limit: req.query.limit ? parseInt(req.query.limit) : 10,
        });
        res.json(results);
    }
    catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});
// POST /api/search/reindex - Reindex all articles
router.post('/reindex', async (req, res) => {
    try {
        const count = await SearchService_1.default.indexAllArticles();
        res.json({ message: 'Reindexing complete', count });
    }
    catch (error) {
        console.error('Reindex error:', error);
        res.status(500).json({ error: 'Reindexing failed' });
    }
});
// GET /api/search/suggestions - Get search suggestions
router.get('/suggestions', [(0, express_validator_1.query)('q').isString().isLength({ min: 2 })], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const searchQuery = req.query.q;
        const suggestions = await SearchService_1.default.getSuggestions(searchQuery);
        res.json({ suggestions });
    }
    catch (error) {
        console.error('Suggestions error:', error);
        res.status(500).json({ error: 'Failed to get suggestions' });
    }
});
exports.default = router;
