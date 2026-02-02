"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustEngine = void 0;
const Article_1 = __importDefault(require("../models/Article"));
const SourceReputation_1 = __importDefault(require("../models/SourceReputation"));
class TrustEngine {
    /**
     * Initialize or get source reputation
     */
    async initializeSourceReputation(sourceId, sourceName) {
        try {
            let reputation = await SourceReputation_1.default.findOne({ sourceId });
            if (!reputation) {
                reputation = new SourceReputation_1.default({
                    sourceId,
                    sourceName,
                    overallScore: 50, // Start with neutral score
                    accuracyHistory: [],
                    correctionRate: 0,
                    responseTime: 0,
                    editorialStandards: 50,
                    totalArticles: 0,
                    totalCorrections: 0,
                    crossConfirmations: 0,
                });
                await reputation.save();
            }
            return reputation;
        }
        catch (error) {
            console.error('Error initializing source reputation:', error);
            throw error;
        }
    }
    /**
     * Track article publication
     */
    async trackArticlePublication(sourceId, sourceName) {
        try {
            const reputation = await this.initializeSourceReputation(sourceId, sourceName);
            reputation.totalArticles += 1;
            reputation.lastUpdated = new Date();
            await reputation.save();
        }
        catch (error) {
            console.error('Error tracking article publication:', error);
            throw error;
        }
    }
    /**
     * Track correction or retraction
     */
    async trackCorrection(sourceId, articleId) {
        try {
            const reputation = await SourceReputation_1.default.findOne({ sourceId });
            if (!reputation) {
                throw new Error('Source reputation not found');
            }
            reputation.totalCorrections += 1;
            reputation.correctionRate = (reputation.totalCorrections / reputation.totalArticles) * 100;
            // Decrease overall score based on correction rate
            const correctionPenalty = Math.min(reputation.correctionRate * 0.5, 20);
            reputation.overallScore = Math.max(0, reputation.overallScore - correctionPenalty);
            reputation.lastUpdated = new Date();
            await reputation.save();
            // Update article trust score
            const article = await Article_1.default.findById(articleId);
            if (article) {
                article.trustScore = Math.max(0, article.trustScore - 15);
                await article.save();
            }
        }
        catch (error) {
            console.error('Error tracking correction:', error);
            throw error;
        }
    }
    /**
     * Track cross-source confirmation
     */
    async trackCrossConfirmation(sourceId, confirmedBySourceIds) {
        try {
            const reputation = await SourceReputation_1.default.findOne({ sourceId });
            if (!reputation) {
                throw new Error('Source reputation not found');
            }
            reputation.crossConfirmations += confirmedBySourceIds.length;
            // Increase overall score based on confirmations
            const confirmationBonus = Math.min(confirmedBySourceIds.length * 2, 10);
            reputation.overallScore = Math.min(100, reputation.overallScore + confirmationBonus);
            reputation.lastUpdated = new Date();
            await reputation.save();
        }
        catch (error) {
            console.error('Error tracking cross confirmation:', error);
            throw error;
        }
    }
    /**
     * Update accuracy record
     */
    async updateAccuracyRecord(sourceId, record) {
        try {
            const reputation = await SourceReputation_1.default.findOne({ sourceId });
            if (!reputation) {
                throw new Error('Source reputation not found');
            }
            const accuracyRecord = {
                date: new Date(),
                accuracyScore: record.accuracyScore,
                articlesPublished: record.articlesPublished,
                correctionsIssued: record.correctionsIssued,
                factChecksPassed: record.factChecksPassed,
                factChecksFailed: record.factChecksFailed,
            };
            reputation.accuracyHistory.push(accuracyRecord);
            // Keep only last 12 months of history
            if (reputation.accuracyHistory.length > 12) {
                reputation.accuracyHistory = reputation.accuracyHistory.slice(-12);
            }
            // Recalculate overall score based on recent accuracy
            const recentAccuracy = reputation.accuracyHistory.slice(-3);
            const avgAccuracy = recentAccuracy.reduce((sum, r) => sum + r.accuracyScore, 0) / recentAccuracy.length;
            reputation.overallScore = avgAccuracy;
            reputation.lastUpdated = new Date();
            await reputation.save();
        }
        catch (error) {
            console.error('Error updating accuracy record:', error);
            throw error;
        }
    }
    /**
     * Calculate trust metrics for an article
     */
    async calculateTrustMetrics(articleId) {
        try {
            const article = await Article_1.default.findById(articleId);
            if (!article) {
                throw new Error('Article not found');
            }
            // Get source reputation
            const reputation = await SourceReputation_1.default.findOne({ sourceId: article.source.id });
            const sourceReputation = reputation?.overallScore || 50;
            // Count confirmations (articles with similar content from different sources)
            const confirmations = await Article_1.default.countDocuments({
                _id: { $ne: articleId },
                title: { $regex: new RegExp(article.title.split(' ').slice(0, 5).join('|'), 'i') },
                'source.id': { $ne: article.source.id },
            });
            // Calculate source diversity (number of unique sources covering similar topics)
            const similarArticles = await Article_1.default.find({
                category: article.category,
                tags: { $in: article.tags },
                publishedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            }).select('source.id');
            const uniqueSources = new Set(similarArticles.map(a => a.source.id));
            const sourceDiversity = Math.min((uniqueSources.size / 10) * 100, 100);
            // Determine fact check status (placeholder - would integrate with fact-checking APIs)
            const factCheckStatus = 'unverified';
            // Get editorial standards
            const editorialStandards = reputation?.editorialStandards || 50;
            // Calculate overall trust score
            const weights = {
                sourceReputation: 0.4,
                confirmations: 0.3,
                sourceDiversity: 0.2,
                editorialStandards: 0.1,
            };
            const overallTrustScore = Math.round(sourceReputation * weights.sourceReputation +
                Math.min(confirmations * 20, 100) * weights.confirmations +
                sourceDiversity * weights.sourceDiversity +
                editorialStandards * weights.editorialStandards);
            return {
                sourceReputation,
                confirmationCount: confirmations,
                sourceDiversity,
                factCheckStatus,
                editorialStandards,
                overallTrustScore,
            };
        }
        catch (error) {
            console.error('Error calculating trust metrics:', error);
            throw error;
        }
    }
    /**
     * Get trust explanation for an article
     */
    async getTrustExplanation(articleId) {
        try {
            const metrics = await this.calculateTrustMetrics(articleId);
            const article = await Article_1.default.findById(articleId);
            if (!article) {
                throw new Error('Article not found');
            }
            const reputation = await SourceReputation_1.default.findOne({ sourceId: article.source.id });
            const factors = [
                {
                    name: 'Source Reputation',
                    value: metrics.sourceReputation,
                    weight: 40,
                    description: `${article.source.name} has a reputation score of ${metrics.sourceReputation}/100 based on historical accuracy`,
                },
                {
                    name: 'Cross-Source Confirmations',
                    value: Math.min(metrics.confirmationCount * 20, 100),
                    weight: 30,
                    description: `This story has been confirmed by ${metrics.confirmationCount} other source(s)`,
                },
                {
                    name: 'Source Diversity',
                    value: metrics.sourceDiversity,
                    weight: 20,
                    description: `Coverage from diverse sources in this topic area`,
                },
                {
                    name: 'Editorial Standards',
                    value: metrics.editorialStandards,
                    weight: 10,
                    description: `Source maintains editorial standards score of ${metrics.editorialStandards}/100`,
                },
            ];
            const sourceDetails = reputation ? [
                {
                    name: reputation.sourceName,
                    reputation: reputation.overallScore,
                    articlesPublished: reputation.totalArticles,
                    correctionRate: reputation.correctionRate,
                },
            ] : [];
            const recommendations = [];
            if (metrics.overallTrustScore >= 80) {
                recommendations.push('This article comes from a highly trusted source with strong verification');
            }
            else if (metrics.overallTrustScore >= 60) {
                recommendations.push('This article is from a generally reliable source');
            }
            else if (metrics.overallTrustScore >= 40) {
                recommendations.push('Consider verifying this information with additional sources');
            }
            else {
                recommendations.push('Exercise caution - limited verification available for this content');
            }
            if (metrics.confirmationCount === 0) {
                recommendations.push('No cross-source confirmation found - this may be breaking news or exclusive content');
            }
            if (reputation && reputation.correctionRate > 5) {
                recommendations.push(`Note: This source has issued corrections on ${reputation.correctionRate.toFixed(1)}% of articles`);
            }
            return {
                score: metrics.overallTrustScore,
                factors,
                sourceDetails,
                recommendations,
            };
        }
        catch (error) {
            console.error('Error getting trust explanation:', error);
            throw error;
        }
    }
    /**
     * Get source reputation
     */
    async getSourceReputation(sourceId) {
        try {
            return await SourceReputation_1.default.findOne({ sourceId });
        }
        catch (error) {
            console.error('Error getting source reputation:', error);
            throw error;
        }
    }
    /**
     * Get all source reputations
     */
    async getAllSourceReputations(limit = 50) {
        try {
            return await SourceReputation_1.default.find()
                .sort({ overallScore: -1 })
                .limit(limit);
        }
        catch (error) {
            console.error('Error getting all source reputations:', error);
            throw error;
        }
    }
    /**
     * Update article trust scores based on source reputation
     */
    async updateArticleTrustScores(sourceId) {
        try {
            const reputation = await SourceReputation_1.default.findOne({ sourceId });
            if (!reputation) {
                return 0;
            }
            const articles = await Article_1.default.find({ 'source.id': sourceId });
            let updated = 0;
            for (const article of articles) {
                const metrics = await this.calculateTrustMetrics(article._id.toString());
                article.trustScore = metrics.overallTrustScore;
                await article.save();
                updated++;
            }
            return updated;
        }
        catch (error) {
            console.error('Error updating article trust scores:', error);
            throw error;
        }
    }
}
exports.TrustEngine = TrustEngine;
exports.default = new TrustEngine();
