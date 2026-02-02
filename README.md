# NewsGator

A production-ready news aggregation platform featuring automated content ingestion, trust scoring, and community features.

## 🚀 Project Status

**Current Progress:** Tasks 1-4 Complete (Foundation Phase)

### ✅ Completed Features

- **Frontend**
  - Responsive homepage with category sections
  - Article detail pages with social sharing
  - Header with scroll animations
  - Footer with CTA sections
  - Mobile-responsive design

- **Backend API**
  - RESTful API with Express & TypeScript
  - MongoDB integration with Mongoose
  - Article and Category CRUD operations
  - Input validation and error handling
  - Source reputation tracking

- **Content Ingestion Pipeline**
  - RSS feed parser with retry logic
  - NewsAPI integration with rate limiting
  - Scheduled ingestion with cron jobs
  - Multi-format content normalization
  - Exponential backoff error handling

- **Testing**
  - Property-based tests (100+ iterations each)
  - Unit tests for UI components
  - API endpoint reliability tests
  - Schema normalization tests

## 📋 Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- npm or yarn

## 🛠️ Installation

### Frontend Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your configuration:
# - MONGODB_URI: Your MongoDB connection string
# - NEWS_API_KEY: Your NewsAPI key (get from https://newsapi.org)

# Run development server
npm run dev
```

Server runs on [http://localhost:3001](http://localhost:3001)

## 🧪 Testing

### Frontend Tests

```bash
npm test
```

### Backend Tests

```bash
cd server
npm test
```

## 📡 API Endpoints

### Articles

- `GET /api/articles` - Get all articles (with pagination)
  - Query params: `page`, `limit`, `category`, `tag`
- `GET /api/articles/:slug` - Get single article
- `POST /api/articles` - Create new article
- `PUT /api/articles/:slug` - Update article
- `DELETE /api/articles/:slug` - Delete article

### Categories

- `GET /api/categories` - Get all categories
- `GET /api/categories/:slug` - Get category by slug
- `GET /api/categories/:slug/articles` - Get articles by category

### Content Ingestion

- `POST /api/ingestion/rss` - Manually trigger RSS feed ingestion
- `POST /api/ingestion/newsapi` - Fetch articles from NewsAPI
- `POST /api/ingestion/schedule` - Schedule RSS feed ingestion
- `GET /api/ingestion/schedules` - Get active schedules
- `GET /api/ingestion/quota` - Get NewsAPI quota
- `DELETE /api/ingestion/schedule` - Stop a scheduled feed

### Health Check

- `GET /health` - Server health status

## 📁 Project Structure

```
/app                    # Next.js App Router pages
/components            # React components
/types                 # TypeScript type definitions
/__tests__             # Frontend tests
/server
  /src
    /models           # MongoDB models
    /routes           # API routes
    /services         # Business logic services
    /validators       # Input validation
    /config           # Configuration
    /__tests__        # Backend tests
```

## 🎨 Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18**
- **TypeScript 5.3**
- **CSS Modules**

### Backend
- **Node.js 18+**
- **Express**
- **MongoDB** with Mongoose
- **TypeScript**

### Testing
- **Jest** - Test runner
- **@testing-library/react** - Component testing
- **fast-check** - Property-based testing

### Content Ingestion
- **rss-parser** - RSS feed parsing
- **axios** - HTTP client
- **node-cron** - Scheduled tasks

## 🔑 Environment Variables

### Frontend (.env.local)
```
# Add any frontend environment variables here
```

### Backend (server/.env)
```
PORT=3001
MONGODB_URI=mongodb://localhost:27017/news-platform
NODE_ENV=development
NEWS_API_KEY=your_newsapi_key_here
```

## 📝 Usage Examples

### Ingest RSS Feed

```bash
curl -X POST http://localhost:3001/api/ingestion/rss \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/feed.xml",
    "sourceId": "example-source",
    "sourceName": "Example News",
    "category": "Technology"
  }'
```

### Fetch from NewsAPI

```bash
curl -X POST http://localhost:3001/api/ingestion/newsapi \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Technology",
    "pageSize": 20
  }'
```

### Schedule RSS Feed

```bash
curl -X POST http://localhost:3001/api/ingestion/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/feed.xml",
    "sourceId": "example-source",
    "sourceName": "Example News",
    "category": "Technology",
    "schedule": "0 */6 * * *"
  }'
```

## 🎯 Next Steps

The following features are planned for future development:

- Search and Personalization (Elasticsearch integration)
- Trust and Credibility System
- User Authentication and Profiles
- Community Features and Moderation
- Real-Time Features and Notifications
- Mobile App Development
- Advanced Analytics and Monitoring
- Performance Optimization and Scaling

See `.kiro/specs/news-platform-clone/tasks.md` for the complete implementation plan.

## 📚 Documentation

- [Requirements](/.kiro/specs/news-platform-clone/requirements.md)
- [Design Document](/.kiro/specs/news-platform-clone/design.md)
- [Implementation Tasks](/.kiro/specs/news-platform-clone/tasks.md)
- [Server README](/server/README.md)

## 🤝 Contributing

This is a spec-driven development project. All features are implemented according to the specifications in `.kiro/specs/news-platform-clone/`.

## 📄 License

This project is for educational and demonstration purposes.

## 🙏 Acknowledgments

- Content sourced from NewsAPI and RSS feeds
- Built with modern web technologies and best practices
