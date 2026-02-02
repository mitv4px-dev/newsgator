'use client';

import { useState, useEffect } from 'react';
import styles from './ReadingProgress.module.css';

interface ReadingProgressProps {
  content: string;
  className?: string;
}

export default function ReadingProgress({ content, className }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);
  const [readingTime, setReadingTime] = useState(0);

  // Calculate reading time (average 200 words per minute)
  useEffect(() => {
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / 200);
    setReadingTime(minutes);
  }, [content]);

  // Track scroll progress
  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      setProgress(Math.min(100, Math.max(0, scrollPercent)));
    };

    window.addEventListener('scroll', updateProgress);
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div className={`${styles.readingProgress} ${className || ''}`}>
      <div className={styles.progressBar}>
        <div 
          className={styles.progressFill} 
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className={styles.readingInfo}>
        <span className={styles.readingTime}>
          📖 {readingTime} min read
        </span>
        <span className={styles.progressText}>
          {Math.round(progress)}% complete
        </span>
      </div>
    </div>
  );
}