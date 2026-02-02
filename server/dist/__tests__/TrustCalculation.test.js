"use strict";
/**
 * Property-Based Test: Multi-Factor Trust Calculation
 *
 * Feature: news-platform-clone
 * Property 8: Multi-Factor Trust Calculation
 *
 * Property Statement:
 * For any source with historical data, the trust engine should calculate trust scores
 * that properly factor in track record, editorial standards, and fact-checking history
 *
 * Validates: Requirements 2.3
 *
 * This test uses fast-check to generate random source data and validates that:
 * 1. Trust scores are calculated within valid range (0-100)
 * 2. Source reputation affects overall trust score
 * 3. Cross-source confirmations increase trust score
 * 4. Corrections decrease trust score appropriately
 * 5. Editorial standards contribute to trust calculation
 * 6. Trust scores are consistent and deterministic
 * 7. Historical accuracy data influences current scores
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fc = __importStar(require("fast-check"));
const TrustEngine_1 = require("../services/TrustEngine");
const SourceReputation_1 = __importDefault(require("../models/SourceReputation"));
const Article_1 = __importDefault(require("../models/Article"));
const database_1 = require("../config/database");
describe('Property 8: Multi-Factor Trust Calculation', () => {
    let trustEngine;
    beforeAll(async () => {
        await (0, database_1.connectDatabase)();
        trustEngine = new TrustEngine_1.TrustEngine();
    });
    afterAll(async () => {
        await (0, database_1.disconnectDatabase)();
    });
    beforeEach(async () => {
        // Clean up test data
        await SourceReputation_1.default.deleteMany({});
        await Article_1.default.deleteMany({});
    });
    // Helper to create test article
    const createTestArticle = async (data) => {
        const article = new Article_1.default({
            title: data.title,
            content: data.content || 'Test content',
            summary: data.summary || 'Test summary',
            excerpt: data.excerpt || 'Test excerpt',
            author: data.author || 'Test Author',
            source: data.source,
            publishedAt: data.publishedAt || new Date(),
            category: data.category || 'Technology',
            tags: data.tags || ['test'],
            slug: data.slug || data.title.toLowerCase().replace(/\s+/g, '-'),
            trustScore: data.trustScore || 50,
        });
        await article.save();
        return article;
    };
    describe('Trust Score Range Validation', () => {
        it('should always calculate trust scores within 0-100 range', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                overallScore: fc.integer({ min: 0, max: 100 }),
                editorialStandards: fc.integer({ min: 0, max: 100 }),
            }), async ({ sourceId, sourceName, overallScore, editorialStandards }) => {
                // Initialize source reputation
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                // Update reputation scores
                const reputation = await SourceReputation_1.default.findOne({ sourceId });
                if (reputation) {
                    reputation.overallScore = overallScore;
                    reputation.editorialStandards = editorialStandards;
                    await reputation.save();
                }
                // Create test article
                const article = await createTestArticle({
                    title: 'Test Article',
                    source: {
                        id: sourceId,
                        name: sourceName,
                        domain: 'test.com',
                        reputation: overallScore,
                        credibilityScore: overallScore,
                    },
                });
                // Calculate trust metrics
                const metrics = await trustEngine.calculateTrustMetrics(article._id.toString());
                // Verify trust score is within valid range
                expect(metrics.overallTrustScore).toBeGreaterThanOrEqual(0);
                expect(metrics.overallTrustScore).toBeLessThanOrEqual(100);
                expect(metrics.sourceReputation).toBeGreaterThanOrEqual(0);
                expect(metrics.sourceReputation).toBeLessThanOrEqual(100);
                expect(metrics.editorialStandards).toBeGreaterThanOrEqual(0);
                expect(metrics.editorialStandards).toBeLessThanOrEqual(100);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Source Reputation Impact', () => {
        it('should reflect source reputation in trust calculations', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                reputation: fc.integer({ min: 0, max: 100 }),
            }), async ({ sourceId, sourceName, reputation }) => {
                // Initialize source with specific reputation
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const sourceRep = await SourceReputation_1.default.findOne({ sourceId });
                if (sourceRep) {
                    sourceRep.overallScore = reputation;
                    await sourceRep.save();
                }
                // Create article from this source
                const article = await createTestArticle({
                    title: 'Test Article',
                    source: {
                        id: sourceId,
                        name: sourceName,
                        domain: 'test.com',
                        reputation,
                        credibilityScore: reputation,
                    },
                });
                // Calculate trust metrics
                const metrics = await trustEngine.calculateTrustMetrics(article._id.toString());
                // Verify source reputation is reflected in metrics
                expect(metrics.sourceReputation).toBe(reputation);
                // Higher source reputation should contribute to higher overall trust
                // (accounting for other factors with 40% weight)
                const minExpectedContribution = reputation * 0.3; // Conservative estimate
                expect(metrics.overallTrustScore).toBeGreaterThanOrEqual(minExpectedContribution);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Correction Tracking', () => {
        it('should decrease trust score when corrections are tracked', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                initialScore: fc.integer({ min: 60, max: 100 }),
                articleCount: fc.integer({ min: 5, max: 20 }),
            }), async ({ sourceId, sourceName, initialScore, articleCount }) => {
                // Initialize source
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const reputation = await SourceReputation_1.default.findOne({ sourceId });
                if (reputation) {
                    reputation.overallScore = initialScore;
                    reputation.totalArticles = articleCount;
                    await reputation.save();
                }
                const scoreBefore = initialScore;
                // Create article and track correction
                const article = await createTestArticle({
                    title: 'Test Article',
                    source: {
                        id: sourceId,
                        name: sourceName,
                        domain: 'test.com',
                        reputation: initialScore,
                        credibilityScore: initialScore,
                    },
                });
                await trustEngine.trackCorrection(sourceId, article._id.toString());
                // Verify score decreased
                const updatedReputation = await SourceReputation_1.default.findOne({ sourceId });
                expect(updatedReputation).toBeDefined();
                expect(updatedReputation.overallScore).toBeLessThan(scoreBefore);
                expect(updatedReputation.totalCorrections).toBe(1);
                expect(updatedReputation.correctionRate).toBeGreaterThan(0);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Cross-Source Confirmation', () => {
        it('should increase trust score with cross-source confirmations', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                initialScore: fc.integer({ min: 40, max: 80 }),
                confirmingSourceCount: fc.integer({ min: 1, max: 5 }),
            }), async ({ sourceId, sourceName, initialScore, confirmingSourceCount }) => {
                // Initialize source
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const reputation = await SourceReputation_1.default.findOne({ sourceId });
                if (reputation) {
                    reputation.overallScore = initialScore;
                    await reputation.save();
                }
                const scoreBefore = initialScore;
                // Generate confirming source IDs
                const confirmingSourceIds = Array.from({ length: confirmingSourceCount }, (_, i) => `source-${i}`);
                // Track cross-source confirmation
                await trustEngine.trackCrossConfirmation(sourceId, confirmingSourceIds);
                // Verify score increased
                const updatedReputation = await SourceReputation_1.default.findOne({ sourceId });
                expect(updatedReputation).toBeDefined();
                expect(updatedReputation.overallScore).toBeGreaterThan(scoreBefore);
                expect(updatedReputation.crossConfirmations).toBe(confirmingSourceCount);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Editorial Standards Impact', () => {
        it('should factor editorial standards into trust calculation', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                editorialStandards: fc.integer({ min: 0, max: 100 }),
            }), async ({ sourceId, sourceName, editorialStandards }) => {
                // Initialize source with specific editorial standards
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const reputation = await SourceReputation_1.default.findOne({ sourceId });
                if (reputation) {
                    reputation.editorialStandards = editorialStandards;
                    await reputation.save();
                }
                // Create article
                const article = await createTestArticle({
                    title: 'Test Article',
                    source: {
                        id: sourceId,
                        name: sourceName,
                        domain: 'test.com',
                        reputation: 70,
                        credibilityScore: 70,
                    },
                });
                // Calculate trust metrics
                const metrics = await trustEngine.calculateTrustMetrics(article._id.toString());
                // Verify editorial standards are included in metrics
                expect(metrics.editorialStandards).toBe(editorialStandards);
                // Editorial standards should contribute to overall score
                expect(metrics.overallTrustScore).toBeGreaterThan(0);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Accuracy History Tracking', () => {
        it('should update overall score based on accuracy history', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                accuracyScores: fc.array(fc.integer({ min: 50, max: 100 }), { minLength: 1, maxLength: 5 }),
            }), async ({ sourceId, sourceName, accuracyScores }) => {
                // Initialize source
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                // Add accuracy records
                for (const accuracyScore of accuracyScores) {
                    await trustEngine.updateAccuracyRecord(sourceId, {
                        accuracyScore,
                        articlesPublished: 10,
                        correctionsIssued: 1,
                        factChecksPassed: 8,
                        factChecksFailed: 1,
                    });
                }
                // Verify accuracy history is tracked
                const reputation = await SourceReputation_1.default.findOne({ sourceId });
                expect(reputation).toBeDefined();
                expect(reputation.accuracyHistory.length).toBe(accuracyScores.length);
                // Verify overall score reflects recent accuracy
                const recentScores = accuracyScores.slice(-3);
                const expectedAvg = recentScores.reduce((sum, s) => sum + s, 0) / recentScores.length;
                expect(reputation.overallScore).toBeCloseTo(expectedAvg, 0);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Trust Calculation Consistency', () => {
        it('should produce consistent trust scores for same inputs', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                reputation: fc.integer({ min: 50, max: 90 }),
            }), async ({ sourceId, sourceName, reputation }) => {
                // Initialize source
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const sourceRep = await SourceReputation_1.default.findOne({ sourceId });
                if (sourceRep) {
                    sourceRep.overallScore = reputation;
                    await sourceRep.save();
                }
                // Create article
                const article = await createTestArticle({
                    title: 'Test Article',
                    source: {
                        id: sourceId,
                        name: sourceName,
                        domain: 'test.com',
                        reputation,
                        credibilityScore: reputation,
                    },
                });
                // Calculate trust metrics multiple times
                const metrics1 = await trustEngine.calculateTrustMetrics(article._id.toString());
                const metrics2 = await trustEngine.calculateTrustMetrics(article._id.toString());
                const metrics3 = await trustEngine.calculateTrustMetrics(article._id.toString());
                // Verify consistency
                expect(metrics1.overallTrustScore).toBe(metrics2.overallTrustScore);
                expect(metrics2.overallTrustScore).toBe(metrics3.overallTrustScore);
                expect(metrics1.sourceReputation).toBe(metrics2.sourceReputation);
                expect(metrics2.sourceReputation).toBe(metrics3.sourceReputation);
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Trust Explanation Generation', () => {
        it('should generate comprehensive trust explanations', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                reputation: fc.integer({ min: 40, max: 95 }),
            }), async ({ sourceId, sourceName, reputation }) => {
                // Initialize source
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const sourceRep = await SourceReputation_1.default.findOne({ sourceId });
                if (sourceRep) {
                    sourceRep.overallScore = reputation;
                    sourceRep.sourceName = sourceName;
                    await sourceRep.save();
                }
                // Create article
                const article = await createTestArticle({
                    title: 'Test Article',
                    source: {
                        id: sourceId,
                        name: sourceName,
                        domain: 'test.com',
                        reputation,
                        credibilityScore: reputation,
                    },
                });
                // Get trust explanation
                const explanation = await trustEngine.getTrustExplanation(article._id.toString());
                // Verify explanation structure
                expect(explanation).toBeDefined();
                expect(explanation.score).toBeGreaterThanOrEqual(0);
                expect(explanation.score).toBeLessThanOrEqual(100);
                expect(Array.isArray(explanation.factors)).toBe(true);
                expect(explanation.factors.length).toBeGreaterThan(0);
                expect(Array.isArray(explanation.sourceDetails)).toBe(true);
                expect(Array.isArray(explanation.recommendations)).toBe(true);
                expect(explanation.recommendations.length).toBeGreaterThan(0);
                // Verify factors have required properties
                explanation.factors.forEach(factor => {
                    expect(factor.name).toBeDefined();
                    expect(typeof factor.value).toBe('number');
                    expect(typeof factor.weight).toBe('number');
                    expect(factor.description).toBeDefined();
                });
            }), { numRuns: 100 });
        }, 60000);
    });
    describe('Article Trust Score Updates', () => {
        it('should update article trust scores when source reputation changes', async () => {
            await fc.assert(fc.asyncProperty(fc.record({
                sourceId: fc.uuid(),
                sourceName: fc.string({ minLength: 3, maxLength: 50 }),
                initialReputation: fc.integer({ min: 50, max: 80 }),
                articleCount: fc.integer({ min: 2, max: 5 }),
            }), async ({ sourceId, sourceName, initialReputation, articleCount }) => {
                // Initialize source
                await trustEngine.initializeSourceReputation(sourceId, sourceName);
                const reputation = await SourceReputation_1.default.findOne({ sourceId });
                if (reputation) {
                    reputation.overallScore = initialReputation;
                    await reputation.save();
                }
                // Create multiple articles from this source
                const articles = [];
                for (let i = 0; i < articleCount; i++) {
                    const article = await createTestArticle({
                        title: `Test Article ${i}`,
                        source: {
                            id: sourceId,
                            name: sourceName,
                            domain: 'test.com',
                            reputation: initialReputation,
                            credibilityScore: initialReputation,
                        },
                    });
                    articles.push(article);
                }
                // Update article trust scores
                const updated = await trustEngine.updateArticleTrustScores(sourceId);
                // Verify all articles were updated
                expect(updated).toBe(articleCount);
                // Verify articles have updated trust scores
                for (const article of articles) {
                    const updatedArticle = await Article_1.default.findById(article._id);
                    expect(updatedArticle).toBeDefined();
                    expect(updatedArticle.trustScore).toBeGreaterThanOrEqual(0);
                    expect(updatedArticle.trustScore).toBeLessThanOrEqual(100);
                }
            }), { numRuns: 50 });
        }, 120000);
    });
});
