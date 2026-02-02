import mongoose, { Document, Schema } from 'mongoose';

export interface IContributorProfile extends Document {
  userId: string;
  displayName: string;
  bio?: string;
  avatar?: string;
  location?: string;
  expertise: string[];
  reputation: {
    score: number;
    totalSubmissions: number;
    approvedSubmissions: number;
    rejectedSubmissions: number;
    flaggedSubmissions: number;
    totalViews: number;
    totalUpvotes: number;
    totalDownvotes: number;
  };
  badges: {
    name: string;
    earnedAt: Date;
    description: string;
  }[];
  verificationStatus: 'unverified' | 'verified' | 'expert';
  verifiedAt?: Date;
  joinedAt: Date;
  lastSubmissionAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  calculateReputation(): number;
}

const ContributorProfileSchema = new Schema<IContributorProfile>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    bio: {
      type: String,
      maxlength: 500,
    },
    avatar: {
      type: String,
    },
    location: {
      type: String,
    },
    expertise: {
      type: [String],
      default: [],
    },
    reputation: {
      score: {
        type: Number,
        default: 50,
        min: 0,
        max: 100,
      },
      totalSubmissions: {
        type: Number,
        default: 0,
      },
      approvedSubmissions: {
        type: Number,
        default: 0,
      },
      rejectedSubmissions: {
        type: Number,
        default: 0,
      },
      flaggedSubmissions: {
        type: Number,
        default: 0,
      },
      totalViews: {
        type: Number,
        default: 0,
      },
      totalUpvotes: {
        type: Number,
        default: 0,
      },
      totalDownvotes: {
        type: Number,
        default: 0,
      },
    },
    badges: [
      {
        name: {
          type: String,
          required: true,
        },
        earnedAt: {
          type: Date,
          default: Date.now,
        },
        description: {
          type: String,
        },
      },
    ],
    verificationStatus: {
      type: String,
      enum: ['unverified', 'verified', 'expert'],
      default: 'unverified',
    },
    verifiedAt: {
      type: Date,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    lastSubmissionAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate reputation score based on activity
ContributorProfileSchema.methods.calculateReputation = function (): number {
  const { reputation } = this;
  
  if (reputation.totalSubmissions === 0) {
    return 50; // Default score
  }

  const approvalRate = reputation.approvedSubmissions / reputation.totalSubmissions;
  const flagRate = reputation.flaggedSubmissions / reputation.totalSubmissions;
  const engagementScore = reputation.totalViews > 0 
    ? (reputation.totalUpvotes - reputation.totalDownvotes) / reputation.totalViews 
    : 0;

  // Weighted calculation
  const score = (
    approvalRate * 40 +           // 40% weight on approval rate
    (1 - flagRate) * 30 +         // 30% weight on low flag rate
    Math.max(0, engagementScore) * 20 + // 20% weight on engagement
    Math.min(reputation.totalSubmissions / 100, 1) * 10 // 10% weight on activity
  );

  return Math.round(Math.max(0, Math.min(100, score)));
};

export default mongoose.model<IContributorProfile>(
  'ContributorProfile',
  ContributorProfileSchema
);
