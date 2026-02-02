# Test Requirements

## Prerequisites for Running Tests

### MongoDB
All property-based tests and integration tests require a running MongoDB instance.

**Start MongoDB:**
```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Or run manually
mongod --config /usr/local/etc/mongod.conf

# Linux
sudo systemctl start mongod

# Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Verify MongoDB is running:**
```bash
mongosh --eval "db.version()"
```

### Elasticsearch (for search tests)
Search-related tests require Elasticsearch.

**Start Elasticsearch:**
```bash
# Docker
docker run -d -p 9200:9200 -e "discovery.type=single-node" --name elasticsearch elasticsearch:8.11.0
```

## Running Tests

### All Tests
```bash
npm test
```

### Specific Test Suite
```bash
npm test -- PreferenceUpdates.test.ts
npm test -- Authentication.test.ts
npm test -- TrustCalculation.test.ts
```

### Watch Mode
```bash
npm run test:watch
```

## Property-Based Tests

Property-based tests run 100 iterations by default to validate universal properties across randomized inputs.

**Test Suites:**
- `PreferenceUpdates.test.ts` - Property 15: Real-Time Preference Updates
- `TrustCalculation.test.ts` - Property 8: Multi-Factor Trust Calculation
- `UserBehaviorLearning.test.ts` - Property 11: User Behavior Learning
- `SearchFunctionality.test.ts` - Property 25: Multi-Modal Search Support
- `RSSProcessingReliability.test.ts` - Property 4: Error Handling and Retry Logic
- `SourceFormatAdaptability.test.ts` - Property 5: Source Format Adaptability
- `ContentFetchingReliability.test.ts` - Property 1: Content Fetching Reliability
- `SchemaNormalization.test.ts` - Property 2: Schema Normalization Consistency

## Test Coverage

Run with coverage report:
```bash
npm test -- --coverage
```

## Troubleshooting

### MongoDB Connection Errors
```
MongooseServerSelectionError: connect ECONNREFUSED
```
**Solution:** Ensure MongoDB is running on localhost:27017

### Elasticsearch Connection Errors
```
ConnectionError: connect ECONNREFUSED
```
**Solution:** Ensure Elasticsearch is running on localhost:9200

### Test Timeouts
Property-based tests may take longer due to 100 iterations. Increase timeout if needed:
```typescript
jest.setTimeout(30000); // 30 seconds
```
