'use client';

import { useState, useEffect } from 'react';
import styles from './RelatedArticles.module.css';
import ArticleCard from './ArticleCard';
import { fetchCategoryArticles, ArticleResponse } from '@/lib/api';

interface RelatedArticlesProps {
  category: string;
  currentArticleId: string;
}

export default function RelatedArticles({ category, currentArticleId }: RelatedArticlesProps) {
  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRelatedArticles = async () => {
      try {
        const data = await fetchCategoryArticles(category, 6);
        // Filter out the current article
        const filtered = data.filter((article) => article._id !== currentArticleId);
        setArticles(filtered.slice(0, 3));
      } catch (error) {
        console.error('Failed to load related articles:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRelatedArticles();
  }, [category, currentArticleId]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <section className={styles.related}>
        <div className={styles.container}>
          <h2 className={styles.title}>Related Articles</h2>
          <div className={styles.loadingState}>
            <div className={styles.spinner} />
          </div>
        </div>
      </section>
    );
  }

  if (articles.length === 0) {
    return null;
  }

  return (
    <section className={styles.related}>
      <div className={styles.container}>
        <h2 className={styles.title}>Related Articles</h2>
        <div className={styles.grid}>
          {articles.map((article) => (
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
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
