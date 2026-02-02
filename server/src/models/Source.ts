import mongoose, { Schema, Document } from 'mongoose'

export interface ISource extends Document {
  name: string
  domain: string
  reputation: number
  credibilityScore: number
  apiEndpoint?: string
  rssUrl?: string
  category?: string
  region?: string
  language?: string
  trustTier?: 'high' | 'medium' | 'low'
  enabled: boolean
  lastIngestion?: Date
  lastFailure?: Date
  lastError?: string
  consecutiveFailures: number
  totalArticlesIngested: number
  accuracyHistory: Array<{
    date: Date
    score: number
    articlesPublished: number
    correctionsIssued: number
  }>
  correctionRate: number
  editorialStandards: number
  lastUpdated: Date
}

const SourceSchema = new Schema<ISource>(
  {
    name: { type: String, required: true, unique: true },
    domain: { type: String, required: true, unique: true, index: true },
    reputation: { 
      type: Number, 
      required: true, 
      min: 0, 
      max: 100,
      default: 50 
    },
    credibilityScore: { 
      type: Number, 
      required: true, 
      min: 0, 
      max: 100,
      default: 50 
    },
    apiEndpoint: { type: String },
    rssUrl: { type: String },
    category: { type: String },
    region: { type: String },
    language: { type: String, default: 'en' },
    trustTier: { 
      type: String, 
      enum: ['high', 'medium', 'low'],
      default: 'medium'
    },
    enabled: { type: Boolean, default: true },
    lastIngestion: { type: Date },
    lastFailure: { type: Date },
    lastError: { type: String },
    consecutiveFailures: { type: Number, default: 0 },
    totalArticlesIngested: { type: Number, default: 0 },
    accuracyHistory: [
      {
        date: { type: Date, required: true },
        score: { type: Number, required: true, min: 0, max: 100 },
        articlesPublished: { type: Number, required: true, min: 0 },
        correctionsIssued: { type: Number, required: true, min: 0 },
      },
    ],
    correctionRate: { type: Number, default: 0, min: 0, max: 1 },
    editorialStandards: { type: Number, default: 50, min: 0, max: 100 },
    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
)

// Index for reputation-based queries
SourceSchema.index({ reputation: -1, credibilityScore: -1 })

// Method to update reputation based on accuracy
SourceSchema.methods.updateReputation = function () {
  if (this.accuracyHistory.length === 0) return

  const recentHistory = this.accuracyHistory.slice(-10)
  const avgScore = recentHistory.reduce((sum: number, h: { score: number }) => sum + h.score, 0) / recentHistory.length
  
  this.reputation = Math.round(avgScore)
  this.lastUpdated = new Date()
}

export default mongoose.model<ISource>('Source', SourceSchema)
