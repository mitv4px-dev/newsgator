/**
 * Community Attribution Service
 * 
 * Handles the display and formatting of community content attribution,
 * ensuring proper contributor labels and attribution information.
 */

import CommunitySubmission, { ICommunitySubmission } from '../models/CommunitySubmission';
import ContributorProfile, { IContributorProfile } from '../models/ContributorProfile';

export interface AttributionDisplay {
  authorName: string;
  contributorLabel: string;
  verificationBadge: string | null;
  reputationScore: number;
  profileLink: string;
  submissionDate: Date;
  isCommunityContent: boolean;
}

export interface FormattedCommunityContent {
  id: string;
  title: string;
  content: string;
  summary?: string;
  category: string;
  attribution: AttributionDisplay;
  location?: {
    name: string;
    city?: string;
  };
  engagement: {
    views: number;
    upvotes: number;
    downvotes: number;
  };
}

class CommunityAttributionService {
  /**
   * Get the contributor label based on verification status
   */
  getContributorLabel(verificationStatus: string): string {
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
  getVerificationBadge(verificationStatus: string): string | null {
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
  async formatAttribution(
    submission: ICommunitySubmission,
    contributorProfile?: IContributorProfile | null
  ): Promise<AttributionDisplay> {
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
  async formatSubmissionForDisplay(
    submission: ICommunitySubmission
  ): Promise<FormattedCommunityContent> {
    // Fetch contributor profile
    const contributorProfile = await ContributorProfile.findOne({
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
  async getApprovedContentWithAttribution(
    options: {
      category?: string;
      location?: string;
      limit?: number;
      offset?: number;
    } = {}
  ): Promise<FormattedCommunityContent[]> {
    const { category, location, limit = 20, offset = 0 } = options;

    const query: any = { status: 'approved' };

    if (category) {
      query.category = category;
    }

    if (location) {
      query['location.city'] = new RegExp(location, 'i');
    }

    const submissions = await CommunitySubmission.find(query)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .skip(offset);

    const formattedContent = await Promise.all(
      submissions.map((submission) => this.formatSubmissionForDisplay(submission))
    );

    return formattedContent;
  }

  /**
   * Validate that attribution is properly set for approved content
   */
  validateAttribution(attribution: AttributionDisplay): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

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
  hasCommunityContributorLabel(attribution: AttributionDisplay): boolean {
    const validLabels = [
      'Community Contributor',
      'Verified Contributor',
      'Expert Contributor',
    ];
    return validLabels.includes(attribution.contributorLabel);
  }
}

export default new CommunityAttributionService();
