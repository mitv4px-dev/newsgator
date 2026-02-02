'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ThemeToggle from './ThemeToggle'
import NotificationSystem from './NotificationSystem'
import styles from './Header.module.css'

export default function Header(): JSX.Element {
  const [scrolled, setScrolled] = useState(false)
  const [activeCategory, setActiveCategory] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setShowSearch(false)
      setSearchQuery('')
    }
  }

  const categories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz']

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo}>NewsGator .</Link>
          <nav className={styles.nav}>
            <Link href="/">All News</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/about">About Us</Link>
            <Link href="/career">Career</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <div className={styles.headerActions}>
            <NotificationSystem />
            <ThemeToggle />
            <button 
              className={styles.searchBtn}
              onClick={() => setShowSearch(!showSearch)}
              aria-label="Toggle search"
            >
              SEARCH
            </button>
          </div>
        </div>
        
        {showSearch && (
          <div className={styles.searchOverlay}>
            <form onSubmit={handleSearch} className={styles.searchForm}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className={styles.searchInput}
                autoFocus
              />
              <button type="submit" className={styles.searchSubmit}>
                Search
              </button>
              <button 
                type="button" 
                className={styles.searchClose}
                onClick={() => setShowSearch(false)}
                aria-label="Close search"
              >
                ×
              </button>
            </form>
          </div>
        )}
      </header>
      
      <div className={styles.categoryTabs}>
        <div className={styles.categoryTabsContainer}>
          {categories.map((category) => (
            <Link
              key={category}
              href={`/category/${category.toLowerCase()}`}
              className={`${styles.categoryTab} ${styles[category.toLowerCase()]} ${
                activeCategory === category ? styles.active : ''
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
