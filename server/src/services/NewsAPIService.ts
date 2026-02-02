import axios, { AxiosInstance } from 'axios'
import Article from '../models/Article'
import Source from '../models/Source'

interface NewsAPIConfig {
  apiKey: string
  baseUrl?: string
}

interface NewsAPIArticle {
  source: {
    id: string | null
    name: string
  }
  author: string | null
  title: string
  description: string
  url: string
  urlToImage: string | null
  publishedAt: string
  content: string | null
}

interface NewsAPIResponse {
  status: string
  totalResults: number
  articles: NewsAPIArticle[]
}

export class NewsAPIService {
  private client: AxiosInstance
  private apiKey: string
  private requestCount: number = 0
  private requestLimit: number = 100 // Per day for free tier
  private lastResetTime: Date = new Date()

  constructor(config: NewsAPIConfig) {
    this.apiKey = config.apiKey
    this.client = axios.create({
      baseURL: config.baseUrl || 'https://newsapi.org/v2',
      timeout: 10000,
      headers: {
        'X-Api-Key': this.apiKey,
      },
    })
  }

  /**
   * Fetch articles from NewsAPI
   */
  async fetchArticles(params: {
    category?: string
    country?: string
    query?: string
    pageSize?: number
  }): Promise<{ success: number; failed: number }> {
    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('API rate limit exceeded. Please try again later.')
    }

    let success = 0
    let failed = 0

    try {
      const response = await this.client.get<NewsAPIResponse>('/top-headlines', {
        params: {
          category: params.category?.toLowerCase(),
          country: params.country || 'us',
          q: params.query,
          pageSize: params.pageSize || 20,
        },
      })

      this.incrementRequestCount()

      if (response.data.status !== 'ok') {
        throw new Error('NewsAPI returned error status')
      }

      for (const article of response.data.articles) {
        try {
          await this.processArticle(article, params.category || 'Technology')
          success++
        } catch (error) {
          console.error(`Failed to process article: ${article.title}`, error)
          failed++
        }
      }

      console.log(`NewsAPI ingestion complete: ${success} success, ${failed} failed`)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 429) {
          throw new Error('NewsAPI rate limit exceeded')
        }
        throw new Error(`NewsAPI request failed: ${error.message}`)
      }
      throw error
    }

    return { success, failed }
  }

  /**
   * Process a single NewsAPI article
   */
  private async processArticle(article: NewsAPIArticle, category: string): Promise<void> {
    // Skip articles without required fields
    if (!article.title || !article.description) {
      console.log('Skipping article with missing required fields')
      return
    }

    // Generate slug
    const slug = this.generateSlug(article.title)

    // Check if article already exists
    const existing = await Article.findOne({ slug })
    if (existing) {
      console.log(`Article already exists: ${article.title}`)
      return
    }

    // Get or create source
    const source = await this.getOrCreateSource(article.source)

    // Normalize content
    const content = article.content || article.description
    const cleanContent = this.cleanContent(content)

    // Prepare article data
    const articleData: any = {
      slug,
      title: article.title,
      content: cleanContent,
      summary: this.generateSummary(cleanContent),
      excerpt: this.generateExcerpt(cleanContent),
      author: article.author || 'Unknown',
      source: {
        id: source._id.toString(),
        name: source.name,
        domain: source.domain,
        reputation: source.reputation,
        credibilityScore: source.credibilityScore,
        apiEndpoint: article.url,
      },
      publishedAt: new Date(article.publishedAt),
      category: this.mapCategory(category),
      tags: this.extractTags(article),
      trustScore: source.reputation,
      relevantLocations: [],
    }

    // Add featured image if available
    if (article.urlToImage && this.isValidImageUrl(article.urlToImage)) {
      articleData.featuredImage = {
        url: article.urlToImage,
        alt: article.title,
      }
    }

    const newArticle = new Article(articleData)
    await newArticle.save()
    console.log(`Article saved: ${article.title} ${article.urlToImage ? '🖼️' : ''}`)
  }

  /**
   * Check if URL is a valid image
   */
  private isValidImageUrl(url: string): boolean {
    if (!url || url.length < 10) return false
    
    try {
      new URL(url) // Validate URL format
      
      // Skip tracking pixels and small images
      if (url.includes('1x1') || url.includes('pixel')) return false
      
      // Check for image extensions or image-related paths
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
      const lowerUrl = url.toLowerCase()
      
      return imageExtensions.some(ext => lowerUrl.includes(ext)) || 
             lowerUrl.includes('image') ||
             lowerUrl.includes('img')
    } catch {
      return false
    }
  }

  /**
   * Get or create source
   */
  private async getOrCreateSource(sourceData: NewsAPIArticle['source']): Promise<any> {
    const sourceName = sourceData.name || 'Unknown Source'
    let source = await Source.findOne({ name: sourceName })

    if (!source) {
      source = new Source({
        name: sourceName,
        domain: this.extractDomain(sourceName),
        reputation: 75,
        credibilityScore: 80,
      })
      await source.save()
    }

    return source
  }

  /**
   * Extract domain from source name
   */
  private extractDomain(sourceName: string): string {
    return sourceName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 50) + '.com'
  }

  /**
   * Map category to standard format
   */
  private mapCategory(category: string): string {
    const categoryMap: Record<string, string> = {
      technology: 'Technology',
      tech: 'Technology',
      sports: 'Sports',
      sport: 'Sports',
      business: 'Business',
      finance: 'Business',
      entertainment: 'Showbiz',
      lifestyle: 'Lifestyle',
      health: 'Lifestyle',
    }

    return categoryMap[category.toLowerCase()] || 'Technology'
  }

  /**
   * Generate slug from title
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 100)
  }

  /**
   * Clean content
   */
  private cleanContent(content: string): string {
    return content
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\[.*?\]/g, '') // Remove [+1234 chars] type annotations
      .trim()
  }

  /**
   * Generate summary
   */
  private generateSummary(content: string): string {
    const cleaned = this.cleanContent(content)
    return cleaned.substring(0, 300).trim() + (cleaned.length > 300 ? '...' : '')
  }

  /**
   * Generate excerpt
   */
  private generateExcerpt(content: string): string {
    const cleaned = this.cleanContent(content)
    return cleaned.substring(0, 150).trim() + (cleaned.length > 150 ? '...' : '')
  }

  /**
   * Extract tags from article
   */
  private extractTags(article: NewsAPIArticle): string[] {
    const tags: string[] = []

    // Extract from title
    const titleWords = article.title
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 4)
      .slice(0, 3)

    tags.push(...titleWords)

    // Add source as tag
    if (article.source.name) {
      tags.push(article.source.name.toLowerCase().replace(/\s+/g, '-'))
    }

    // Ensure at least one tag
    if (tags.length === 0) {
      tags.push('news')
    }

    return [...new Set(tags)].slice(0, 10)
  }

  /**
   * Check rate limit
   */
  private checkRateLimit(): boolean {
    const now = new Date()
    const hoursSinceReset = (now.getTime() - this.lastResetTime.getTime()) / (1000 * 60 * 60)

    // Reset counter every 24 hours
    if (hoursSinceReset >= 24) {
      this.requestCount = 0
      this.lastResetTime = now
    }

    return this.requestCount < this.requestLimit
  }

  /**
   * Increment request count
   */
  private incrementRequestCount(): void {
    this.requestCount++
  }

  /**
   * Get remaining quota
   */
  getRemainingQuota(): number {
    return Math.max(0, this.requestLimit - this.requestCount)
  }
}

// Export singleton instance
let newsAPIService: NewsAPIService | null = null

export function getNewsAPIService(apiKey?: string): NewsAPIService {
  if (!newsAPIService) {
    const key = apiKey || process.env.NEWS_API_KEY
    if (!key) {
      throw new Error('NewsAPI key is required')
    }
    newsAPIService = new NewsAPIService({ apiKey: key })
  }
  return newsAPIService
}

export default NewsAPIService
