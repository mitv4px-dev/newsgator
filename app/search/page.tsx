'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import SearchBar from '@/components/SearchBar';
import ArticleCard from '@/components/ArticleCard';
import { ArticleResponse } from '@/lib/api';
import styles from './page.module.css';

interface SearchFilters {
  category: string;
  dateRange: string;
  sortBy: string;
}

function SearchContent(): JSX.Element {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  
  const [results, setResults] = useState<ArticleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<SearchFilters>({
    category: '',
    dateRange: '',
    sortBy: 'relevance',
  });

  const categories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz', 'World'];
  const dateRanges = [
    { value: '', label: 'Any time' },
    { value: '24h', label: 'Past 24 hours' },
    { value: '7d', label: 'Past week' },
    { value: '30d', label: 'Past month' },
  ];
  const sortOptions = [
    { value: 'relevance', label: 'Most relevant' },
    { value: 'date', label: 'Most recent' },
    { value: 'trust', label: 'Highest trust' },
  ];

  const performSearch = useCallback(async () => {
    if (!query) {
      setResults([]);
      setTotalResults(0);
      return;
    }

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        q: query,
        page: page.toString(),
        limit: '20',
      });

      if (filters.category) params.append('category', filters.category);
      if (filters.dateRange) params.append('dateRange', filters.dateRange);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/search?${params}`
      );

      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
        setTotalResults(data.total || 0);
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [query, page, filters]);

  useEffect(() => {
    performSearch();
  }, [performSearch]);

  const handleSearch = (newQuery: string) => {
    router.push(`/search?q=${encodeURIComponent(newQuery)}`);
    setPage(1);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className={styles.searchPage}>
      <div className={styles.searchHeader}>
        <SearchBar
          initialQuery={query}
          onSearch={handleSearch}
          showSuggestions={false}
        />
      </div>

      {query && (
        <>
          <div className={styles.filtersBar}>
            <div className={styles.filterGroup}>
              <label htmlFor="category-filter">Category</label>
              <select
                id="category-filter"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="date-filter">Date</label>
              <select
                id="date-filter"
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                className={styles.filterSelect}
              >
                {dateRanges.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="sort-filter">Sort by</label>
              <select
                id="sort-filter"
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className={styles.filterSelect}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.resultsInfo}>
            {isLoading ? (
              <span>Searching...</span>
            ) : (
              <span>
                {totalResults} result{totalResults !== 1 ? 's' : ''} for &quot;{query}&quot;
              </span>
            )}
          </div>

          <div className={styles.resultsGrid}>
            {isLoading ? (
              <div className={styles.loadingState}>
                <div className={styles.spinner} />
                <p>Searching articles...</p>
              </div>
            ) : results.length > 0 ? (
              results.map((article) => (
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
                <h3>No results found</h3>
                <p>Try adjusting your search terms or filters</p>
              </div>
            )}
          </div>

          {totalResults > 20 && (
            <div className={styles.pagination}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={styles.pageButton}
              >
                Previous
              </button>
              <span className={styles.pageInfo}>
                Page {page} of {Math.ceil(totalResults / 20)}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= Math.ceil(totalResults / 20)}
                className={styles.pageButton}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {!query && (
        <div className={styles.emptyState}>
          <h2>Search NewsGator</h2>
          <p>Find articles from trusted sources across all categories</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage(): JSX.Element {
  return (
    <Suspense fallback={<div className={styles.loadingState}>Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
