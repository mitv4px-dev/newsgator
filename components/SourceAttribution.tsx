import styles from './SourceAttribution.module.css'

interface Source {
  name: string
  domain: string
  reputation: number
}

interface SourceAttributionProps {
  sources: Source[]
  confirmationCount?: number
  compact?: boolean
}

export default function SourceAttribution({
  sources,
  confirmationCount,
  compact = false
}: SourceAttributionProps) {
  const displaySources = compact ? sources.slice(0, 3) : sources
  const remainingCount = sources.length - displaySources.length

  return (
    <div className={`${styles.container} ${compact ? styles.compact : ''}`}>
      <div className={styles.header}>
        <span className={styles.label}>
          {confirmationCount && confirmationCount > 1
            ? `Reported by ${confirmationCount} sources`
            : 'Source'}
        </span>
      </div>
      <div className={styles.sources}>
        {displaySources.map((source, index) => (
          <div key={index} className={styles.source}>
            <span className={styles.sourceName}>{source.name}</span>
            {!compact && source.domain && (
              <span className={styles.sourceDomain}>({source.domain})</span>
            )}
          </div>
        ))}
        {remainingCount > 0 && (
          <span className={styles.more}>+{remainingCount} more</span>
        )}
      </div>
    </div>
  )
}
