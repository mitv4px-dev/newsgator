import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.cta}>
          <h2>Stay Informed</h2>
          <p>Get the latest news from trusted sources</p>
          <div className={styles.ctaButtons}>
            <a href="/search" className={styles.ctaBtn}>Search Articles</a>
            <a href="/admin" className={styles.ctaBtn}>Admin Dashboard</a>
          </div>
        </div>
        <div className={styles.bottom}>
          <div className={styles.logo}>NewsGator .</div>
          <div className={styles.links}>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
            <a href="/contact">Contact</a>
            <a href="/about">About Us</a>
          </div>
          <div className={styles.copyright}>
            © 2026 NewsGator. Aggregating news from trusted sources.
          </div>
        </div>
      </div>
    </footer>
  )
}
