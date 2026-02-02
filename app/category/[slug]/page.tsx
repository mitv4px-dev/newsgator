'use client';

import { useState, useEffect, use } from 'react';
import ArticleCard from '@/components/ArticleCard';
import { ArticleResponse } from '@/lib/api';
import styles from './page.module.css';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

const categoryColors: Record<string, string> = {
  technology: '#00aac1',
  sports: '#ff6038',
  business: '#164160',
  lifestyle: '#7d8b3e',
  showbiz: '#b7386f',
  world: '#2563eb',
};

export default function CategoryPage({ params }: CategoryPageProps): JSX.Element {
  const { slug } = use(params);
  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState('date');

  const categoryName = slug.charAt(0).toUpperCase() + slug.slice(1);
  const categoryColor = categoryColors[slug] || '#3b82f6';

  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/categories/${slug}/articles`
        );
        if (response.ok) {
          const data = await response.json();
          setArticles(data.articles || []);
        }
      } catch (error) {
        console.error('Failed to fetch articles:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [slug]);

  const sortedArticles = [...articles].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    }
    if (sortBy === 'trust') {
      return b.trustScore - a.trustScore;
    }
    return 0;
  });

  return (
    <div className={styles.categoryPage}>
      <div 
        className={styles.categoryHeader}
        style={{ '--category-color': categoryColor } as React.CSSProperties}
      >
        <h1 className={styles.categoryTitle}>{categoryName}</h1>
        <p className={styles.categoryDescription}>
          Latest {categoryName.toLowerCase()} news from trusted sources
        </p>
      </div>

      <div className={styles.controls}>
        <span className={styles.articleCount}>
          {articles.length} article{articles.length !== 1 ? 's' : ''}
        </span>
        <div className={styles.sortControl}>
          <label htmlFor="sort-select">Sort by:</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={styles.sortSelect}
          >
            <option value="date">Most recent</option>
            <option value="trust">Highest trust</option>
          </select>
        </div>
      </div>

      <div className={styles.articlesGrid}>
        {isLoading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner} />
            <p>Loading articles...</p>
          </div>
        ) : sortedArticles.length > 0 ? (
          sortedArticles.map((article) => (
            <ArticleCard
              key={article._id}
              article={{
                id: article._id,
                title: article.title,
                category: article.category,
                date: new Date(article.publishedAt).toLocaleDateString(),
                image: article.featuredImage?.url || article.imageUrl,
                trustScore: article.trustScore,
              }}
            />
          ))
        ) : (
          <div className={styles.emptyState}>
            <h3>No articles found</h3>
            <p>Check back later for {categoryName.toLowerCase()} news</p>
          </div>
        )}
      </div>
    </div>
  );
}
