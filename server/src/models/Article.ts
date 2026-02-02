import mongoose, { Schema, Document } from 'mongoose'

export interface IArticle extends Document {
  slug: string
  title: string
  content: string
  summary: string
  excerpt: string
  author: string
  source: {
    id: string
    name: string
    domain: string
    reputation: number
    credibilityScore: number
    apiEndpoint?: string
    rssUrl?: string
  }
  publishedAt: Date
  updatedAt: Date
  category: string
  tags: string[]
  featuredImage?: {
    url: string
    caption?: string
    alt?: string
  }
  trustScore: number
  views: number
  shares: number
  comments: number
  reactions: {
    like: number
    dislike: number
    trust: number
    question: number
  }
  relevantLocations: string[]
}

const ArticleSchema = new Schema<IArticle>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    summary: { type: String, required: true },
    excerpt: { type: String, required: true },
    author: { type: String, required: true },
    source: {
      id: { type: String, required: true },
      name: { type: String, required: true },
      domain: { type: String, required: true },
      reputation: { type: Number, required: true, min: 0, max: 100 },
      credibilityScore: { type: Number, required: true, min: 0, max: 100 },
      apiEndpoint: String,
      rssUrl: String,
    },
    publishedAt: { type: Date, required: true, index: true },
    category: { 
      type: String, 
      required: true, 
      enum: ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'],
      index: true 
    },
    tags: [{ type: String, index: true }],
    featuredImage: {
      url: String,
      caption: String,
      alt: String,
    },
    trustScore: { type: Number, required: true, min: 0, max: 100, default: 50 },
    views: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    reactions: {
      like: { type: Number, default: 0 },
      dislike: { type: Number, default: 0 },
      trust: { type: Number, default: 0 },
      question: { type: Number, default: 0 },
    },
    relevantLocations: [String],
  },
  {
    timestamps: true,
  }
)

// Indexes for common queries
ArticleSchema.index({ category: 1, publishedAt: -1 })
ArticleSchema.index({ trustScore: -1, publishedAt: -1 })
ArticleSchema.index({ tags: 1, publishedAt: -1 })

export default mongoose.model<IArticle>('Article', ArticleSchema)
