import mongoose, { Schema, Document } from 'mongoose'

export interface IUserProfile extends Document {
  userId: string
  preferences: {
    categories: string[]
    tags: string[]
    sources: string[]
    followedTopics: string[]
    blockedSources: string[]
  }
  notificationSettings: {
    enabled: boolean
    breakingNews: boolean
    followedTopics: boolean
    dailyDigest: boolean
    digestTime: string // e.g., '08:00'
    frequency: 'realtime' | 'hourly' | 'daily' | 'weekly'
    channels: {
      email: boolean
      push: boolean
      inApp: boolean
    }
  }
  readingHistory: {
    articleId: string
    readAt: Date
    timeSpent: number
    scrollDepth: number
    completed: boolean
  }[]
  engagementPatterns: {
    averageReadTime: number
    preferredCategories: Map<string, number>
    preferredTags: Map<string, number>
    readingTimes: string[] // e.g., ['morning', 'evening']
  }
  locationPreferences: string[]
  trustThreshold: number
  createdAt: Date
  updatedAt: Date
}

const UserProfileSchema = new Schema<IUserProfile>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    preferences: {
      categories: {
        type: [String],
        default: [],
      },
      tags: {
        type: [String],
        default: [],
      },
      sources: {
        type: [String],
        default: [],
      },
      followedTopics: {
        type: [String],
        default: [],
      },
      blockedSources: {
        type: [String],
        default: [],
      },
    },
    notificationSettings: {
      enabled: {
        type: Boolean,
        default: true,
      },
      breakingNews: {
        type: Boolean,
        default: true,
      },
      followedTopics: {
        type: Boolean,
        default: true,
      },
      dailyDigest: {
        type: Boolean,
        default: false,
      },
      digestTime: {
        type: String,
        default: '08:00',
      },
      frequency: {
        type: String,
        enum: ['realtime', 'hourly', 'daily', 'weekly'],
        default: 'realtime',
      },
      channels: {
        email: {
          type: Boolean,
          default: true,
        },
        push: {
          type: Boolean,
          default: true,
        },
        inApp: {
          type: Boolean,
          default: true,
        },
      },
    },
    readingHistory: [
      {
        articleId: {
          type: String,
          required: true,
        },
        readAt: {
          type: Date,
          required: true,
          default: Date.now,
        },
        timeSpent: {
          type: Number,
          required: true,
          default: 0,
        },
        scrollDepth: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],
    engagementPatterns: {
      averageReadTime: {
        type: Number,
        default: 0,
      },
      preferredCategories: {
        type: Map,
        of: Number,
        default: new Map(),
      },
      preferredTags: {
        type: Map,
        of: Number,
        default: new Map(),
      },
      readingTimes: {
        type: [String],
        default: [],
      },
    },
    locationPreferences: {
      type: [String],
      default: [],
    },
    trustThreshold: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
  },
  {
    timestamps: true,
  }
)

// Index for efficient queries
UserProfileSchema.index({ userId: 1 })
UserProfileSchema.index({ 'readingHistory.articleId': 1 })

export default mongoose.model<IUserProfile>('UserProfile', UserProfileSchema)
