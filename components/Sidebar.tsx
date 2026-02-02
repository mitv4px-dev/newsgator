'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './Sidebar.module.css';
import { fetchTrendingArticles, ArticleResponse } from '@/lib/api';

export default function Sidebar() {
  const [staffPicks, setStaffPicks] = useState<ArticleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStaffPicks = async () => {
      try {
        const articles = await fetchTrendingArticles(5);
        setStaffPicks(articles);
      } catch (error) {
        console.error('Failed to load staff picks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStaffPicks();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const topContributors = [
    { name: 'Sarah Johnson', articles: 42 },
    { name: 'Michael Chen', articles: 38 },
    { name: 'Emma Williams', articles: 35 },
  ];

  return (
    <div className={styles.sidebar}>
      {/* Staff Picks Widget */}
      <div className={styles.widget}>
        <h3 className={styles.widgetTitle}>Staff Picks</h3>
        <div className={styles.staffPicks}>
          {isLoading ? (
            <div className={styles.loadingState}>
              <div className={styles.spinner} />
            </div>
          ) : staffPicks.length > 0 ? (
            staffPicks.map((article) => (
              <article key={article._id} className={styles.pickItem}>
                <div className={styles.pickCategory}>{article.category}</div>
                <h4 className={styles.pickTitle}>
                  <Link href={`/article/${article.slug}`}>{article.title}</Link>
                </h4>
                <div className={styles.pickDate}>{formatDate(article.publishedAt)}</div>
              </article>
            ))
          ) : (
            <p className={styles.noContent}>No articles available</p>
          )}
        </div>
      </div>

      {/* Newsletter Widget */}
      <div className={styles.widget}>
        <h3 className={styles.widgetTitle}>Newsletter</h3>
        <p className={styles.newsletterText}>
          Join the newsletter to receive the latest updates in your inbox.
        </p>
        <form className={styles.newsletterForm}>
          <input
            type="email"
            placeholder="Enter your email"
            className={styles.emailInput}
          />
          <button type="submit" className={styles.submitBtn}>
            SUBMIT
          </button>
        </form>
      </div>

      {/* Top Contributors Widget */}
      <div className={styles.widget}>
        <h3 className={styles.widgetTitle}>Top Contributors</h3>
        <div className={styles.contributors}>
          {topContributors.map((contributor, index) => (
            <div key={index} className={styles.contributor}>
              <div className={styles.contributorRank}>{index + 1}</div>
              <div className={styles.contributorInfo}>
                <div className={styles.contributorName}>{contributor.name}</div>
                <div className={styles.contributorCount}>
                  {contributor.articles} articles
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
