import Link from 'next/link'
import styles from './Breadcrumb.module.css'

interface BreadcrumbProps {
  category: string
  title: string
}

export default function Breadcrumb({ category, title }: BreadcrumbProps): JSX.Element {
  return (
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      <ol className={styles.list}>
        <li className={styles.item}>
          <Link href="/">Home</Link>
        </li>
        <li className={styles.separator}>/</li>
        <li className={styles.item}>
          <Link href={`/category/${(category || '').toLowerCase()}`}>{category || 'Unknown'}</Link>
        </li>
        <li className={styles.separator}>/</li>
        <li className={styles.item}>
          <span className={styles.current}>{(title || '').substring(0, 50)}...</span>
        </li>
      </ol>
    </nav>
  )
}
