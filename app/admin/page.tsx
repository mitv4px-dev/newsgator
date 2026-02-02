import AdminDashboard from '@/components/AdminDashboard'
import styles from './page.module.css'

export const metadata = {
  title: 'Admin Dashboard - NewsGator',
  description: 'Monitor and control automated content ingestion',
}

export default function AdminPage() {
  return (
    <div className={styles.container}>
      <AdminDashboard />
    </div>
  )
}
