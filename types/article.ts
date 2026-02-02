export interface Article {
  id: string
  slug: string
  title: string
  content: string
  summary: string
  excerpt: string
  author: string
  source: Source
  publishedAt: Date
  updatedAt: Date
  category: Category
  tags: string[]
  featuredImage?: MediaAsset
  images: MediaAsset[]
  videos: MediaAsset[]
  trustScore: number
  confirmations: SourceConfirmation[]
  factCheckStatus?: FactCheckResult
  views: number
  shares: number
  comments: number
  reactions: ReactionCounts
  geoLocation?: GeoLocation
  relevantLocations: string[]
}

export interface Source {
  id: string
  name: string
  domain: string
  reputation: number
  credibilityScore: number
  apiEndpoint?: string
  rssUrl?: string
}

export interface MediaAsset {
  id: string
  url: string
  type: 'image' | 'video'
  caption?: string
  alt?: string
}

export interface SourceConfirmation {
  sourceId: string
  confirmedAt: Date
  similarity: number
}

export interface FactCheckResult {
  status: 'verified' | 'disputed' | 'false' | 'unverified'
  checkedBy: string[]
  confidence: number
  explanation: string
  sources: string[]
  lastChecked: Date
}

export interface ReactionCounts {
  like: number
  dislike: number
  trust: number
  question: number
}

export interface GeoLocation {
  latitude: number
  longitude: number
  city?: string
  country?: string
}

export type Category = 'Technology' | 'Sports' | 'Business' | 'Lifestyle' | 'Showbiz' | 'All'
