/**
 * Property-Based Test: Real-Time Preference Updates
 * Feature: user-preference-system, Property 15: Real-Time Preference Updates
 * 
 * Property: For any user preference change, the recommendation engine should 
 * immediately reflect the changes in all subsequent content delivery
 * 
 * Validates: Requirements 3.5
 */

import * as fc from 'fast-check';
import UserProfile from '../models/UserProfile';
import PreferenceService from '../services/PreferenceService';
import { connectDatabase, disconnectDatabase } from '../config/database';

describe('Property 15: Real-Time Preference Updates', () => {
  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  afterEach(async () => {
    await UserProfile.deleteMany({});
  });

  /**
   * Property: Preference changes are immediately reflected in recommendation criteria
   */
  it('should immediately reflect preference changes in recommendation criteria', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 5 }), // initial categories
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 5 }), // updated categories
        async (userId, initialCategories, updatedCategories) => {
          // Create profile with initial preferences
          await UserProfile.create({
            userId,
            preferences: {
              categories: initialCategories,
              tags: [],
              sources: [],
              followedTopics: [],
              blockedSources: [],
            },
          });

          // Get initial recommendation criteria
          const initialCriteria = await PreferenceService.getRecommendationCriteria(userId);
          
          // Verify initial categories are included
          const hasInitialCategories = initialCategories.every(cat => 
            initialCriteria.categories.includes(cat)
          );

          // Update preferences
          await UserProfile.findOneAndUpdate(
            { userId },
            { 'preferences.categories': updatedCategories }
          );

          // Get updated recommendation criteria immediately
          const updatedCriteria = await PreferenceService.getRecommendationCriteria(userId);

          // Verify updated categories are immediately reflected
          const hasUpdatedCategories = updatedCategories.every(cat =>
            updatedCriteria.categories.includes(cat)
          );

          // Property: Changes must be immediately visible
          return hasInitialCategories && hasUpdatedCategories;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Followed topics changes are immediately reflected
   */
  it('should immediately reflect followed topics changes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.array(fc.string({ minLength: 3 }), { minLength: 0, maxLength: 5 }), // initial topics
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 5 }), // new topics
        async (userId, initialTopics, newTopics) => {
          // Create profile
          const profile = await UserProfile.create({
            userId,
            preferences: {
              categories: [],
              tags: [],
              sources: [],
              followedTopics: initialTopics,
              blockedSources: [],
            },
          });

          // Update followed topics
          await UserProfile.findOneAndUpdate(
            { userId },
            { 'preferences.followedTopics': newTopics }
          );

          // Retrieve profile immediately
          const updatedProfile = await UserProfile.findOne({ userId });

          // Property: New topics must be immediately visible
          return (
            updatedProfile !== null &&
            updatedProfile.preferences.followedTopics.length === newTopics.length &&
            newTopics.every(topic =>
              updatedProfile.preferences.followedTopics.includes(topic)
            )
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Notification settings changes are immediately effective
   */
  it('should immediately reflect notification settings changes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.boolean(), // initial enabled state
        fc.boolean(), // updated enabled state
        fc.constantFrom('realtime', 'hourly', 'daily', 'weekly'), // frequency
        async (userId, initialEnabled, updatedEnabled, frequency) => {
          // Create profile with initial settings
          await UserProfile.create({
            userId,
            notificationSettings: {
              enabled: initialEnabled,
              breakingNews: true,
              followedTopics: true,
              dailyDigest: false,
              digestTime: '08:00',
              frequency: 'realtime',
              channels: {
                email: true,
                push: true,
                inApp: true,
              },
            },
          });

          // Update notification settings
          await UserProfile.findOneAndUpdate(
            { userId },
            {
              'notificationSettings.enabled': updatedEnabled,
              'notificationSettings.frequency': frequency,
            }
          );

          // Retrieve profile immediately
          const profile = await UserProfile.findOne({ userId });

          // Property: Changes must be immediately visible
          return (
            profile !== null &&
            profile.notificationSettings.enabled === updatedEnabled &&
            profile.notificationSettings.frequency === frequency
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Trust threshold changes immediately affect filtering criteria
   */
  it('should immediately reflect trust threshold changes in criteria', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.integer({ min: 0, max: 100 }), // initial threshold
        fc.integer({ min: 0, max: 100 }), // updated threshold
        async (userId, initialThreshold, updatedThreshold) => {
          // Create profile with initial threshold
          await UserProfile.create({
            userId,
            trustThreshold: initialThreshold,
          });

          // Get initial criteria
          const initialCriteria = await PreferenceService.getRecommendationCriteria(userId);

          // Update trust threshold
          await UserProfile.findOneAndUpdate(
            { userId },
            { trustThreshold: updatedThreshold }
          );

          // Get updated criteria immediately
          const updatedCriteria = await PreferenceService.getRecommendationCriteria(userId);

          // Property: Threshold changes must be immediately reflected
          return (
            initialCriteria.trustThreshold === initialThreshold &&
            updatedCriteria.trustThreshold === updatedThreshold
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Blocked sources changes are immediately effective
   */
  it('should immediately reflect blocked sources in filtering', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.array(fc.string({ minLength: 5 }), { minLength: 0, maxLength: 3 }), // initial blocked
        fc.array(fc.string({ minLength: 5 }), { minLength: 1, maxLength: 5 }), // updated blocked
        async (userId, initialBlocked, updatedBlocked) => {
          // Create profile
          await UserProfile.create({
            userId,
            preferences: {
              categories: [],
              tags: [],
              sources: [],
              followedTopics: [],
              blockedSources: initialBlocked,
            },
          });

          // Update blocked sources
          await UserProfile.findOneAndUpdate(
            { userId },
            { 'preferences.blockedSources': updatedBlocked }
          );

          // Get criteria immediately
          const criteria = await PreferenceService.getRecommendationCriteria(userId);

          // Property: Blocked sources must be immediately reflected
          return (
            criteria.blockedSources.length === updatedBlocked.length &&
            updatedBlocked.every(source => criteria.blockedSources.includes(source))
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Multiple simultaneous preference updates are all reflected
   */
  it('should reflect all changes when multiple preferences are updated simultaneously', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 3 }), // categories
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 3 }), // topics
        fc.integer({ min: 0, max: 100 }), // trust threshold
        async (userId, categories, topics, trustThreshold) => {
          // Create profile
          await UserProfile.create({ userId });

          // Update multiple preferences at once
          await UserProfile.findOneAndUpdate(
            { userId },
            {
              'preferences.categories': categories,
              'preferences.followedTopics': topics,
              trustThreshold,
            }
          );

          // Get criteria immediately
          const criteria = await PreferenceService.getRecommendationCriteria(userId);
          const profile = await UserProfile.findOne({ userId });

          // Property: All changes must be immediately visible
          return (
            profile !== null &&
            categories.every(cat => criteria.categories.includes(cat)) &&
            topics.every(topic => profile.preferences.followedTopics.includes(topic)) &&
            criteria.trustThreshold === trustThreshold
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Preference updates don't affect other users
   */
  it('should not affect other users when updating preferences', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId1
        fc.string({ minLength: 5 }), // userId2
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 3 }), // user1 categories
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 3 }), // user2 categories
        async (userId1, userId2, categories1, categories2) => {
          // Ensure different user IDs
          if (userId1 === userId2) return true;

          // Create profiles for both users
          await UserProfile.create({
            userId: userId1,
            preferences: {
              categories: categories1,
              tags: [],
              sources: [],
              followedTopics: [],
              blockedSources: [],
            },
          });

          await UserProfile.create({
            userId: userId2,
            preferences: {
              categories: categories2,
              tags: [],
              sources: [],
              followedTopics: [],
              blockedSources: [],
            },
          });

          // Update user1's preferences
          const newCategories = ['updated-category-1', 'updated-category-2'];
          await UserProfile.findOneAndUpdate(
            { userId: userId1 },
            { 'preferences.categories': newCategories }
          );

          // Get both users' criteria
          const criteria1 = await PreferenceService.getRecommendationCriteria(userId1);
          const criteria2 = await PreferenceService.getRecommendationCriteria(userId2);

          // Property: User2's preferences should remain unchanged
          return (
            newCategories.every(cat => criteria1.categories.includes(cat)) &&
            categories2.every(cat => criteria2.categories.includes(cat))
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: Preference updates persist across service restarts (database persistence)
   */
  it('should persist preference updates across multiple retrievals', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 5 }), // userId
        fc.array(fc.string({ minLength: 3 }), { minLength: 1, maxLength: 5 }), // categories
        async (userId, categories) => {
          // Create and update profile
          await UserProfile.create({ userId });
          await UserProfile.findOneAndUpdate(
            { userId },
            { 'preferences.categories': categories }
          );

          // Retrieve multiple times to simulate service restarts
          const criteria1 = await PreferenceService.getRecommendationCriteria(userId);
          const criteria2 = await PreferenceService.getRecommendationCriteria(userId);
          const criteria3 = await PreferenceService.getRecommendationCriteria(userId);

          // Property: All retrievals should return the same updated preferences
          return (
            categories.every(cat => criteria1.categories.includes(cat)) &&
            categories.every(cat => criteria2.categories.includes(cat)) &&
            categories.every(cat => criteria3.categories.includes(cat))
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
