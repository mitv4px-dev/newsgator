# News Platform API Server

Backend API for the news aggregation platform.

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection string

4. Start development server:
```bash
npm run dev
```

## Running Tests

All tests require MongoDB and Elasticsearch to be running locally:

```bash
# Start MongoDB (default port 27017)
mongod

# Start Elasticsearch (default port 9200)
elasticsearch

# Run all tests
npm test

# Run specific test file
npm test -- SearchFunctionality.test.ts
```

## API Endpoints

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

### Health Check

- `GET /health` - Server health status

## Development

```bash
npm run dev    # Start dev server with hot reload
npm run build  # Build for production
npm start      # Start production server
npm test       # Run tests
```

## Database

MongoDB with Mongoose ODM. Models:
- Article - News articles with metadata
- Category - Article categories
