import { NextRequest, NextResponse } from 'next/server';

// Mock articles data for development
const mockArticles = [
  {
    _id: '1',
    slug: 'breaking-tech-innovation-2024',
    title: 'Revolutionary AI Breakthrough Changes Everything We Know About Computing',
    content: 'In a groundbreaking development that could reshape the future of technology, researchers have unveiled a new artificial intelligence system that demonstrates unprecedented capabilities in problem-solving and creative thinking. This breakthrough represents a significant leap forward in machine learning and could have far-reaching implications for industries ranging from healthcare to finance.',
    excerpt: 'Revolutionary AI breakthrough demonstrates unprecedented problem-solving capabilities, potentially reshaping multiple industries.',
    summary: 'New AI system shows remarkable advances in problem-solving and creativity, marking a significant milestone in machine learning development.',
    author: 'Dr. Sarah Chen',
    category: 'Technology',
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    updatedAt: new Date().toISOString(),
    source: {
      name: 'TechNews Daily',
      domain: 'technews.com',
      reputation: 85,
      credibilityScore: 92
    },
    tags: ['AI', 'Machine Learning', 'Innovation', 'Technology'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
      alt: 'AI and technology concept',
      caption: 'Artificial Intelligence breakthrough visualization'
    },
    trustScore: 88,
    confirmationCount: 3,
    factCheckStatus: 'verified' as const,
    views: 15420,
    shares: 892,
    comments: 156,
    reactions: {
      like: 1240,
      dislike: 23,
      trust: 890,
      question: 45
    },
    relevantLocations: ['Silicon Valley', 'Boston', 'London']
  },
  {
    _id: '2',
    slug: 'global-climate-summit-outcomes',
    title: 'Global Climate Summit Reaches Historic Agreement on Carbon Reduction',
    content: 'World leaders have reached a landmark agreement at the Global Climate Summit, committing to ambitious carbon reduction targets that could significantly impact global warming trends. The agreement includes specific timelines, funding mechanisms, and accountability measures that represent the most comprehensive climate action plan to date.',
    excerpt: 'Historic climate agreement sets ambitious carbon reduction targets with comprehensive action plan.',
    summary: 'Global Climate Summit produces landmark agreement with specific carbon reduction targets and funding mechanisms.',
    author: 'Maria Rodriguez',
    category: 'Environment',
    publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    updatedAt: new Date().toISOString(),
    source: {
      name: 'Environmental Times',
      domain: 'envtimes.org',
      reputation: 78,
      credibilityScore: 85
    },
    tags: ['Climate Change', 'Environment', 'Global Policy', 'Sustainability'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1569163139394-de4e4f43e4e5?w=800&h=400&fit=crop',
      alt: 'Climate summit meeting',
      caption: 'Global leaders at climate summit'
    },
    trustScore: 82,
    confirmationCount: 5,
    factCheckStatus: 'verified' as const,
    views: 12890,
    shares: 654,
    comments: 203,
    reactions: {
      like: 980,
      dislike: 67,
      trust: 756,
      question: 89
    },
    relevantLocations: ['Geneva', 'New York', 'Paris']
  },
  {
    _id: '3',
    slug: 'space-exploration-mars-mission',
    title: 'NASA Announces Successful Mars Sample Collection Mission',
    content: 'NASA has announced the successful completion of its Mars sample collection mission, marking a significant milestone in space exploration. The samples, collected from various locations on the Martian surface, will provide unprecedented insights into the planet\'s geological history and potential for past life.',
    excerpt: 'NASA successfully completes Mars sample collection mission, advancing space exploration.',
    summary: 'Mars sample collection mission completed successfully, providing valuable data for future research.',
    author: 'Dr. James Wilson',
    category: 'Science',
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
    updatedAt: new Date().toISOString(),
    source: {
      name: 'Space Science Journal',
      domain: 'spacescience.gov',
      reputation: 95,
      credibilityScore: 98
    },
    tags: ['Space', 'Mars', 'NASA', 'Exploration', 'Science'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=800&h=400&fit=crop',
      alt: 'Mars surface exploration',
      caption: 'Mars rover collecting samples'
    },
    trustScore: 95,
    confirmationCount: 4,
    factCheckStatus: 'verified' as const,
    views: 18750,
    shares: 1120,
    comments: 287,
    reactions: {
      like: 1560,
      dislike: 12,
      trust: 1340,
      question: 78
    },
    relevantLocations: ['Houston', 'Cape Canaveral', 'Pasadena']
  },
  {
    _id: '4',
    slug: 'economic-market-trends-2024',
    title: 'Global Markets Show Strong Recovery Amid Economic Uncertainty',
    content: 'Despite ongoing economic challenges, global financial markets are demonstrating remarkable resilience with strong performance across multiple sectors. Analysts point to technological innovation, sustainable energy investments, and improved international trade relations as key drivers of this positive trend.',
    excerpt: 'Global markets demonstrate resilience with strong performance across multiple sectors.',
    summary: 'Financial markets show strong recovery driven by technology, sustainable energy, and improved trade relations.',
    author: 'Robert Chen',
    category: 'Business',
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
    updatedAt: new Date().toISOString(),
    source: {
      name: 'Financial Herald',
      domain: 'finherald.com',
      reputation: 82,
      credibilityScore: 87
    },
    tags: ['Economy', 'Markets', 'Finance', 'Business', 'Investment'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
      alt: 'Financial market charts',
      caption: 'Global market performance indicators'
    },
    trustScore: 79,
    confirmationCount: 6,
    factCheckStatus: 'verified' as const,
    views: 9870,
    shares: 445,
    comments: 134,
    reactions: {
      like: 678,
      dislike: 89,
      trust: 567,
      question: 123
    },
    relevantLocations: ['New York', 'London', 'Tokyo', 'Hong Kong']
  },
  {
    _id: '5',
    slug: 'sports-championship-finals',
    title: 'Championship Finals Set Record Viewership Numbers Worldwide',
    content: 'The championship finals have shattered previous viewership records, with millions of fans tuning in from around the globe. The thrilling match showcased exceptional athletic performance and sportsmanship, creating memorable moments that will be talked about for years to come.',
    excerpt: 'Championship finals break viewership records with exceptional athletic performances.',
    summary: 'Record-breaking championship finals captivate global audience with outstanding sportsmanship.',
    author: 'Lisa Thompson',
    category: 'Sports',
    publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    updatedAt: new Date().toISOString(),
    source: {
      name: 'Sports Central',
      domain: 'sportscentral.com',
      reputation: 76,
      credibilityScore: 81
    },
    tags: ['Sports', 'Championship', 'Athletics', 'Entertainment'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=400&fit=crop',
      alt: 'Championship sports event',
      caption: 'Championship finals celebration'
    },
    trustScore: 74,
    confirmationCount: 3,
    factCheckStatus: 'verified' as const,
    views: 25600,
    shares: 1890,
    comments: 456,
    reactions: {
      like: 2340,
      dislike: 45,
      trust: 1890,
      question: 67
    },
    relevantLocations: ['Los Angeles', 'Miami', 'Chicago']
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');
    
    let filteredArticles = mockArticles;
    
    // Filter by category if specified
    if (category && category !== 'all') {
      filteredArticles = mockArticles.filter(
        article => article.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedArticles = filteredArticles.slice(startIndex, endIndex);
    
    return NextResponse.json({
      articles: paginatedArticles,
      pagination: {
        page,
        limit,
        total: filteredArticles.length,
        pages: Math.ceil(filteredArticles.length / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}