'use client';

import { useState, useEffect, memo } from 'react';
import Link from 'next/link';
import styles from './CategorySection.module.css';
import ArticleCard from './ArticleCard';
import { ArticleResponse } from '@/lib/api';

interface CategorySectionProps {
  category: string;
  initialArticles?: ArticleResponse[];
}

function CategorySection({ category, initialArticles = [] }: CategorySectionProps) {
  const [articles, setArticles] = useState<ArticleResponse[]>(initialArticles);
  const [isLoading, setIsLoading] = useState(initialArticles.length === 0);

  const categoryClass = category.toLowerCase().replace(/\s+/g, '');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <section className={styles.section}>
        <div className={styles.header}>
          <h3 className={`${styles.title} ${styles[categoryClass]}`}>
            What&apos;s Hot In {category}
          </h3>
        </div>
        <div className={styles.loadingState}>
          <div className={styles.spinner} />
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h3 className={`${styles.title} ${styles[categoryClass]}`}>
          What&apos;s Hot In {category}
        </h3>
        <Link href={`/category/${category.toLowerCase()}`} className={styles.viewAllBtn}>
          View All
        </Link>
      </div>
      <div className={styles.grid}>
        {articles.length > 0 ? (
          articles.map((article) => (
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
              }}
              size="small"
            />
          ))
        ) : (
          <p className={styles.noArticles}>No {category} articles available</p>
        )}
      </div>
    </section>
  );
}

export default memo(CategorySection)
