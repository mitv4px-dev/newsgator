import Article from '../models/Article'
import UserProfile, { IUserProfile } from '../models/UserProfile'

interface ReadingInteraction {
  articleId: string
  timeSpent: number
  scrollDepth: number
  completed: boolean
}

interface PersonalizedFeed {
  featuredArticles: any[]
  categoryFeeds: { category: string; articles: any[] }[]
  trendingTopics: string[]
  recommendedArticles: any[]
}

export class RecommendationService {
  /**
   * Track user reading interaction
   */
  async trackReading(userId: string, interaction: ReadingInteraction): Promise<void> {
    try {
      let profile = await UserProfile.findOne({ userId })

      if (!profile) {
        profile = new UserProfile({
          userId,
          readingHistory: [],
          preferences: { categories: [], tags: [], sources: [] },
          engagementPatterns: {
            averageReadTime: 0,
            preferredCategories: new Map(),
            preferredTags: new Map(),
            readingTimes: [],
          },
        })
      }

      // Add to reading history
      profile.readingHistory.push({
        articleId: interaction.articleId,
        readAt: new Date(),
        timeSpent: interaction.timeSpent,
        scrollDepth: interaction.scrollDepth,
        completed: interaction.completed,
      })

      // Limit history to last 100 articles
      if (profile.readingHistory.length > 100) {
        profile.readingHistory = profile.readingHistory.slice(-100)
      }

      // Get article details to update preferences
      const article = await Article.findById(interaction.articleId)
      if (article) {
        // Update category preferences
        const categoryCount = profile.engagementPatterns.preferredCategories.get(article.category) || 0
        profile.engagementPatterns.preferredCategories.set(article.category, categoryCount + 1)

        // Update tag preferences
        article.tags.forEach(tag => {
          const tagCount = profile.engagementPatterns.preferredTags.get(tag) || 0
          profile.engagementPatterns.preferredTags.set(tag, tagCount + 1)
        })

        // Update average read time
        const totalReadTime = profile.readingHistory.reduce((sum, h) => sum + h.timeSpent, 0)
        profile.engagementPatterns.averageReadTime = totalReadTime / profile.readingHistory.length
      }

      await profile.save()
    } catch (error) {
      console.error('Error tracking reading interaction:', error)
      throw error
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(
    userId: string,
    preferences: {
      categories?: string[]
      tags?: string[]
      sources?: string[]
      trustThreshold?: number
    }
  ): Promise<IUserProfile> {
    try {
      let profile = await UserProfile.findOne({ userId })

      if (!profile) {
        profile = new UserProfile({
          userId,
          preferences: { categories: [], tags: [], sources: [] },
        })
      }

      if (preferences.categories) {
        profile.preferences.categories = preferences.categories
      }
      if (preferences.tags) {
        profile.preferences.tags = preferences.tags
      }
      if (preferences.sources) {
        profile.preferences.sources = preferences.sources
      }
      if (preferences.trustThreshold !== undefined) {
        profile.trustThreshold = preferences.trustThreshold
      }

      await profile.save()
      return profile
    } catch (error) {
      console.error('Error updating preferences:', error)
      throw error
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string): Promise<IUserProfile | null> {
    try {
      return await UserProfile.findOne({ userId })
    } catch (error) {
      console.error('Error getting user profile:', error)
      throw error
    }
  }

  /**
   * Generate personalized feed for user
   */
  async generatePersonalizedFeed(userId: string, limit: number = 20): Promise<PersonalizedFeed> {
    try {
      const profile = await UserProfile.findOne({ userId })

      // If no profile, return general trending content
      if (!profile) {
        return this.generateDefaultFeed(limit)
      }

      // Get top preferred categories
      const preferredCategories = Array.from(profile.engagementPatterns.preferredCategories.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([category]) => category)

      // Get top preferred tags
      const preferredTags = Array.from(profile.engagementPatterns.preferredTags.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([tag]) => tag)

      // Build recommendation query
      const query: any = {
        trustScore: { $gte: profile.trustThreshold },
      }

      // Exclude recently read articles
      const recentArticleIds = profile.readingHistory.slice(-20).map(h => h.articleId)
      if (recentArticleIds.length > 0) {
        query._id = { $nin: recentArticleIds }
      }

      // Get personalized articles based on preferences
      const personalizedQuery = {
        ...query,
        $or: [
          { category: { $in: preferredCategories } },
          { tags: { $in: preferredTags } },
        ],
      }

      const recommendedArticles = await Article.find(personalizedQuery)
        .sort({ publishedAt: -1, trustScore: -1 })
        .limit(limit)
        .lean()

      // Get featured articles (high trust score, recent)
      const featuredArticles = await Article.find({
        trustScore: { $gte: 80 },
        publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })
        .sort({ trustScore: -1, publishedAt: -1 })
        .limit(5)
        .lean()

      // Get category-specific feeds
      const categoryFeeds = await Promise.all(
        preferredCategories.map(async category => {
          const articles = await Article.find({
            category,
            trustScore: { $gte: profile.trustThreshold },
          })
            .sort({ publishedAt: -1 })
            .limit(5)
            .lean()

          return { category, articles }
        })
      )

      // Get trending topics (most common tags in recent articles)
      const recentArticles = await Article.find({
        publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })
        .select('tags')
        .lean()

      const tagCounts = new Map<string, number>()
      recentArticles.forEach(article => {
        article.tags.forEach(tag => {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
        })
      })

      const trendingTopics = Array.from(tagCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag]) => tag)

      return {
        featuredArticles,
        categoryFeeds,
        trendingTopics,
        recommendedArticles,
      }
    } catch (error) {
      console.error('Error generating personalized feed:', error)
      throw error
    }
  }

  /**
   * Generate default feed for users without profile
   */
  private async generateDefaultFeed(limit: number = 20): Promise<PersonalizedFeed> {
    try {
      // Get recent high-quality articles
      const featuredArticles = await Article.find({
        trustScore: { $gte: 70 },
        publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })
        .sort({ trustScore: -1, publishedAt: -1 })
        .limit(5)
        .lean()

      // Get articles from each category
      const categories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz']
      const categoryFeeds = await Promise.all(
        categories.map(async category => {
          const articles = await Article.find({ category })
            .sort({ publishedAt: -1 })
            .limit(5)
            .lean()

          return { category, articles }
        })
      )

      // Get trending topics
      const recentArticles = await Article.find({
        publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })
        .select('tags')
        .lean()

      const tagCounts = new Map<string, number>()
      recentArticles.forEach(article => {
        article.tags.forEach(tag => {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
        })
      })

      const trendingTopics = Array.from(tagCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag]) => tag)

      // Get general recommended articles
      const recommendedArticles = await Article.find()
        .sort({ publishedAt: -1, trustScore: -1 })
        .limit(limit)
        .lean()

      return {
        featuredArticles,
        categoryFeeds,
        trendingTopics,
        recommendedArticles,
      }
    } catch (error) {
      console.error('Error generating default feed:', error)
      throw error
    }
  }

  /**
   * Get similar articles based on content
   */
  async getSimilarArticles(articleId: string, limit: number = 5): Promise<any[]> {
    try {
      const article = await Article.findById(articleId)
      if (!article) {
        return []
      }

      // Find articles with similar tags or same category
      const similarArticles = await Article.find({
        _id: { $ne: articleId },
        $or: [
          { tags: { $in: article.tags } },
          { category: article.category },
        ],
      })
        .sort({ publishedAt: -1 })
        .limit(limit)
        .lean()

      return similarArticles
    } catch (error) {
      console.error('Error getting similar articles:', error)
      throw error
    }
  }

  /**
   * Get trending articles
   */
  async getTrendingArticles(limit: number = 10): Promise<any[]> {
    try {
      // Get recent articles with high engagement (views, shares)
      // For now, use trust score and recency as proxy
      const trendingArticles = await Article.find({
        publishedAt: { $gte: new Date(Date.now() - 48 * 60 * 60 * 1000) },
      })
        .sort({ trustScore: -1, views: -1, shares: -1, publishedAt: -1 })
        .limit(limit)
        .lean()

      return trendingArticles
    } catch (error) {
      console.error('Error getting trending articles:', error)
      throw error
    }
  }
}

export default new RecommendationService()
