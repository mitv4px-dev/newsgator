'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/Icon';
import styles from './LiveActivityFeed.module.css';

interface Activity {
  id: string;
  type: 'view' | 'share' | 'reaction';
  articleTitle: string;
  count: number;
  timestamp: Date;
}

let activityCounter = 0;

export default function LiveActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  // Simulate live activity updates
  useEffect(() => {
    const generateActivity = (): Activity => {
      const types: Activity['type'][] = ['view', 'share', 'reaction'];
      const articles = [
        'Economic inequality study reveals surprising findings',
        'Tech breakthrough changes everything',
        'Sports world shocked by latest development',
        'Business leaders announce major partnership',
        'Lifestyle trends taking over social media'
      ];

      // Generate unique ID using timestamp + counter + random number
      activityCounter += 1;
      const uniqueId = `${Date.now()}-${activityCounter}-${Math.random().toString(36).substr(2, 9)}`;

      return {
        id: uniqueId,
        type: types[Math.floor(Math.random() * types.length)],
        articleTitle: articles[Math.floor(Math.random() * articles.length)],
        count: Math.floor(Math.random() * 50) + 1,
        timestamp: new Date()
      };
    };

    const interval = setInterval(() => {
      const newActivity = generateActivity();
      setActivities(prev => [newActivity, ...prev.slice(0, 4)]); // Keep only 5 most recent
    }, 3000 + Math.random() * 2000); // Random interval between 3-5 seconds

    // Initial activities - generate them with slight delays to ensure unique timestamps
    const initialActivities: Activity[] = [];
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const activity = generateActivity();
        initialActivities.push(activity);
        if (initialActivities.length === 3) {
          setActivities(initialActivities);
        }
      }, i * 10); // 10ms delay between each
    }

    return () => clearInterval(interval);
  }, []);

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'view': return 'eye';
      case 'share': return 'share';
      case 'reaction': return 'heart';
      default: return 'newspaper';
    }
  };

  const getActivityText = (activity: Activity) => {
    switch (activity.type) {
      case 'view':
        return `${activity.count} people are reading`;
      case 'share':
        return `Shared ${activity.count} times`;
      case 'reaction':
        return `${activity.count} reactions`;
      default:
        return 'New activity';
    }
  };

  if (!isVisible) return null;

  return (
    <div className={styles.activityFeed}>
      <div className={styles.header}>
        <h4 className={styles.title}>
          <Icon name="bell" size={16} color="error" />
          Live Activity
        </h4>
        <button 
          className={styles.closeBtn}
          onClick={() => setIsVisible(false)}
          aria-label="Close activity feed"
        >
          <Icon name="x" size={16} color="secondary" />
        </button>
      </div>
      
      <div className={styles.activities}>
        {activities.map((activity) => (
          <div key={activity.id} className={styles.activity}>
            <Icon 
              name={getActivityIcon(activity.type)} 
              size={16} 
              color="accent" 
              className={styles.activityIcon}
            />
            <div className={styles.activityContent}>
              <p className={styles.activityText}>
                {getActivityText(activity)}
              </p>
              <p className={styles.activityArticle}>
                {activity.articleTitle.length > 40 
                  ? `${activity.articleTitle.substring(0, 40)}...`
                  : activity.articleTitle
                }
              </p>
            </div>
            <span className={styles.activityTime}>
              {activity.timestamp.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}