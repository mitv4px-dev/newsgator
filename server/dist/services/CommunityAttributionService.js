"use strict";
/**
 * Community Attribution Service
 *
 * Handles the display and formatting of community content attribution,
 * ensuring proper contributor labels and attribution information.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const CommunitySubmission_1 = __importDefault(require("../models/CommunitySubmission"));
const ContributorProfile_1 = __importDefault(require("../models/ContributorProfile"));
class CommunityAttributionService {
    /**
     * Get the contributor label based on verification status
     */
    getContributorLabel(verificationStatus) {
        switch (verificationStatus) {
            case 'expert':
                return 'Expert Contributor';
            case 'verified':
                return 'Verified Contributor';
            case 'unverified':
            default:
                return 'Community Contributor';
        }
    }
    /**
     * Get verification badge text based on status
     */
    getVerificationBadge(verificationStatus) {
        switch (verificationStatus) {
            case 'expert':
                return '✓ Expert';
            case 'verified':
                return '✓ Verified';
            default:
                return null;
        }
    }
    /**
     * Format attribution display for a community submission
     */
    async formatAttribution(submission, contributorProfile) {
        const verificationStatus = contributorProfile?.verificationStatus || 'unverified';
        const reputationScore = contributorProfile?.reputation?.score || 50;
        return {
            authorName: submission.authorName,
            contributorLabel: this.getContributorLabel(verificationStatus),
            verificationBadge: this.getVerificationBadge(verificationStatus),
            reputationScore,
            profileLink: `/contributors/${submission.userId}`,
            submissionDate: submission.publishedAt || submission.createdAt,
            isCommunityContent: true,
        };
    }
    /**
     * Format a community submission with full attribution for display
     */
    async formatSubmissionForDisplay(submission) {
        // Fetch contributor profile
        const contributorProfile = await ContributorProfile_1.default.findOne({
            userId: submission.userId,
        });
        const attribution = await this.formatAttribution(submission, contributorProfile);
        return {
            id: submission._id?.toString() || submission.id,
            title: submission.title,
            content: submission.content,
            summary: submission.summary,
            category: submission.category,
            attribution,
            location: submission.location
                ? {
                    name: submission.location.name,
                    city: submission.location.city,
                }
                : undefined,
            engagement: {
                views: submission.views,
                upvotes: submission.upvotes,
                downvotes: submission.downvotes,
            },
        };
    }
    /**
     * Get approved community content with proper attribution
     */
    async getApprovedContentWithAttribution(options = {}) {
        const { category, location, limit = 20, offset = 0 } = options;
        const query = { status: 'approved' };
        if (category) {
            query.category = category;
        }
        if (location) {
            query['location.city'] = new RegExp(location, 'i');
        }
        const submissions = await CommunitySubmission_1.default.find(query)
            .sort({ publishedAt: -1 })
            .limit(limit)
            .skip(offset);
        const formattedContent = await Promise.all(submissions.map((submission) => this.formatSubmissionForDisplay(submission)));
        return formattedContent;
    }
    /**
     * Validate that attribution is properly set for approved content
     */
    validateAttribution(attribution) {
        const errors = [];
        if (!attribution.authorName || attribution.authorName.trim() === '') {
            errors.push('Author name is required');
        }
        if (!attribution.contributorLabel || attribution.contributorLabel.trim() === '') {
            errors.push('Contributor label is required');
        }
        if (!attribution.isCommunityContent) {
            errors.push('Community content flag must be true');
        }
        if (!attribution.profileLink || !attribution.profileLink.startsWith('/contributors/')) {
            errors.push('Valid profile link is required');
        }
        if (typeof attribution.reputationScore !== 'number' ||
            attribution.reputationScore < 0 ||
            attribution.reputationScore > 100) {
            errors.push('Reputation score must be between 0 and 100');
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
    /**
     * Check if content has proper community contributor label
     */
    hasCommunityContributorLabel(attribution) {
        const validLabels = [
            'Community Contributor',
            'Verified Contributor',
            'Expert Contributor',
        ];
        return validLabels.includes(attribution.contributorLabel);
    }
}
exports.default = new CommunityAttributionService();
