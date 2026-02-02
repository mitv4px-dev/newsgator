'use client'

import { useState, useEffect } from 'react'
import styles from './AdminDashboard.module.css'

interface IngestionStats {
  priority: string
  lastRun: string
  articlesAdded: number
  articlesFailed: number
  sourcesProcessed: number
  sourcesFailed: number
  averageProcessingTime: number
}

interface StatsResponse {
  stats: IngestionStats[]
  timestamp: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<IngestionStats[]>([])
  const [loading, setLoading] = useState(true)
  const [triggering, setTriggering] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/auto-refresh/stats')
      const data: StatsResponse = await response.json()
      setStats(data.stats)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
      setLoading(false)
    }
  }

  const triggerIngestion = async (priority?: string) => {
    setTriggering(true)
    setMessage('')

    try {
      const response = await fetch('/api/admin/auto-refresh/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority }),
      })

      const data = await response.json()
      setMessage(data.message || 'Ingestion triggered successfully')
      
      // Refresh stats after a delay
      setTimeout(fetchStats, 5000)
    } catch (error) {
      setMessage('Failed to trigger ingestion')
    } finally {
      setTriggering(false)
    }
  }

  const runDeduplication = async () => {
    setTriggering(true)
    setMessage('')

    try {
      const response = await fetch('/api/admin/auto-refresh/deduplicate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      const data = await response.json()
      setMessage(data.message || 'Deduplication complete')
    } catch (error) {
      setMessage('Failed to run deduplication')
    } finally {
      setTriggering(false)
    }
  }

  const formatTime = (ms: number) => {
    return `${(ms / 1000).toFixed(2)}s`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  if (loading) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.loading}>Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <h1>Auto-Refresh Dashboard</h1>
        <p>Monitor and control automated content ingestion</p>
      </div>

      {message && (
        <div className={styles.message}>
          {message}
        </div>
      )}

      <div className={styles.controls}>
        <h2>Manual Controls</h2>
        <div className={styles.buttons}>
          <button
            onClick={() => triggerIngestion()}
            disabled={triggering}
            className={styles.btnPrimary}
          >
            {triggering ? 'Triggering...' : 'Trigger All Sources'}
          </button>
          <button
            onClick={() => triggerIngestion('high')}
            disabled={triggering}
            className={styles.btnSecondary}
          >
            Trigger High Priority
          </button>
          <button
            onClick={() => triggerIngestion('medium')}
            disabled={triggering}
            className={styles.btnSecondary}
          >
            Trigger Medium Priority
          </button>
          <button
            onClick={() => triggerIngestion('low')}
            disabled={triggering}
            className={styles.btnSecondary}
          >
            Trigger Low Priority
          </button>
          <button
            onClick={runDeduplication}
            disabled={triggering}
            className={styles.btnWarning}
          >
            Run Deduplication
          </button>
        </div>
      </div>

      <div className={styles.stats}>
        <h2>Ingestion Statistics</h2>
        {stats.length === 0 ? (
          <p className={styles.noStats}>No statistics available yet. Ingestion will start automatically.</p>
        ) : (
          <div className={styles.statsGrid}>
            {stats.map((stat) => (
              <div key={stat.priority} className={styles.statCard}>
                <div className={styles.statHeader}>
                  <h3>{stat.priority.toUpperCase()} Priority</h3>
                  <span className={styles.statTime}>
                    {formatDate(stat.lastRun)}
                  </span>
                </div>
                <div className={styles.statBody}>
                  <div className={styles.statRow}>
                    <span className={styles.statLabel}>Articles Added:</span>
                    <span className={styles.statValue}>{stat.articlesAdded}</span>
                  </div>
                  <div className={styles.statRow}>
                    <span className={styles.statLabel}>Articles Failed:</span>
                    <span className={`${styles.statValue} ${stat.articlesFailed > 0 ? styles.error : ''}`}>
                      {stat.articlesFailed}
                    </span>
                  </div>
                  <div className={styles.statRow}>
                    <span className={styles.statLabel}>Sources Processed:</span>
                    <span className={styles.statValue}>{stat.sourcesProcessed}</span>
                  </div>
                  <div className={styles.statRow}>
                    <span className={styles.statLabel}>Sources Failed:</span>
                    <span className={`${styles.statValue} ${stat.sourcesFailed > 0 ? styles.error : ''}`}>
                      {stat.sourcesFailed}
                    </span>
                  </div>
                  <div className={styles.statRow}>
                    <span className={styles.statLabel}>Avg Processing Time:</span>
                    <span className={styles.statValue}>
                      {formatTime(stat.averageProcessingTime)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.schedule}>
        <h2>Automatic Schedule</h2>
        <div className={styles.scheduleGrid}>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleIcon}>⚡</div>
            <div className={styles.scheduleInfo}>
              <h4>High Priority</h4>
              <p>Every 15 minutes</p>
              <span>TechCrunch, BBC, Reuters, The Verge, Ars Technica</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleIcon}>🔄</div>
            <div className={styles.scheduleInfo}>
              <h4>Medium Priority</h4>
              <p>Every 30 minutes</p>
              <span>Wired, CNBC, ESPN, The Guardian, NPR</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleIcon}>📰</div>
            <div className={styles.scheduleInfo}>
              <h4>Low Priority</h4>
              <p>Every hour</p>
              <span>52 additional sources</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleIcon}>🧹</div>
            <div className={styles.scheduleInfo}>
              <h4>Cleanup</h4>
              <p>Daily at 3 AM</p>
              <span>Remove old and broken articles</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleIcon}>📊</div>
            <div className={styles.scheduleInfo}>
              <h4>Reputation Update</h4>
              <p>Every 6 hours</p>
              <span>Update source credibility scores</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleIcon}>💚</div>
            <div className={styles.scheduleInfo}>
              <h4>Health Check</h4>
              <p>Every 5 minutes</p>
              <span>Monitor system health</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
