'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchArticles, ArticleResponse } from '@/lib/api';
import ArticleCard from './ArticleCard';
import styles from './InfiniteScroll.module.css';

interface InfiniteScrollProps {
  category?: string;
  initialArticles?: ArticleResponse[];
}

export default function InfiniteScroll({ category, initialArticles = [] }: InfiniteScrollProps) {
  const [articles, setArticles] = useState<ArticleResponse[]>(initialArticles);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMoreArticles = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const nextPage = page + 1;
      const data = await fetchArticles({ 
        page: nextPage, 
        limit: 10,
        category: category 
      });

      if (data.articles.length === 0) {
        setHasMore(false);
      } else {
        setArticles(prev => [...prev, ...data.articles]);
        setPage(nextPage);
      }
    } catch (error) {
      console.error('Failed to load more articles:', error);
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore, category]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000
      ) {
        loadMoreArticles();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMoreArticles]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className={styles.infiniteScroll}>
      <div className={styles.articlesGrid}>
        {articles.map((article, index) => (
          <ArticleCard
            key={`${article._id}-${index}`}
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
            size={index % 3 === 0 ? 'large' : 'small'} // Vary sizes for visual interest
          />
        ))}
      </div>

      {loading && (
        <div className={styles.loadingMore}>
          <div className={styles.spinner} />
          <p>Loading more articles...</p>
        </div>
      )}

      {!hasMore && articles.length > 0 && (
        <div className={styles.endMessage}>
          <p>🎉 You&apos;ve reached the end! Check back later for more news.</p>
        </div>
      )}
    </div>
  );
}