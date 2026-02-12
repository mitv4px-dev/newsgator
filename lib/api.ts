// Production API client - uses environment variable for backend URL
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL || 'http://localhost:3001';

// Helper to determine if we're on the server side
const isServer = typeof window === 'undefined';

// Get the appropriate base URL
const getBaseURL = () => {
  // Always try to use Next.js API routes first (they have mock data)
  if (!isServer) {
    return '/api';
  }
  
  // On server side, try backend first, fallback to API routes
  if (BACKEND_URL && BACKEND_URL !== 'http://localhost:3001') {
    return `${BACKEND_URL}/api`;
  }
  
  // Fallback to Next.js API routes
  return '/api';
};

export interface ArticleResponse {
  _id: string;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  summary: string;
  author: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  source: {
    name: string;
    domain: string;
    reputation: number;
    credibilityScore: number;
  };
  tags: string[];
  featuredImage?: {
    url: string;
    caption?: string;
    alt?: string;
  };
  imageUrl?: string;
  trustScore: number;
  confirmationCount?: number;
  factCheckStatus?: 'verified' | 'disputed' | 'false' | 'unverified';
  views: number;
  shares: number;
  comments: number;
  reactions: {
    like: number;
    dislike: number;
    trust: number;
    question: number;
  };
  relevantLocations: string[];
}

export interface PaginatedResponse<T> {
  articles: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export async function fetchArticles(options: {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
} = {}): Promise<PaginatedResponse<ArticleResponse>> {
  const params = new URLSearchParams();
  if (options.page) params.append('page', options.page.toString());
  if (options.limit) params.append('limit', options.limit.toString());
  if (options.category) params.append('category', options.category);
  if (options.tag) params.append('tag', options.tag);

  const baseURL = getBaseURL();
  const response = await fetch(`${baseURL}/articles?${params}`, {
    next: { revalidate: 60 }, // Cache for 60 seconds
  });

  if (!response.ok) {
    throw new Error('Failed to fetch articles');
  }

  return response.json();
}

export async function fetchArticleBySlug(slug: string): Promise<ArticleResponse | null> {
  try {
    const baseURL = getBaseURL();
    
    const response = await fetch(`${baseURL}/articles/${slug}`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch article');
    }

    const data = await response.json();
    
    // Handle different response structures
    // Server-side (direct backend call) returns { article: {...}, related: [...] }
    // Client-side (API proxy) returns just the article
    const article = data.article || data;
    
    return article;
  } catch (error) {
    console.error('Error fetching article:', error);
    return null;
  }
}

export async function fetchFeaturedArticles(limit: number = 5): Promise<ArticleResponse[]> {
  try {
    const data = await fetchArticles({ limit, page: 1 });
    return data.articles;
  } catch (error) {
    console.error('Error fetching featured articles:', error);
    return [];
  }
}

export async function fetchCategoryArticles(
  category: string,
  limit: number = 4
): Promise<ArticleResponse[]> {
  try {
    const data = await fetchArticles({ category, limit, page: 1 });
    return data.articles;
  } catch (error) {
    console.error('Error fetching category articles:', error);
    return [];
  }
}

export async function fetchTrendingArticles(limit: number = 5): Promise<ArticleResponse[]> {
  try {
    const baseURL = getBaseURL();
    // Fetch articles sorted by views (trending)
    const response = await fetch(
      `${baseURL}/articles?limit=${limit}&sort=views`,
      { next: { revalidate: 300 } }
    );
    
    if (!response.ok) {
      const data = await fetchArticles({ limit });
      return data.articles;
    }
    
    const data = await response.json();
    return data.articles || [];
  } catch (error) {
    console.error('Error fetching trending articles:', error);
    return [];
  }
}