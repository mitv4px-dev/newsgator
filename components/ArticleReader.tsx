import styles from './ArticleReader.module.css'
import SocialShare from './SocialShare'
import Breadcrumb from './Breadcrumb'
import TrustBadge from './TrustBadge'
import SourceAttribution from './SourceAttribution'

interface ArticleReaderProps {
  article: {
    title: string
    content: string
    author: string
    publishedAt: Date
    category: string
    tags: string[]
    views: number
    shares: number
    comments: number
    trustScore?: number
    confirmationCount?: number
    factCheckStatus?: 'verified' | 'disputed' | 'unverified'
    sources?: Array<{
      name: string
      domain: string
      reputation: number
    }>
  }
}

export default function ArticleReader({ article }: ArticleReaderProps) {
  const readingTime = Math.ceil((article.content || '').split(' ').length / 200)

  return (
    <article className={styles.article}>
      <div className={styles.container}>
        <Breadcrumb category={article.category} title={article.title} />
        
        <header className={styles.header}>
          <div className={styles.category}>{article.category}</div>
          <h1 className={styles.title}>{article.title}</h1>
          
          <div className={styles.meta}>
            <span className={styles.author}>By {article.author}</span>
            <span className={styles.date}>
              {article.publishedAt.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
            <span className={styles.readTime}>{readingTime} min read</span>
          </div>

          {article.trustScore !== undefined && (
            <div className={styles.trustSection}>
              <TrustBadge
                trustScore={article.trustScore}
                confirmationCount={article.confirmationCount}
                factCheckStatus={article.factCheckStatus}
                showDetails={true}
              />
            </div>
          )}

          {article.sources && article.sources.length > 0 && (
            <SourceAttribution
              sources={article.sources}
              confirmationCount={article.confirmationCount}
            />
          )}
        </header>

        <div className={styles.content} dangerouslySetInnerHTML={{ __html: article.content || '' }} />

        <footer className={styles.footer}>
          <div className={styles.tags}>
            {(article.tags || []).map((tag) => (
              <span key={tag} className={styles.tag}>
                #{tag}
              </span>
            ))}
          </div>
          
          <SocialShare 
            title={article.title}
            shares={article.shares || 0}
          />
          
          <div className={styles.stats}>
            <span>{(article.views || 0).toLocaleString()} views</span>
            <span>{(article.comments || 0)} comments</span>
          </div>
        </footer>
      </div>
    </article>
  )
}
