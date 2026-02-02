"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchService = void 0;
const elasticsearch_1 = require("@elastic/elasticsearch");
const Article_1 = __importDefault(require("../models/Article"));
class SearchService {
    constructor() {
        this.indexName = 'articles';
        this.client = new elasticsearch_1.Client({
            node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
        });
    }
    /**
     * Initialize Elasticsearch index
     */
    async initializeIndex() {
        try {
            const indexExists = await this.client.indices.exists({
                index: this.indexName,
            });
            if (!indexExists) {
                await this.client.indices.create({
                    index: this.indexName,
                    body: {
                        mappings: {
                            properties: {
                                title: { type: 'text', analyzer: 'standard' },
                                content: { type: 'text', analyzer: 'standard' },
                                summary: { type: 'text' },
                                excerpt: { type: 'text' },
                                author: { type: 'keyword' },
                                category: { type: 'keyword' },
                                tags: { type: 'keyword' },
                                publishedAt: { type: 'date' },
                                trustScore: { type: 'integer' },
                                slug: { type: 'keyword' },
                                'source.name': { type: 'keyword' },
                                'source.domain': { type: 'keyword' },
                            },
                        },
                    },
                });
                console.log('Elasticsearch index created');
            }
        }
        catch (error) {
            console.error('Error initializing Elasticsearch index:', error);
            throw error;
        }
    }
    /**
     * Index an article
     */
    async indexArticle(article) {
        try {
            await this.client.index({
                index: this.indexName,
                id: article._id.toString(),
                document: {
                    title: article.title,
                    content: article.content,
                    summary: article.summary,
                    excerpt: article.excerpt,
                    author: article.author,
                    category: article.category,
                    tags: article.tags,
                    publishedAt: article.publishedAt,
                    trustScore: article.trustScore,
                    slug: article.slug,
                    source: {
                        name: article.source.name,
                        domain: article.source.domain,
                    },
                },
            });
        }
        catch (error) {
            console.error('Error indexing article:', error);
            throw error;
        }
    }
    /**
     * Search articles
     */
    async search(params) {
        const page = params.page || 1;
        const limit = params.limit || 10;
        const from = (page - 1) * limit;
        try {
            const must = [];
            // Full-text search
            if (params.query) {
                must.push({
                    multi_match: {
                        query: params.query,
                        fields: ['title^3', 'content', 'summary^2', 'excerpt'],
                        type: 'best_fields',
                        fuzziness: 'AUTO',
                    },
                });
            }
            // Category filter
            if (params.category) {
                must.push({
                    term: { category: params.category },
                });
            }
            // Tags filter
            if (params.tags && params.tags.length > 0) {
                must.push({
                    terms: { tags: params.tags },
                });
            }
            // Date range filter
            if (params.dateFrom || params.dateTo) {
                const range = {};
                if (params.dateFrom)
                    range.gte = params.dateFrom;
                if (params.dateTo)
                    range.lte = params.dateTo;
                must.push({
                    range: { publishedAt: range },
                });
            }
            const response = await this.client.search({
                index: this.indexName,
                body: {
                    query: {
                        bool: {
                            must: must.length > 0 ? must : [{ match_all: {} }],
                        },
                    },
                    sort: [
                        { _score: { order: 'desc' } },
                        { publishedAt: { order: 'desc' } },
                    ],
                    from,
                    size: limit,
                },
            });
            const hits = response.hits.hits;
            const total = typeof response.hits.total === 'number'
                ? response.hits.total
                : response.hits.total?.value || 0;
            const articles = hits.map((hit) => ({
                ...hit._source,
                _id: hit._id,
                _score: hit._score,
            }));
            return {
                articles,
                total,
                page,
                pages: Math.ceil(total / limit),
            };
        }
        catch (error) {
            console.error('Error searching articles:', error);
            throw error;
        }
    }
    /**
     * Index all articles from MongoDB
     */
    async indexAllArticles() {
        try {
            const articles = await Article_1.default.find().lean();
            let indexed = 0;
            for (const article of articles) {
                await this.indexArticle(article);
                indexed++;
            }
            console.log(`Indexed ${indexed} articles`);
            return indexed;
        }
        catch (error) {
            console.error('Error indexing all articles:', error);
            throw error;
        }
    }
    /**
     * Delete article from index
     */
    async deleteArticle(articleId) {
        try {
            await this.client.delete({
                index: this.indexName,
                id: articleId,
            });
        }
        catch (error) {
            console.error('Error deleting article from index:', error);
            throw error;
        }
    }
    /**
     * Update article in index
     */
    async updateArticle(article) {
        try {
            await this.client.update({
                index: this.indexName,
                id: article._id.toString(),
                doc: {
                    title: article.title,
                    content: article.content,
                    summary: article.summary,
                    excerpt: article.excerpt,
                    author: article.author,
                    category: article.category,
                    tags: article.tags,
                    publishedAt: article.publishedAt,
                    trustScore: article.trustScore,
                    slug: article.slug,
                    source: {
                        name: article.source.name,
                        domain: article.source.domain,
                    },
                },
            });
        }
        catch (error) {
            console.error('Error updating article in index:', error);
            throw error;
        }
    }
    /**
     * Get search suggestions based on partial query
     */
    async getSuggestions(query) {
        try {
            const response = await this.client.search({
                index: this.indexName,
                body: {
                    query: {
                        bool: {
                            should: [
                                {
                                    match_phrase_prefix: {
                                        title: {
                                            query: query,
                                            max_expansions: 10,
                                        },
                                    },
                                },
                                {
                                    match: {
                                        tags: {
                                            query: query,
                                            fuzziness: 'AUTO',
                                        },
                                    },
                                },
                            ],
                        },
                    },
                    _source: ['title'],
                    size: 8,
                },
            });
            const suggestions = response.hits.hits
                .map((hit) => hit._source.title)
                .filter((title, index, self) => self.indexOf(title) === index);
            return suggestions;
        }
        catch (error) {
            console.error('Error getting suggestions:', error);
            return [];
        }
    }
}
exports.SearchService = SearchService;
exports.default = new SearchService();
