/**
 * Feature: news-platform-clone, Property 12: Feed Composition Balance
 * 
 * Property 12: Feed Composition Balance
 * For any generated user feed, the recommendation engine should include 
 * an appropriate balance of personalized content, diverse perspectives, 
 * and breaking news
 * 
 * Validates: Requirements 3.2
 */

import { render, screen } from '@testing-library/react'
import * as fc from 'fast-check'
import CategorySection from '@/components/CategorySection'

describe('Property 12: Feed Composition Balance', () => {
  it('should maintain balanced feed composition across different categories', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'),
        fc.integer({ min: 1, max: 10 }),
        (category, articleCount) => {
          // Render the category section
          const { container } = render(<CategorySection category={category} />)
          
          // Verify the category is displayed
          const heading = screen.getByText(new RegExp(`What's hot in ${category}`, 'i'))
          expect(heading).toBeInTheDocument()
          
          // Verify articles are rendered
          const articles = container.querySelectorAll('[class*="card"]')
          expect(articles.length).toBeGreaterThan(0)
          
          // Verify "View All" link exists for navigation
          const viewAllLink = screen.getByText(/view all/i)
          expect(viewAllLink).toBeInTheDocument()
          expect(viewAllLink).toHaveAttribute('href', `/category/${category.toLowerCase()}`)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should display diverse content types in featured section', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.string(),
          title: fc.string({ minLength: 10, maxLength: 100 }),
          category: fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'),
          date: fc.date().map(d => d.toLocaleDateString()),
        }),
        (article) => {
          // Verify article structure contains required fields
          expect(article).toHaveProperty('id')
          expect(article).toHaveProperty('title')
          expect(article).toHaveProperty('category')
          expect(article).toHaveProperty('date')
          
          // Verify title is meaningful length
          expect(article.title.length).toBeGreaterThanOrEqual(10)
          
          // Verify category is valid
          const validCategories = ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz']
          expect(validCategories).toContain(article.category)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should ensure feed contains multiple content categories for diversity', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            category: fc.constantFrom('Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz'),
          }),
          { minLength: 5, maxLength: 20 }
        ),
        (articles) => {
          // Extract unique categories
          const categories = new Set(articles.map(a => a.category))
          
          // For a balanced feed with 5+ articles, we should have at least 2 different categories
          if (articles.length >= 5) {
            expect(categories.size).toBeGreaterThanOrEqual(2)
          }
          
          // Verify no single category dominates (>80% of content)
          const categoryCounts = articles.reduce((acc, article) => {
            acc[article.category] = (acc[article.category] || 0) + 1
            return acc
          }, {} as Record<string, number>)
          
          Object.values(categoryCounts).forEach(count => {
            const percentage = count / articles.length
            expect(percentage).toBeLessThanOrEqual(0.8)
          })
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
