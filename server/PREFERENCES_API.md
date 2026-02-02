# User Preferences API

## Overview

The User Preferences system allows authenticated users to customize their NewsGator experience with topic following, notification settings, reading history tracking, and personalization controls.

## API Endpoints

All endpoints require authentication via Bearer token in the Authorization header.

### Get User Preferences
```
GET /api/preferences
```

Returns the user's complete preference profile including:
- Topic and category preferences
- Notification settings
- Trust threshold
- Location preferences

### Update Followed Topics
```
PUT /api/preferences/topics
Body: { "followedTopics": ["technology", "sports", ...] }
```

Follow or unfollow specific topics for personalized content.

### Update Category Preferences
```
PUT /api/preferences/categories
Body: { "categories": ["Technology", "Business", ...] }
```

Set preferred news categories.

### Update Notification Settings
```
PUT /api/preferences/notifications
Body: {
  "notificationSettings": {
    "enabled": true,
    "breakingNews": true,
    "followedTopics": true,
    "dailyDigest": false,
    "digestTime": "08:00",
    "frequency": "realtime",
    "channels": {
      "email": true,
      "push": true,
      "inApp": true
    }
  }
}
```

Configure notification preferences:
- **enabled**: Master switch for all notifications
- **breakingNews**: Receive breaking news alerts
- **followedTopics**: Get notified about followed topics
- **dailyDigest**: Receive daily summary email
- **digestTime**: Time for daily digest (HH:MM format)
- **frequency**: "realtime", "hourly", "daily", or "weekly"
- **channels**: Enable/disable email, push, and in-app notifications

### Update Trust Threshold
```
PUT /api/preferences/trust-threshold
Body: { "trustThreshold": 75 }
```

Set minimum trust score (0-100) for content filtering.

### Block/Unblock Sources
```
PUT /api/preferences/blocked-sources
Body: { "blockedSources": ["source-id-1", "source-id-2"] }
```

Block specific news sources from appearing in your feed.

### Get Reading History
```
GET /api/preferences/reading-history?limit=50&offset=0
```

Retrieve paginated reading history with article IDs, read times, and engagement metrics.

### Add to Reading History
```
POST /api/preferences/reading-history
Body: {
  "articleId": "article-123",
  "timeSpent": 120,
  "scrollDepth": 85,
  "completed": true
}
```

Track article reading behavior for personalization.

### Clear Reading History
```
DELETE /api/preferences/reading-history
```

Remove all reading history data.

### Get Reading Statistics
```
GET /api/preferences/stats
```

Returns analytics about reading behavior:
- Total articles read
- Average read time
- Top categories and tags
- Reading streak (consecutive days)

## PreferenceService

The `PreferenceService` provides business logic for:

- **Engagement Pattern Analysis**: Automatically learns from reading behavior
- **Recommendation Criteria**: Generates personalized content filters
- **Notification Logic**: Determines when and how to notify users
- **Reading Statistics**: Calculates streaks and preferences

### Key Methods

- `getOrCreateProfile(userId)`: Get or initialize user profile
- `updateEngagementPatterns(userId, articleId, category, tags, timeSpent)`: Learn from reading behavior
- `getRecommendationCriteria(userId)`: Get personalized content filters
- `shouldNotify(profile, notificationType)`: Check notification eligibility
- `getReadingStats(userId)`: Calculate reading analytics

## Data Model

The UserProfile model includes:

```typescript
{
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
    digestTime: string
    frequency: 'realtime' | 'hourly' | 'daily' | 'weekly'
    channels: {
      email: boolean
      push: boolean
      inApp: boolean
    }
  }
  readingHistory: [{
    articleId: string
    readAt: Date
    timeSpent: number
    scrollDepth: number
    completed: boolean
  }]
  engagementPatterns: {
    averageReadTime: number
    preferredCategories: Map<string, number>
    preferredTags: Map<string, number>
    readingTimes: string[]
  }
  trustThreshold: number
  locationPreferences: string[]
}
```

## Usage Examples

### Follow Topics
```bash
curl -X PUT http://localhost:3001/api/preferences/topics \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"followedTopics": ["artificial-intelligence", "climate-change"]}'
```

### Enable Breaking News Notifications
```bash
curl -X PUT http://localhost:3001/api/preferences/notifications \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notificationSettings": {
      "enabled": true,
      "breakingNews": true,
      "frequency": "realtime",
      "channels": {
        "push": true,
        "email": false,
        "inApp": true
      }
    }
  }'
```

### Track Article Reading
```bash
curl -X POST http://localhost:3001/api/preferences/reading-history \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "articleId": "tech-news-123",
    "timeSpent": 180,
    "scrollDepth": 95,
    "completed": true
  }'
```

## Integration Points

The preference system integrates with:

- **RecommendationEngine**: Uses preferences for personalized feeds
- **TrustEngine**: Filters content based on trust threshold
- **Real-Time Pipeline**: Determines notification delivery (future)
- **Search**: Personalizes search results based on preferences

## Requirements Satisfied

This implementation satisfies:
- **Requirement 3.1**: User interaction learning and behavior tracking
- **Requirement 3.4**: Transparent preference explanations
- **Requirement 3.5**: Immediate preference updates and reflection
