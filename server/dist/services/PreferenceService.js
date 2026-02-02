"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const UserProfile_1 = __importDefault(require("../models/UserProfile"));
class PreferenceService {
    /**
     * Get or create user profile
     */
    async getOrCreateProfile(userId) {
        let profile = await UserProfile_1.default.findOne({ userId });
        if (!profile) {
            profile = await UserProfile_1.default.create({ userId });
        }
        return profile;
    }
    /**
     * Update engagement patterns based on reading behavior
     */
    async updateEngagementPatterns(userId, articleId, category, tags, timeSpent) {
        const profile = await this.getOrCreateProfile(userId);
        // Update average read time
        const totalReadTime = profile.readingHistory.reduce((sum, item) => sum + item.timeSpent, 0);
        const newAverageReadTime = (totalReadTime + timeSpent) / (profile.readingHistory.length + 1);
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
        let timeOfDay;
        if (hour >= 5 && hour < 12) {
            timeOfDay = 'morning';
        }
        else if (hour >= 12 && hour < 17) {
            timeOfDay = 'afternoon';
        }
        else if (hour >= 17 && hour < 21) {
            timeOfDay = 'evening';
        }
        else {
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
    async getRecommendationCriteria(userId) {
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
    shouldNotify(profile, notificationType) {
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
    getNotificationChannels(profile) {
        const channels = [];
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
    matchesFollowedTopics(profile, articleTags) {
        if (profile.preferences.followedTopics.length === 0) {
            return false;
        }
        return articleTags.some((tag) => profile.preferences.followedTopics.includes(tag));
    }
    /**
     * Check if source is blocked by user
     */
    isSourceBlocked(profile, sourceId) {
        return profile.preferences.blockedSources.includes(sourceId);
    }
    /**
     * Get user's reading statistics
     */
    async getReadingStats(userId) {
        const profile = await this.getOrCreateProfile(userId);
        const topCategories = Array.from(profile.engagementPatterns.preferredCategories.entries())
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
    calculateReadingStreak(readingHistory) {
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
            const dayDiff = Math.floor((currentDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
            if (dayDiff === 1) {
                streak++;
                currentDate = date;
            }
            else if (dayDiff > 1) {
                break;
            }
        }
        return streak;
    }
}
exports.default = new PreferenceService();
