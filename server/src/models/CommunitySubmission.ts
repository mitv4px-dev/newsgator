import mongoose, { Document, Schema } from 'mongoose';

export interface IMedia {
  type: 'image' | 'video';
  url: string;
  caption?: string;
  thumbnailUrl?: string;
}

export interface ILocation {
  name: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  address?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface ICommunitySubmission extends Document {
  userId: string;
  authorName: string;
  authorEmail: string;
  title: string;
  content: string;
  summary?: string;
  category: string;
  tags: string[];
  media: IMedia[];
  location?: ILocation;
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  moderationNotes?: string;
  moderatedBy?: string;
  moderatedAt?: Date;
  publishedAt?: Date;
  views: number;
  upvotes: number;
  downvotes: number;
  flags: {
    userId: string;
    reason: string;
    flaggedAt: Date;
  }[];
  contributorReputation?: number;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema({
  type: {
    type: String,
    enum: ['image', 'video'],
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  caption: {
    type: String,
  },
  thumbnailUrl: {
    type: String,
  },
});

const LocationSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  coordinates: {
    latitude: {
      type: Number,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180,
    },
  },
  address: String,
  city: String,
  state: String,
  country: String,
});

const CommunitySubmissionSchema = new Schema<ICommunitySubmission>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      required: true,
    },
    authorEmail: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
      minlength: 100,
    },
    summary: {
      type: String,
      maxlength: 500,
    },
    category: {
      type: String,
      required: true,
      enum: ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz', 'Local', 'Other'],
    },
    tags: {
      type: [String],
      default: [],
    },
    media: {
      type: [MediaSchema],
      default: [],
    },
    location: {
      type: LocationSchema,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'flagged'],
      default: 'pending',
      index: true,
    },
    moderationNotes: {
      type: String,
    },
    moderatedBy: {
      type: String,
    },
    moderatedAt: {
      type: Date,
    },
    publishedAt: {
      type: Date,
    },
    views: {
      type: Number,
      default: 0,
    },
    upvotes: {
      type: Number,
      default: 0,
    },
    downvotes: {
      type: Number,
      default: 0,
    },
    flags: [
      {
        userId: {
          type: String,
          required: true,
        },
        reason: {
          type: String,
          required: true,
        },
        flaggedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    contributorReputation: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
CommunitySubmissionSchema.index({ userId: 1, status: 1 });
CommunitySubmissionSchema.index({ status: 1, createdAt: -1 });
CommunitySubmissionSchema.index({ category: 1, status: 1 });
CommunitySubmissionSchema.index({ 'location.city': 1, status: 1 });

export default mongoose.model<ICommunitySubmission>(
  'CommunitySubmission',
  CommunitySubmissionSchema
);
