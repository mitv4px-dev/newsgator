"use strict";
/**
 * Property-Based Test: Community Content Attribution
 * Feature: news-platform-clone, Property 17: Community Content Attribution
 *
 * Property: For any approved community content, the community hub should display
 * it with proper attribution and "community contributor" labels
 *
 * Validates: Requirements 4.3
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
const CommunityAttributionService_1 = __importDefault(require("../services/CommunityAttributionService"));
describe('Property 17: Community Content Attribution', () => {
    // Arbitraries for generating test data
    const verificationStatusArb = fc.constantFrom('unverified', 'verified', 'expert');
    const categoryArb = fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz', 'Local', 'Other');
    const contentArb = fc.string({ minLength: 100, maxLength: 500 });
    const authorNameArb = fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 0);
    const userIdArb = fc.uuid();
    // Helper to create mock submission
    const createMockSubmission = (data) => ({
        id: fc.sample(fc.uuid(), 1)[0],
        userId: data.userId,
        authorName: data.authorName,
        authorEmail: `${data.userId}@example.com`,
        title: data.title,
        content: data.content,
        category: data.category,
        status: 'approved',
        publishedAt: new Date(),
        createdAt: new Date(),
        views: 0,
        upvotes: 0,
        downvotes: 0,
        tags: [],
        media: [],
        flags: [],
    });
    // Helper to create mock contributor profile
    const createMockProfile = (data) => ({
        userId: data.userId,
        displayName: data.displayName,
        verificationStatus: data.verificationStatus,
        reputation: {
            score: data.reputationScore ?? 75,
            totalSubmissions: 10,
            approvedSubmissions: 8,
            rejectedSubmissions: 1,
            flaggedSubmissions: 1,
            totalViews: 1000,
            totalUpvotes: 50,
            totalDownvotes: 5,
        },
    });
    /**
     * Property: All approved community content must have proper attribution
     */
    it('should display proper attribution for all approved community content', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, verificationStatusArb, async (userId, authorName, title, content, category, verificationStatus) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            const profile = createMockProfile({
                userId,
                displayName: authorName,
                verificationStatus,
            });
            // Format attribution
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, profile);
            // Property: Attribution must be present and valid
            const validation = CommunityAttributionService_1.default.validateAttribution(attribution);
            return validation.isValid;
        }), { numRuns: 100 });
    });
    /**
     * Property: All approved content must have "community contributor" label variant
     */
    it('should always include a community contributor label for approved content', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, verificationStatusArb, async (userId, authorName, title, content, category, verificationStatus) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            const profile = createMockProfile({
                userId,
                displayName: authorName,
                verificationStatus,
            });
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, profile);
            // Property: Must have a valid community contributor label
            return CommunityAttributionService_1.default.hasCommunityContributorLabel(attribution);
        }), { numRuns: 100 });
    });
    /**
     * Property: Author name must always be preserved in attribution
     */
    it('should preserve author name in attribution for all approved content', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, async (userId, authorName, title, content, category) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, null);
            // Property: Author name must match original submission
            return attribution.authorName === authorName;
        }), { numRuns: 100 });
    });
    /**
     * Property: isCommunityContent flag must always be true for community submissions
     */
    it('should always set isCommunityContent flag to true', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, async (userId, authorName, title, content, category) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, null);
            // Property: isCommunityContent must always be true
            return attribution.isCommunityContent === true;
        }), { numRuns: 100 });
    });
    /**
     * Property: Profile link must be correctly formatted for all contributors
     */
    it('should generate correct profile link for all contributors', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, async (userId, authorName, title, content, category) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, null);
            // Property: Profile link must contain the user ID
            const expectedLink = `/contributors/${userId}`;
            return attribution.profileLink === expectedLink;
        }), { numRuns: 100 });
    });
    /**
     * Property: Verification status must correctly map to contributor labels
     */
    it('should correctly map verification status to contributor labels', async () => {
        await fc.assert(fc.asyncProperty(verificationStatusArb, async (verificationStatus) => {
            const label = CommunityAttributionService_1.default.getContributorLabel(verificationStatus);
            // Property: Each verification status maps to a specific label
            const expectedMappings = {
                unverified: 'Community Contributor',
                verified: 'Verified Contributor',
                expert: 'Expert Contributor',
            };
            return label === expectedMappings[verificationStatus];
        }), { numRuns: 100 });
    });
    /**
     * Property: Verification badges must be correctly assigned
     */
    it('should correctly assign verification badges based on status', async () => {
        await fc.assert(fc.asyncProperty(verificationStatusArb, async (verificationStatus) => {
            const badge = CommunityAttributionService_1.default.getVerificationBadge(verificationStatus);
            // Property: Verified and expert get badges, unverified gets null
            if (verificationStatus === 'unverified') {
                return badge === null;
            }
            else if (verificationStatus === 'verified') {
                return badge === '✓ Verified';
            }
            else if (verificationStatus === 'expert') {
                return badge === '✓ Expert';
            }
            return false;
        }), { numRuns: 100 });
    });
    /**
     * Property: Reputation score must be within valid range (0-100)
     */
    it('should always have reputation score within valid range', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, fc.integer({ min: 0, max: 100 }), async (userId, authorName, title, content, category, reputationScore) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            const profile = createMockProfile({
                userId,
                displayName: authorName,
                verificationStatus: 'verified',
                reputationScore,
            });
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, profile);
            // Property: Reputation score must be within 0-100
            return (attribution.reputationScore >= 0 &&
                attribution.reputationScore <= 100);
        }), { numRuns: 100 });
    });
    /**
     * Property: Content without contributor profile still gets default attribution
     */
    it('should provide default attribution when contributor profile is missing', async () => {
        await fc.assert(fc.asyncProperty(userIdArb, authorNameArb, fc.string({ minLength: 5, maxLength: 100 }), contentArb, categoryArb, async (userId, authorName, title, content, category) => {
            const submission = createMockSubmission({
                userId,
                authorName,
                title,
                content,
                category,
            });
            // Pass null for contributor profile
            const attribution = await CommunityAttributionService_1.default.formatAttribution(submission, null);
            // Property: Should still have valid attribution with defaults
            return (attribution.authorName === authorName &&
                attribution.contributorLabel === 'Community Contributor' &&
                attribution.verificationBadge === null &&
                attribution.reputationScore === 50 &&
                attribution.isCommunityContent === true);
        }), { numRuns: 100 });
    });
    /**
     * Property: Attribution validation correctly identifies invalid attributions
     */
    it('should correctly validate attribution objects', async () => {
        await fc.assert(fc.asyncProperty(authorNameArb, fc.constantFrom('Community Contributor', 'Verified Contributor', 'Expert Contributor'), fc.integer({ min: 0, max: 100 }), userIdArb, async (authorName, contributorLabel, reputationScore, userId) => {
            const validAttribution = {
                authorName,
                contributorLabel,
                verificationBadge: null,
                reputationScore,
                profileLink: `/contributors/${userId}`,
                submissionDate: new Date(),
                isCommunityContent: true,
            };
            const validation = CommunityAttributionService_1.default.validateAttribution(validAttribution);
            // Property: Valid attributions should pass validation
            return validation.isValid && validation.errors.length === 0;
        }), { numRuns: 100 });
    });
    /**
     * Property: Invalid attributions are correctly rejected
     */
    it('should reject attributions with invalid data', () => {
        // Test empty author name
        const emptyAuthor = {
            authorName: '',
            contributorLabel: 'Community Contributor',
            verificationBadge: null,
            reputationScore: 50,
            profileLink: '/contributors/123',
            submissionDate: new Date(),
            isCommunityContent: true,
        };
        expect(CommunityAttributionService_1.default.validateAttribution(emptyAuthor).isValid).toBe(false);
        // Test invalid reputation score
        const invalidReputation = {
            authorName: 'Test Author',
            contributorLabel: 'Community Contributor',
            verificationBadge: null,
            reputationScore: 150, // Invalid: > 100
            profileLink: '/contributors/123',
            submissionDate: new Date(),
            isCommunityContent: true,
        };
        expect(CommunityAttributionService_1.default.validateAttribution(invalidReputation).isValid).toBe(false);
        // Test missing community content flag
        const notCommunity = {
            authorName: 'Test Author',
            contributorLabel: 'Community Contributor',
            verificationBadge: null,
            reputationScore: 50,
            profileLink: '/contributors/123',
            submissionDate: new Date(),
            isCommunityContent: false,
        };
        expect(CommunityAttributionService_1.default.validateAttribution(notCommunity).isValid).toBe(false);
    });
});
