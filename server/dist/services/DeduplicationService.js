"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeduplicationService = void 0;
const Article_1 = __importDefault(require("../models/Article"));
class DeduplicationService {
    /**
     * Check if article is duplicate based on title similarity
     */
    async isDuplicate(title, url) {
        // Normalize title for comparison
        const normalizedTitle = this.normalizeTitle(title);
        // Check exact title match
        const exactMatch = await Article_1.default.findOne({
            title: { $regex: new RegExp(`^${this.escapeRegex(title)}$`, 'i') },
        });
        if (exactMatch) {
            return true;
        }
        // Check URL match if provided
        if (url) {
            const urlMatch = await Article_1.default.findOne({
                $or: [
                    { 'source.apiEndpoint': url },
                    { 'source.rssUrl': url },
                ],
            });
            if (urlMatch) {
                return true;
            }
        }
        // Check similar titles (fuzzy matching)
        const similarArticles = await Article_1.default.find({
            publishedAt: {
                $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
            },
        }).select('title');
        for (const article of similarArticles) {
            const similarity = this.calculateSimilarity(normalizedTitle, this.normalizeTitle(article.title));
            // If 85% similar, consider it a duplicate
            if (similarity > 0.85) {
                return true;
            }
        }
        return false;
    }
    /**
     * Find and merge duplicate articles
     */
    async findAndMergeDuplicates() {
        console.log('🔍 Finding duplicate articles...');
        const articles = await Article_1.default.find()
            .sort({ publishedAt: -1 })
            .limit(1000);
        const duplicates = [];
        const processed = new Set();
        for (let i = 0; i < articles.length; i++) {
            const article1 = articles[i];
            if (processed.has(article1._id.toString()))
                continue;
            for (let j = i + 1; j < articles.length; j++) {
                const article2 = articles[j];
                if (processed.has(article2._id.toString()))
                    continue;
                const similarity = this.calculateSimilarity(this.normalizeTitle(article1.title), this.normalizeTitle(article2.title));
                if (similarity > 0.85) {
                    // Keep the one with more engagement
                    const keep = article1.views + article1.shares > article2.views + article2.shares
                        ? article1
                        : article2;
                    const remove = keep === article1 ? article2 : article1;
                    // Merge engagement metrics
                    keep.views += remove.views;
                    keep.shares += remove.shares;
                    keep.comments += remove.comments;
                    keep.reactions.like += remove.reactions.like;
                    keep.reactions.dislike += remove.reactions.dislike;
                    keep.reactions.trust += remove.reactions.trust;
                    keep.reactions.question += remove.reactions.question;
                    await keep.save();
                    await Article_1.default.deleteOne({ _id: remove._id });
                    duplicates.push(remove._id.toString());
                    processed.add(remove._id.toString());
                    console.log(`  Merged: "${remove.title.substring(0, 50)}..."`);
                }
            }
            processed.add(article1._id.toString());
        }
        console.log(`✅ Merged ${duplicates.length} duplicate articles`);
        return duplicates.length;
    }
    /**
     * Normalize title for comparison
     */
    normalizeTitle(title) {
        return title
            .toLowerCase()
            .replace(/[^\w\s]/g, '') // Remove punctuation
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();
    }
    /**
     * Calculate similarity between two strings (Jaccard similarity)
     */
    calculateSimilarity(str1, str2) {
        const words1 = new Set(str1.split(' '));
        const words2 = new Set(str2.split(' '));
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        return intersection.size / union.size;
    }
    /**
     * Escape regex special characters
     */
    escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    /**
     * Remove duplicate articles by slug
     */
    async removeDuplicatesBySlug() {
        console.log('🔍 Finding duplicate slugs...');
        const duplicateSlugs = await Article_1.default.aggregate([
            {
                $group: {
                    _id: '$slug',
                    count: { $sum: 1 },
                    ids: { $push: '$_id' },
                },
            },
            {
                $match: {
                    count: { $gt: 1 },
                },
            },
        ]);
        let removed = 0;
        for (const dup of duplicateSlugs) {
            // Keep the first one, remove the rest
            const [keep, ...remove] = dup.ids;
            for (const id of remove) {
                await Article_1.default.deleteOne({ _id: id });
                removed++;
            }
            console.log(`  Removed ${remove.length} duplicates for slug: ${dup._id}`);
        }
        console.log(`✅ Removed ${removed} duplicate articles by slug`);
        return removed;
    }
}
exports.DeduplicationService = DeduplicationService;
exports.default = new DeduplicationService();
