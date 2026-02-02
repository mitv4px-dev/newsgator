import Link from 'next/link';
import Header from '@/components/Header';
import ArticleReader from '@/components/ArticleReader';
import RelatedArticles from '@/components/RelatedArticles';
import Footer from '@/components/Footer';
import EngagementBar from '@/components/EngagementBar';
import ReadingProgress from '@/components/ReadingProgress';
import { fetchArticleBySlug } from '@/lib/api';
import styles from './page.module.css';

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ArticlePage({ params }: ArticlePageProps): Promise<JSX.Element> {
  const { slug } = await params;
  
  // Fetch article on server side
  const article = await fetchArticleBySlug(slug);

  if (!article) {
    return (
      <>
        <Header />
        <div className={styles.errorContainer}>
          <h1>Article not found</h1>
          <p>The article you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link href="/" className={styles.backLink}>
            ← Back to Home
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  // Transform API response to match ArticleReader props
  const articleForReader = {
    id: article._id,
    slug: article.slug,
    title: article.title,
    content: article.content,
    summary: article.summary,
    excerpt: article.excerpt,
    author: article.author,
    source: {
      id: article.source?.domain || 'unknown',
      name: article.source?.name || 'Unknown Source',
      domain: article.source?.domain || 'unknown.com',
      reputation: article.source?.reputation || 0,
      credibilityScore: article.source?.credibilityScore || 0,
    },
    publishedAt: new Date(article.publishedAt),
    updatedAt: new Date(article.updatedAt),
    category: article.category as 'Technology' | 'Sports' | 'Business' | 'Lifestyle' | 'Showbiz' | 'All',
    tags: article.tags,
    images: [],
    videos: [],
    trustScore: article.trustScore,
    confirmations: [],
    views: article.views,
    shares: article.shares,
    comments: article.comments,
    reactions: article.reactions,
    relevantLocations: article.relevantLocations || [],
  };

  return (
    <>
      <Header />
      {article.content && (
        <ReadingProgress content={article.content} />
      )}
      <ArticleReader article={articleForReader} />
      <EngagementBar 
        articleId={article._id}
        initialViews={article.views}
        initialShares={article.shares}
        initialReactions={article.reactions}
      />
      <RelatedArticles category={article.category} currentArticleId={article._id} />
      <Footer />
    </>
  );
}
