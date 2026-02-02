'use client';

import { useState, useEffect } from 'react';
import styles from './TrendingBadge.module.css';

interface TrendingBadgeProps {
  views: number;
  publishedAt: string;
  engagementScore?: number;
}

export default function TrendingBadge({ views, publishedAt, engagementScore = 0 }: TrendingBadgeProps) {
  const [badgeType, setBadgeType] = useState<'hot' | 'trending' | 'new' | null>(null);

  useEffect(() => {
    const now = new Date();
    const published = new Date(publishedAt);
    const hoursAgo = (now.getTime() - published.getTime()) / (1000 * 60 * 60);

    // Determine badge type based on various factors
    if (hoursAgo <= 2) {
      setBadgeType('new');
    } else if (views > 1000 && engagementScore > 50) {
      setBadgeType('hot');
    } else if (views > 500 || engagementScore > 25) {
      setBadgeType('trending');
    } else {
      setBadgeType(null);
    }
  }, [views, publishedAt, engagementScore]);

  if (!badgeType) return null;

  const getBadgeConfig = () => {
    switch (badgeType) {
      case 'hot':
        return { emoji: '🔥', text: 'HOT', color: 'hot' };
      case 'trending':
        return { emoji: '📈', text: 'TRENDING', color: 'trending' };
      case 'new':
        return { emoji: '✨', text: 'NEW', color: 'new' };
      default:
        return null;
    }
  };

  const config = getBadgeConfig();
  if (!config) return null;

  return (
    <div className={`${styles.badge} ${styles[config.color]}`}>
      <span className={styles.emoji}>{config.emoji}</span>
      <span className={styles.text}>{config.text}</span>
    </div>
  );
}