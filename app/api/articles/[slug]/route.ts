import { NextRequest, NextResponse } from 'next/server';

// Mock articles data (same as in route.ts)
const mockArticles = [
  {
    _id: '1',
    slug: 'breaking-tech-innovation-2024',
    title: 'Revolutionary AI Breakthrough Changes Everything We Know About Computing',
    content: `In a groundbreaking development that could reshape the future of technology, researchers have unveiled a new artificial intelligence system that demonstrates unprecedented capabilities in problem-solving and creative thinking.

This breakthrough represents a significant leap forward in machine learning and could have far-reaching implications for industries ranging from healthcare to finance. The new AI system, developed by a team of international researchers, shows remarkable abilities in understanding complex patterns and generating innovative solutions to previously unsolvable problems.

The implications of this technology are vast. In healthcare, it could accelerate drug discovery and improve diagnostic accuracy. In finance, it could enhance risk assessment and fraud detection. The possibilities seem endless as we enter this new era of artificial intelligence.

Key features of the new system include:
- Advanced pattern recognition capabilities
- Creative problem-solving algorithms  
- Improved natural language understanding
- Enhanced decision-making processes
- Scalable architecture for various applications

The research team plans to continue developing the technology while ensuring proper ethical guidelines and safety measures are in place. This represents not just a technological achievement, but a responsible approach to AI development that considers the broader implications for society.`,
    excerpt: 'Revolutionary AI breakthrough demonstrates unprecedented problem-solving capabilities, potentially reshaping multiple industries.',
    summary: 'New AI system shows remarkable advances in problem-solving and creativity, marking a significant milestone in machine learning development.',
    author: 'Dr. Sarah Chen',
    category: 'Technology',
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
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
  // Add other articles here with full content...
];

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    
    const article = mockArticles.find(article => article.slug === slug);
    
    if (!article) {
      return NextResponse.json(
        { error: 'Article not found' },
        { status: 404 }
      );
    }
    
    // Simulate related articles (just return other articles)
    const relatedArticles = mockArticles
      .filter(a => a.slug !== slug && a.category === article.category)
      .slice(0, 3);
    
    return NextResponse.json({
      article,
      related: relatedArticles
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    return NextResponse.json(
      { error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}