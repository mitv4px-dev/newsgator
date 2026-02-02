'use client'

import { memo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Icon from '@/components/Icon'
import styles from './ArticleCard.module.css'
import TrustBadge from './TrustBadge'
import TrendingBadge from './TrendingBadge'

interface Article {
  id: string
  slug?: string
  title: string
  category: string
  date: string
  image?: string
  trustScore?: number
  confirmationCount?: number
  factCheckStatus?: 'verified' | 'disputed' | 'unverified'
  views?: number
  publishedAt?: string
  summary?: string
}

interface ArticleCardProps {
  article: Article
  size?: 'small' | 'large'
  priority?: boolean
}

function ArticleCard({ article, size = 'large', priority = false }: ArticleCardProps) {
  // Use provided slug or generate from title
  const slug = article.slug || article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  
  // Get category class for color coding
  const categoryClass = article.category.toLowerCase().replace(/\s+/g, '')
  
  // Calculate reading time (average 200 words per minute)
  const readingTime = article.summary ? Math.ceil(article.summary.split(/\s+/).length / 200) : 3;
  
  return (
    <Link href={`/article/${slug}`} className={styles.cardLink}>
      <article className={`${styles.card} ${styles[size]}`}>
        {article.image && (
          <div className={styles.imageContainer}>
            <Image
              src={article.image}
              alt={article.title}
              fill
              className={styles.image}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              loading={priority ? 'eager' : 'lazy'}
              priority={priority}
            />
            <div className={styles.imageOverlay} />
            <div className={styles.badges}>
              {article.views && article.publishedAt && (
                <TrendingBadge 
                  views={article.views} 
                  publishedAt={article.publishedAt}
                  engagementScore={article.trustScore}
                />
              )}
            </div>
          </div>
        )}
        <div className={styles.content}>
          <div className={styles.meta}>
            <span className={`${styles.category} ${styles[categoryClass]}`}>
              {article.category}
            </span>
            {article.trustScore !== undefined && (
              <TrustBadge
                trustScore={article.trustScore}
                confirmationCount={article.confirmationCount}
                factCheckStatus={article.factCheckStatus}
                showDetails={false}
              />
            )}
          </div>
          <div className={styles.articleInfo}>
            <div className={styles.date}>{article.date}</div>
            <div className={styles.readingTime}>
              <Icon name="book-open" size={14} color="secondary" />
              {readingTime} min read
            </div>
          </div>
          <h3 className={styles.title}>{article.title}</h3>
          {article.summary && size === 'large' && (
            <p className={styles.summary}>
              {article.summary.length > 120 
                ? `${article.summary.substring(0, 120)}...` 
                : article.summary
              }
            </p>
          )}
        </div>
      </article>
    </Link>
  )
}

export default memo(ArticleCard)
