/**
 * Unit tests for article display components
 * Tests responsive behavior, content rendering, and social sharing functionality
 * Validates: Requirements 2.4, 5.2
 */

import { render, screen, fireEvent } from '@testing-library/react'
import ArticleCard from '@/components/ArticleCard'
import ArticleReader from '@/components/ArticleReader'
import SocialShare from '@/components/SocialShare'
import Breadcrumb from '@/components/Breadcrumb'

describe('ArticleCard Component', () => {
  const mockArticle = {
    id: '1',
    title: 'Test Article Title',
    category: 'Technology',
    date: 'December 3, 2024',
  }

  it('should render article card with all required fields', () => {
    render(<ArticleCard article={mockArticle} />)
    
    expect(screen.getByText('Test Article Title')).toBeInTheDocument()
    expect(screen.getByText('Technology')).toBeInTheDocument()
    expect(screen.getByText('December 3, 2024')).toBeInTheDocument()
  })

  it('should apply featured styling when featured prop is true', () => {
    const { container } = render(<ArticleCard article={mockArticle} featured />)
    
    const card = container.querySelector('[class*="featured"]')
    expect(card).toBeInTheDocument()
  })

  it('should generate correct slug for article link', () => {
    const { container } = render(<ArticleCard article={mockArticle} />)
    
    const link = container.querySelector('a')
    expect(link).toHaveAttribute('href', '/article/test-article-title')
  })
})

describe('ArticleReader Component', () => {
  const mockArticle = {
    title: 'Full Article Title',
    content: '<p>This is the article content with multiple words to test reading time calculation.</p>',
    author: 'John Doe',
    publishedAt: new Date('2024-12-03'),
    category: 'Technology',
    tags: ['tech', 'innovation', 'ai'],
    views: 1500,
    shares: 50,
    comments: 25,
  }

  it('should render article with all metadata', () => {
    render(<ArticleReader article={mockArticle} />)
    
    expect(screen.getByText('Full Article Title')).toBeInTheDocument()
    expect(screen.getByText(/By John Doe/)).toBeInTheDocument()
    expect(screen.getByText('Technology')).toBeInTheDocument()
  })

  it('should calculate and display reading time', () => {
    render(<ArticleReader article={mockArticle} />)
    
    expect(screen.getByText(/min read/)).toBeInTheDocument()
  })

  it('should render all tags', () => {
    render(<ArticleReader article={mockArticle} />)
    
    expect(screen.getByText('#tech')).toBeInTheDocument()
    expect(screen.getByText('#innovation')).toBeInTheDocument()
    expect(screen.getByText('#ai')).toBeInTheDocument()
  })

  it('should display article stats', () => {
    render(<ArticleReader article={mockArticle} />)
    
    expect(screen.getByText(/1,500 views/)).toBeInTheDocument()
    expect(screen.getByText(/25 comments/)).toBeInTheDocument()
  })

  it('should render article content as HTML', () => {
    const { container } = render(<ArticleReader article={mockArticle} />)
    
    const content = container.querySelector('[class*="content"]')
    expect(content?.innerHTML).toContain('<p>This is the article content')
  })
})

describe('SocialShare Component', () => {
  const mockProps = {
    title: 'Article to Share',
    shares: 100,
  }

  it('should render all social share buttons', () => {
    render(<SocialShare {...mockProps} />)
    
    expect(screen.getByText('Twitter')).toBeInTheDocument()
    expect(screen.getByText('Facebook')).toBeInTheDocument()
    expect(screen.getByText('LinkedIn')).toBeInTheDocument()
  })

  it('should display initial share count', () => {
    render(<SocialShare {...mockProps} />)
    
    expect(screen.getByText('100 shares')).toBeInTheDocument()
  })

  it('should increment share count when button is clicked', () => {
    // Mock window.open to prevent actual navigation
    const mockOpen = jest.fn()
    global.open = mockOpen

    render(<SocialShare {...mockProps} />)
    
    const twitterBtn = screen.getByText('Twitter')
    fireEvent.click(twitterBtn)
    
    expect(screen.getByText('101 shares')).toBeInTheDocument()
    expect(mockOpen).toHaveBeenCalled()
  })

  it('should have proper aria labels for accessibility', () => {
    render(<SocialShare {...mockProps} />)
    
    expect(screen.getByLabelText('Share on Twitter')).toBeInTheDocument()
    expect(screen.getByLabelText('Share on Facebook')).toBeInTheDocument()
    expect(screen.getByLabelText('Share on LinkedIn')).toBeInTheDocument()
  })
})

describe('Breadcrumb Component', () => {
  it('should render breadcrumb navigation', () => {
    render(<Breadcrumb category="Technology" title="Test Article Title" />)
    
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Technology')).toBeInTheDocument()
  })

  it('should truncate long titles', () => {
    const longTitle = 'This is a very long article title that should be truncated to fit in the breadcrumb'
    render(<Breadcrumb category="Technology" title={longTitle} />)
    
    const breadcrumb = screen.getByText(/This is a very long article title/)
    expect(breadcrumb.textContent).toHaveLength(53) // 50 chars + '...'
  })

  it('should have proper navigation links', () => {
    const { container } = render(<Breadcrumb category="Technology" title="Test" />)
    
    const links = container.querySelectorAll('a')
    expect(links[0]).toHaveAttribute('href', '/')
    expect(links[1]).toHaveAttribute('href', '/category/technology')
  })

  it('should have proper aria label for accessibility', () => {
    const { container } = render(<Breadcrumb category="Technology" title="Test" />)
    
    const nav = container.querySelector('nav')
    expect(nav).toHaveAttribute('aria-label', 'Breadcrumb')
  })
})

describe('Responsive Behavior', () => {
  it('should render article card on mobile viewport', () => {
    // Mock mobile viewport
    global.innerWidth = 375
    
    const mockArticle = {
      id: '1',
      title: 'Mobile Test',
      category: 'Technology',
      date: 'December 3, 2024',
    }
    
    const { container } = render(<ArticleCard article={mockArticle} />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('should render article reader on mobile viewport', () => {
    global.innerWidth = 375
    
    const mockArticle = {
      title: 'Mobile Article',
      content: '<p>Content</p>',
      author: 'Author',
      publishedAt: new Date(),
      category: 'Tech',
      tags: [],
      views: 0,
      shares: 0,
      comments: 0,
    }
    
    const { container } = render(<ArticleReader article={mockArticle} />)
    expect(container.firstChild).toBeInTheDocument()
  })
})
