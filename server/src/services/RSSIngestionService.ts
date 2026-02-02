import Parser from 'rss-parser'
import * as cheerio from 'cheerio'
import Article from '../models/Article'
import Source from '../models/Source'
import ContentFetchingService from './ContentFetchingService'

interface RSSFeedConfig {
  url: string
  sourceId: string
  sourceName: string
  category: string
}

export class RSSIngestionService {
  private parser: Parser
  private retryAttempts: number = 3
  private retryDelay: number = 1000 // Initial delay in ms

  constructor() {
    this.parser = new Parser({
      customFields: {
        item: [
          'media:content',
          'media:thumbnail',
          'content:encoded',
          'enclosure',
          'media:group',
        ],
      },
    })
  }

  /**
   * Fetch and process articles from an RSS feed
   */
  async ingestFeed(config: RSSFeedConfig): Promise<{ success: number; failed: number; articles: any[] }> {
    let success = 0
    let failed = 0
    const articles: any[] = []

    try {
      const feed = await this.fetchFeedWithRetry(config.url)

      for (const item of feed.items) {
        try {
          const article = await this.processArticle(item, config)
          if (article) {
            articles.push(article)
          }
          success++
        } catch (error) {
          console.error(`Failed to process article: ${item.title}`, error)
          failed++
        }
      }

      console.log(`RSS ingestion complete: ${success} success, ${failed} failed`)
    } catch (error) {
      console.error(`Failed to fetch RSS feed: ${config.url}`, error)
      throw error
    }

    return { success, failed, articles }
  }

  /**
   * Fetch RSS feed with exponential backoff retry logic
   */
  private async fetchFeedWithRetry(url: string, attempt: number = 1): Promise<Parser.Output<any>> {
    try {
      return await this.parser.parseURL(url)
    } catch (error) {
      if (attempt >= this.retryAttempts) {
        throw new Error(`Failed to fetch RSS feed after ${this.retryAttempts} attempts: ${url}`)
      }

      const delay = this.retryDelay * Math.pow(2, attempt - 1)
      console.log(`Retry attempt ${attempt} for ${url} after ${delay}ms`)
      
      await this.sleep(delay)
      return this.fetchFeedWithRetry(url, attempt + 1)
    }
  }

  /**
   * Process a single RSS item into an article
   */
  private async processArticle(item: any, config: RSSFeedConfig): Promise<any | null> {
    // Extract basic content from RSS
    const rssContent = item['content:encoded'] || item.content || item.description || ''
    const title = item.title || 'Untitled'
    const articleUrl = item.link || item.guid
    
    // Generate slug
    const slug = this.generateSlug(title)

    // Check if article already exists
    const existing = await Article.findOne({ slug })
    if (existing) {
      console.log(`Article already exists: ${title}`)
      return null
    }

    // Get or create source
    const source = await this.getOrCreateSource(config)

    // Extract images from RSS feed
    let images = this.extractImagesFromRSS(item, rssContent)

    // Try to fetch full content from the article URL
    let fullContent = this.cleanContent(rssContent)
    let author = item.creator || item.author || 'Unknown'

    if (articleUrl) {
      try {
        console.log(`Fetching full content for: ${title}`)
        const fetchedContent = await ContentFetchingService.fetchArticleContent(articleUrl)
        
        if (fetchedContent) {
          if (fetchedContent.content && fetchedContent.content.length > fullContent.length) {
            fullContent = fetchedContent.content
          }
          if (fetchedContent.author && fetchedContent.author !== 'Unknown') {
            author = fetchedContent.author
          }
          // Merge images from both sources
          if (fetchedContent.images && fetchedContent.images.length > 0) {
            images = [...new Set([...images, ...fetchedContent.images])].slice(0, 5)
          }
          console.log(`✅ Full content fetched for: ${title} (${fullContent.length} chars, ${images.length} images)`)
        } else {
          console.log(`⚠️ Using RSS content for: ${title} (${fullContent.length} chars)`)
        }
      } catch (error) {
        console.error(`❌ Failed to fetch full content for: ${title}`, error)
        // Fall back to RSS content
      }
    }

    // Create article with featured image
    const articleData: any = {
      slug,
      title,
      content: fullContent,
      summary: this.generateSummary(fullContent),
      excerpt: this.generateExcerpt(fullContent),
      author,
      source: {
        id: source._id.toString(),
        name: source.name,
        domain: source.domain,
        reputation: source.reputation,
        credibilityScore: source.credibilityScore,
        rssUrl: config.url,
      },
      publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      category: config.category,
      tags: this.extractTags(item),
      trustScore: source.reputation,
      relevantLocations: [],
    }

    // Add featured image if available
    if (images.length > 0) {
      articleData.featuredImage = {
        url: images[0],
        alt: title,
      }
    }

    const article = new Article(articleData)
    await article.save()
    console.log(`Article saved: ${title} ${images.length > 0 ? '🖼️' : ''}`)
    
    return article
  }

  /**
   * Get existing source or create new one
   */
  private async getOrCreateSource(config: RSSFeedConfig): Promise<any> {
    let source = await Source.findOne({ name: config.sourceName })

    if (!source) {
      const domain = new URL(config.url).hostname
      source = new Source({
        name: config.sourceName,
        domain,
        reputation: 70,
        credibilityScore: 75,
        rssUrl: config.url,
      })
      await source.save()
    }

    return source
  }

  /**
   * Generate URL-friendly slug from title
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 100)
  }

  /**
   * Clean HTML content
   */
  private cleanContent(content: string): string {
    // Remove HTML tags (basic cleaning)
    return content
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim()
  }

  /**
   * Generate summary from content
   */
  private generateSummary(content: string): string {
    const cleaned = this.cleanContent(content)
    return cleaned.substring(0, 300).trim() + (cleaned.length > 300 ? '...' : '')
  }

  /**
   * Generate excerpt from content
   */
  private generateExcerpt(content: string): string {
    const cleaned = this.cleanContent(content)
    return cleaned.substring(0, 150).trim() + (cleaned.length > 150 ? '...' : '')
  }

  /**
   * Extract tags from RSS item
   */
  private extractTags(item: any): string[] {
    const tags: string[] = []

    if (item.categories) {
      tags.push(...item.categories)
    }

    if (item.keywords) {
      tags.push(...item.keywords.split(',').map((k: string) => k.trim()))
    }

    // Ensure at least one tag
    if (tags.length === 0) {
      tags.push('news')
    }

    return tags.slice(0, 10) // Limit to 10 tags
  }

  /**
   * Extract images from RSS feed item
   */
  private extractImagesFromRSS(item: any, content: string): string[] {
    const images: string[] = []

    // Try enclosure (common in RSS 2.0)
    if (item.enclosure && item.enclosure.url && this.isImageUrl(item.enclosure.url)) {
      images.push(item.enclosure.url)
    }

    // Try media:content (Media RSS)
    if (item['media:content']) {
      const mediaContent = Array.isArray(item['media:content']) 
        ? item['media:content'] 
        : [item['media:content']]
      
      for (const media of mediaContent) {
        if (media.$ && media.$.url && this.isImageUrl(media.$.url)) {
          images.push(media.$.url)
        }
      }
    }

    // Try media:thumbnail
    if (item['media:thumbnail']) {
      const thumbnail = Array.isArray(item['media:thumbnail'])
        ? item['media:thumbnail'][0]
        : item['media:thumbnail']
      
      if (thumbnail.$ && thumbnail.$.url) {
        images.push(thumbnail.$.url)
      }
    }

    // Try media:group
    if (item['media:group'] && item['media:group']['media:content']) {
      const groupContent = Array.isArray(item['media:group']['media:content'])
        ? item['media:group']['media:content']
        : [item['media:group']['media:content']]
      
      for (const media of groupContent) {
        if (media.$ && media.$.url && this.isImageUrl(media.$.url)) {
          images.push(media.$.url)
        }
      }
    }

    // Extract from content:encoded or description HTML
    if (content) {
      const $ = cheerio.load(content)
      $('img').each((_, el) => {
        const src = $(el).attr('src')
        if (src && this.isImageUrl(src)) {
          images.push(src)
        }
      })
    }

    // Remove duplicates and limit
    return [...new Set(images)].slice(0, 5)
  }

  /**
   * Check if URL is an image
   */
  private isImageUrl(url: string): boolean {
    if (!url) return false
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
    const lowerUrl = url.toLowerCase()
    return imageExtensions.some(ext => lowerUrl.includes(ext)) ||
           lowerUrl.includes('image') ||
           lowerUrl.includes('img')
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * Ingest from multiple feeds
   */
  async ingestMultipleFeeds(configs: RSSFeedConfig[]): Promise<void> {
    console.log(`Starting ingestion for ${configs.length} feeds`)

    const results = await Promise.allSettled(
      configs.map(config => this.ingestFeed(config))
    )

    let totalSuccess = 0
    let totalFailed = 0

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        totalSuccess += result.value.success
        totalFailed += result.value.failed
      } else {
        console.error(`Feed ${configs[index].url} failed:`, result.reason)
      }
    })

    console.log(`Total ingestion: ${totalSuccess} success, ${totalFailed} failed`)
  }
}

export default new RSSIngestionService()
