import UserProfile, { IUserProfile } from '../models/UserProfile';

class PreferenceService {
  /**
   * Get or create user profile
   */
  async getOrCreateProfile(userId: string): Promise<IUserProfile> {
    let profile = await UserProfile.findOne({ userId });
    
    if (!profile) {
      profile = await UserProfile.create({ userId });
    }
    
    return profile;
  }

  /**
   * Update engagement patterns based on reading behavior
   */
  async updateEngagementPatterns(
    userId: string,
    articleId: string,
    category: string,
    tags: string[],
    timeSpent: number
  ): Promise<void> {
    const profile = await this.getOrCreateProfile(userId);

    // Update average read time
    const totalReadTime = profile.readingHistory.reduce(
      (sum, item) => sum + item.timeSpent,
      0
    );
    const newAverageReadTime =
      (totalReadTime + timeSpent) / (profile.readingHistory.length + 1);

    // Update preferred categories
    const categoryCount = profile.engagementPatterns.preferredCategories.get(category) || 0;
    profile.engagementPatterns.preferredCategories.set(category, categoryCount + 1);

    // Update preferred tags
    tags.forEach((tag) => {
      const tagCount = profile.engagementPatterns.preferredTags.get(tag) || 0;
      profile.engagementPatterns.preferredTags.set(tag, tagCount + 1);
    });

    // Update reading time patterns
    const hour = new Date().getHours();
    let timeOfDay: string;
    if (hour >= 5 && hour < 12) {
      timeOfDay = 'morning';
    } else if (hour >= 12 && hour < 17) {
      timeOfDay = 'afternoon';
    } else if (hour >= 17 && hour < 21) {
      timeOfDay = 'evening';
    } else {
      timeOfDay = 'night';
    }

    if (!profile.engagementPatterns.readingTimes.includes(timeOfDay)) {
      profile.engagementPatterns.readingTimes.push(timeOfDay);
    }

    profile.engagementPatterns.averageReadTime = newAverageReadTime;
    await profile.save();
  }

  /**
   * Get personalized content recommendations based on preferences
   */
  async getRecommendationCriteria(userId: string): Promise<{
    categories: string[];
    tags: string[];
    blockedSources: string[];
    trustThreshold: number;
  }> {
    const profile = await this.getOrCreateProfile(userId);

    // Get top categories from engagement patterns
    const topCategories = Array.from(profile.engagementPatterns.preferredCategories.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category]) => category);

    // Get top tags from engagement patterns
    const topTags = Array.from(profile.engagementPatterns.preferredTags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);

    // Combine explicit preferences with learned patterns
    const categories = [
      ...new Set([...profile.preferences.categories, ...topCategories]),
    ];
    const tags = [...new Set([...profile.preferences.tags, ...topTags])];

    return {
      categories,
      tags,
      blockedSources: profile.preferences.blockedSources,
      trustThreshold: profile.trustThreshold,
    };
  }

  /**
   * Check if user should receive notification based on settings
   */
  shouldNotify(
    profile: IUserProfile,
    notificationType: 'breaking' | 'topic' | 'digest'
  ): boolean {
    if (!profile.notificationSettings.enabled) {
      return false;
    }

    switch (notificationType) {
      case 'breaking':
        return profile.notificationSettings.breakingNews;
      case 'topic':
        return profile.notificationSettings.followedTopics;
      case 'digest':
        return profile.notificationSettings.dailyDigest;
      default:
        return false;
    }
  }

  /**
   * Get notification channels for user
   */
  getNotificationChannels(profile: IUserProfile): string[] {
    const channels: string[] = [];
    
    if (profile.notificationSettings.channels.email) {
      channels.push('email');
    }
    if (profile.notificationSettings.channels.push) {
      channels.push('push');
    }
    if (profile.notificationSettings.channels.inApp) {
      channels.push('inApp');
    }
    
    return channels;
  }

  /**
   * Check if article matches user's followed topics
   */
  matchesFollowedTopics(profile: IUserProfile, articleTags: string[]): boolean {
    if (profile.preferences.followedTopics.length === 0) {
      return false;
    }

    return articleTags.some((tag) =>
      profile.preferences.followedTopics.includes(tag)
    );
  }

  /**
   * Check if source is blocked by user
   */
  isSourceBlocked(profile: IUserProfile, sourceId: string): boolean {
    return profile.preferences.blockedSources.includes(sourceId);
  }

  /**
   * Get user's reading statistics
   */
  async getReadingStats(userId: string): Promise<{
    totalArticlesRead: number;
    averageReadTime: number;
    topCategories: { category: string; count: number }[];
    topTags: { tag: string; count: number }[];
    readingStreak: number;
  }> {
    const profile = await this.getOrCreateProfile(userId);

    const topCategories = Array.from(
      profile.engagementPatterns.preferredCategories.entries()
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category, count]) => ({ category, count }));

    const topTags = Array.from(profile.engagementPatterns.preferredTags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    // Calculate reading streak (consecutive days with reading activity)
    const readingStreak = this.calculateReadingStreak(profile.readingHistory);

    return {
      totalArticlesRead: profile.readingHistory.length,
      averageReadTime: profile.engagementPatterns.averageReadTime,
      topCategories,
      topTags,
      readingStreak,
    };
  }

  /**
   * Calculate consecutive days of reading activity
   */
  private calculateReadingStreak(
    readingHistory: IUserProfile['readingHistory']
  ): number {
    if (readingHistory.length === 0) {
      return 0;
    }

    const sortedDates = readingHistory
      .map((item) => item.readAt)
      .sort((a, b) => b.getTime() - a.getTime());

    let streak = 1;
    let currentDate = new Date(sortedDates[0]);
    currentDate.setHours(0, 0, 0, 0);

    for (let i = 1; i < sortedDates.length; i++) {
      const date = new Date(sortedDates[i]);
      date.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor(
        (currentDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (dayDiff === 1) {
        streak++;
        currentDate = date;
      } else if (dayDiff > 1) {
        break;
      }
    }

    return streak;
  }
}

export default new PreferenceService();
