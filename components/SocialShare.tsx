'use client'

import { useState } from 'react'
import styles from './SocialShare.module.css'

interface SocialShareProps {
  title: string
  shares: number
}

export default function SocialShare({ title, shares }: SocialShareProps) {
  const [shareCount, setShareCount] = useState(shares)

  const handleShare = (platform: string) => {
    setShareCount(prev => prev + 1)
    
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const encodedUrl = encodeURIComponent(url)
    const encodedTitle = encodeURIComponent(title)
    
    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    }
    
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400')
    }
  }

  return (
    <div className={styles.share}>
      <h3 className={styles.title}>Share this article</h3>
      <div className={styles.buttons}>
        <button 
          className={styles.shareBtn}
          onClick={() => handleShare('twitter')}
          aria-label="Share on Twitter"
        >
          Twitter
        </button>
        <button 
          className={styles.shareBtn}
          onClick={() => handleShare('facebook')}
          aria-label="Share on Facebook"
        >
          Facebook
        </button>
        <button 
          className={styles.shareBtn}
          onClick={() => handleShare('linkedin')}
          aria-label="Share on LinkedIn"
        >
          LinkedIn
        </button>
      </div>
      <p className={styles.count}>{shareCount.toLocaleString()} shares</p>
    </div>
  )
}
