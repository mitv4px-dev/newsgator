'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/Icon';
import styles from './EngagementBar.module.css';

interface EngagementBarProps {
  articleId: string;
  initialViews?: number;
  initialShares?: number;
  initialReactions?: {
    like: number;
    dislike: number;
    trust: number;
    question: number;
  };
}

export default function EngagementBar({ 
  articleId, 
  initialViews = 0, 
  initialShares = 0, 
  initialReactions = { like: 0, dislike: 0, trust: 0, question: 0 }
}: EngagementBarProps) {
  const [views, setViews] = useState(initialViews);
  const [shares, setShares] = useState(initialShares);
  const [reactions, setReactions] = useState(initialReactions);
  const [userReaction, setUserReaction] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Simulate real-time view updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance every 5 seconds
        setViews(prev => prev + Math.floor(Math.random() * 3) + 1);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleReaction = (type: keyof typeof reactions) => {
    if (userReaction === type) {
      // Remove reaction
      setReactions(prev => ({
        ...prev,
        [type]: Math.max(0, prev[type] - 1)
      }));
      setUserReaction(null);
    } else {
      // Add new reaction, remove old one
      setReactions(prev => {
        const newReactions = { ...prev };
        if (userReaction) {
          newReactions[userReaction as keyof typeof reactions] = Math.max(0, newReactions[userReaction as keyof typeof reactions] - 1);
        }
        newReactions[type] = newReactions[type] + 1;
        return newReactions;
      });
      setUserReaction(type);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Check out this article',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
    setShares(prev => prev + 1);
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // Here you would typically save to localStorage or user account
  };

  return (
    <div className={styles.engagementBar}>
      <div className={styles.stats}>
        <span className={styles.stat}>
          <Icon name="eye" size={16} color="secondary" aria-label="Views" />
          <span className={styles.statCount}>{views.toLocaleString()}</span>
        </span>
        <span className={styles.stat}>
          <Icon name="share" size={16} color="secondary" aria-label="Shares" />
          <span className={styles.statCount}>{shares}</span>
        </span>
      </div>

      <div className={styles.reactions}>
        <button 
          className={`${styles.reactionBtn} ${userReaction === 'like' ? styles.active : ''}`}
          onClick={() => handleReaction('like')}
          title="Like this article"
        >
          <Icon 
            name="thumbs-up" 
            size={16} 
            color={userReaction === 'like' ? 'accent' : 'secondary'}
            variant={userReaction === 'like' ? 'solid' : 'stroke'}
          />
          {reactions.like}
        </button>
        <button 
          className={`${styles.reactionBtn} ${userReaction === 'trust' ? styles.active : ''}`}
          onClick={() => handleReaction('trust')}
          title="Trust this source"
        >
          <Icon 
            name="check-verified" 
            size={16} 
            color={userReaction === 'trust' ? 'success' : 'secondary'}
            variant={userReaction === 'trust' ? 'solid' : 'stroke'}
          />
          {reactions.trust}
        </button>
        <button 
          className={`${styles.reactionBtn} ${userReaction === 'question' ? styles.active : ''}`}
          onClick={() => handleReaction('question')}
          title="Question this article"
        >
          <Icon 
            name="question-circle" 
            size={16} 
            color={userReaction === 'question' ? 'warning' : 'secondary'}
            variant={userReaction === 'question' ? 'solid' : 'stroke'}
          />
          {reactions.question}
        </button>
        <button 
          className={`${styles.reactionBtn} ${userReaction === 'dislike' ? styles.active : ''}`}
          onClick={() => handleReaction('dislike')}
          title="Dislike this article"
        >
          <Icon 
            name="thumbs-down" 
            size={16} 
            color={userReaction === 'dislike' ? 'error' : 'secondary'}
            variant={userReaction === 'dislike' ? 'solid' : 'stroke'}
          />
          {reactions.dislike}
        </button>
      </div>

      <div className={styles.actions}>
        <button 
          className={`${styles.actionBtn} ${isBookmarked ? styles.bookmarked : ''}`}
          onClick={handleBookmark}
          title={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
        >
          <Icon 
            name={isBookmarked ? 'bookmark' : 'bookmark-outline'} 
            size={16} 
            color={isBookmarked ? 'accent' : 'secondary'}
            variant={isBookmarked ? 'solid' : 'stroke'}
          />
        </button>
        <button 
          className={styles.actionBtn}
          onClick={handleShare}
          title="Share article"
        >
          <Icon name="share" size={16} color="secondary" />
        </button>
      </div>
    </div>
  );
}