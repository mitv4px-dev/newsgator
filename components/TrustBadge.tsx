'use client'

import { useState } from 'react'
import styles from './TrustBadge.module.css'

interface TrustBadgeProps {
  trustScore: number
  confirmationCount?: number
  sourceCount?: number
  factCheckStatus?: 'verified' | 'disputed' | 'unverified'
  showDetails?: boolean
}

export default function TrustBadge({
  trustScore,
  confirmationCount = 0,
  sourceCount = 1,
  factCheckStatus = 'unverified',
  showDetails = false
}: TrustBadgeProps) {
  const [showExplanation, setShowExplanation] = useState(false)

  const getBadgeLevel = (score: number): 'high' | 'medium' | 'low' | 'unverified' => {
    if (score >= 80) return 'high'
    if (score >= 60) return 'medium'
    if (score >= 40) return 'low'
    return 'unverified'
  }

  const getBadgeText = (level: string): string => {
    switch (level) {
      case 'high': return 'Highly Trusted'
      case 'medium': return 'Moderately Trusted'
      case 'low': return 'Limited Trust'
      default: return 'Unverified'
    }
  }

  const level = getBadgeLevel(trustScore)

  return (
    <div className={styles.container}>
      <button
        className={`${styles.badge} ${styles[level]}`}
        onClick={() => setShowExplanation(!showExplanation)}
        aria-label="Trust score information"
      >
        <span className={styles.score}>{Math.round(trustScore)}</span>
        <span className={styles.label}>{getBadgeText(level)}</span>
      </button>

      {showDetails && (
        <div className={styles.details}>
          {confirmationCount > 1 && (
            <span className={styles.stat}>
              {confirmationCount} sources confirm
            </span>
          )}
          {factCheckStatus === 'verified' && (
            <span className={styles.verified}>✓ Fact-checked</span>
          )}
        </div>
      )}

      {showExplanation && (
        <div className={styles.explanation}>
          <div className={styles.explanationHeader}>
            <h4>Trust Score: {Math.round(trustScore)}/100</h4>
            <button
              className={styles.closeBtn}
              onClick={() => setShowExplanation(false)}
              aria-label="Close explanation"
            >
              ×
            </button>
          </div>
          <div className={styles.explanationContent}>
            <p>This score is based on:</p>
            <ul>
              <li>Source reputation and track record</li>
              <li>Cross-source confirmations ({confirmationCount} sources)</li>
              <li>Editorial standards and corrections history</li>
              {factCheckStatus === 'verified' && (
                <li>Third-party fact-checking verification</li>
              )}
            </ul>
            <p className={styles.note}>
              Trust scores help you evaluate content credibility based on multiple factors.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
