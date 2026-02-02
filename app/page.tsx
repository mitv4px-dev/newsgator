import Header from '@/components/Header'
import FeaturedSection from '@/components/FeaturedSection'
import CategorySection from '@/components/CategorySection'
import Sidebar from '@/components/Sidebar'
import Footer from '@/components/Footer'
import LiveActivityFeed from '@/components/LiveActivityFeed'
import styles from './page.module.css'
import { fetchFeaturedArticles, fetchCategoryArticles } from '@/lib/api'

export default async function Home() {
  // Fetch data on the server side
  const [featuredArticles, techArticles, sportsArticles, businessArticles, lifestyleArticles, showbizArticles] = await Promise.all([
    fetchFeaturedArticles(5),
    fetchCategoryArticles('Technology', 4),
    fetchCategoryArticles('Sports', 4),
    fetchCategoryArticles('Business', 4),
    fetchCategoryArticles('Lifestyle', 4),
    fetchCategoryArticles('Showbiz', 4),
  ]);

  return (
    <>
      <Header />
      <main className={styles.mainLayout}>
        <div className={styles.primaryContent}>
          <FeaturedSection initialArticles={featuredArticles} />
          <CategorySection category="Technology" initialArticles={techArticles} />
          <CategorySection category="Sports" initialArticles={sportsArticles} />
          <CategorySection category="Business" initialArticles={businessArticles} />
          <CategorySection category="Lifestyle" initialArticles={lifestyleArticles} />
          <CategorySection category="Showbiz" initialArticles={showbizArticles} />
        </div>
        <aside className={styles.sidebar}>
          <Sidebar />
        </aside>
      </main>
      <Footer />
      <LiveActivityFeed />
    </>
  )
}
