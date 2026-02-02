import mongoose, { Schema, Document } from 'mongoose'

export interface IAccuracyRecord {
  date: Date
  accuracyScore: number
  articlesPublished: number
  correctionsIssued: number
  factChecksPassed: number
  factChecksFailed: number
}

export interface ISourceReputation extends Document {
  sourceId: string
  sourceName: string
  overallScore: number
  accuracyHistory: IAccuracyRecord[]
  correctionRate: number
  responseTime: number
  editorialStandards: number
  lastUpdated: Date
  totalArticles: number
  totalCorrections: number
  crossConfirmations: number
  createdAt: Date
  updatedAt: Date
}

const AccuracyRecordSchema = new Schema<IAccuracyRecord>(
  {
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    accuracyScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    articlesPublished: {
      type: Number,
      required: true,
      default: 0,
    },
    correctionsIssued: {
      type: Number,
      required: true,
      default: 0,
    },
    factChecksPassed: {
      type: Number,
      required: true,
      default: 0,
    },
    factChecksFailed: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { _id: false }
)

const SourceReputationSchema = new Schema<ISourceReputation>(
  {
    sourceId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sourceName: {
      type: String,
      required: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    accuracyHistory: {
      type: [AccuracyRecordSchema],
      default: [],
    },
    correctionRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0,
    },
    responseTime: {
      type: Number,
      required: true,
      default: 0,
    },
    editorialStandards: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    lastUpdated: {
      type: Date,
      required: true,
      default: Date.now,
    },
    totalArticles: {
      type: Number,
      required: true,
      default: 0,
    },
    totalCorrections: {
      type: Number,
      required: true,
      default: 0,
    },
    crossConfirmations: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

// Index for efficient queries
SourceReputationSchema.index({ sourceId: 1 })
SourceReputationSchema.index({ overallScore: -1 })
SourceReputationSchema.index({ lastUpdated: -1 })

export default mongoose.model<ISourceReputation>('SourceReputation', SourceReputationSchema)
