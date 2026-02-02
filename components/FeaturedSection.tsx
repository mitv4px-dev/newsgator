'use client';

import { useState, useEffect, memo } from 'react';
import Link from 'next/link';
import styles from './FeaturedSection.module.css';
import ArticleCard from './ArticleCard';
import { ArticleResponse } from '@/lib/api';

interface FeaturedSectionProps {
  initialArticles?: ArticleResponse[];
}

function FeaturedSection({ initialArticles = [] }: FeaturedSectionProps) {
  const [articles, setArticles] = useState<ArticleResponse[]>(initialArticles.slice(1));
  const [heroArticle, setHeroArticle] = useState<ArticleResponse | null>(
    initialArticles.length > 0 ? initialArticles[0] : null
  );
  const [isLoading, setIsLoading] = useState(initialArticles.length === 0);

  if (isLoading) {
    return (
      <section className={styles.featured}>
        <div className={styles.loadingState}>
          <div className={styles.spinner} />
          <p>Loading featured articles...</p>
        </div>
      </section>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <section className={styles.featured}>
      {/* Hero Section */}
      {heroArticle && (
        <div 
          className={styles.heroSection}
          style={(heroArticle.featuredImage?.url || heroArticle.imageUrl) ? { backgroundImage: `url(${heroArticle.featuredImage?.url || heroArticle.imageUrl})` } : {}}
        >
          <div className={styles.heroContent}>
            <h2 className={styles.heroLabel}>Today&apos;s Update</h2>
            <h1 className={styles.heroTitle}>
              <Link href={`/article/${heroArticle.slug}`}>{heroArticle.title}</Link>
            </h1>
            <div className={styles.heroMeta}>
              <span className={styles.heroCategory}>{heroArticle.category}</span>
              <span className={styles.heroDate}>{formatDate(heroArticle.publishedAt)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Happening Today Section */}
      <div className={styles.happeningSection}>
        <h3 className={styles.sectionTitle}>Happening Today!</h3>
        <div className={styles.happeningGrid}>
          {articles.length > 0 ? (
            articles.map((article, index) => (
              <ArticleCard
                key={article._id}
                article={{
                  id: article._id,
                  slug: article.slug,
                  title: article.title,
                  category: article.category,
                  date: formatDate(article.publishedAt),
                  image: article.featuredImage?.url || article.imageUrl,
                  trustScore: article.trustScore,
                  confirmationCount: article.confirmationCount,
                  factCheckStatus: article.factCheckStatus === 'false' ? 'disputed' : article.factCheckStatus,
                  views: article.views,
                  publishedAt: article.publishedAt,
                  summary: article.summary,
                }}
                size="large"
                priority={index < 2}
              />
            ))
          ) : (
            <p className={styles.noArticles}>No articles available</p>
          )}
        </div>
        <div className={styles.readAllContainer}>
          <Link href="/category/all" className={styles.readAllBtn}>Read All Post</Link>
        </div>
      </div>
    </section>
  );
}

export default memo(FeaturedSection)
