# Troubleshooting Internal Server Errors

## Quick Diagnostic

Run the troubleshooting script:
```bash
cd server
./troubleshoot.sh
```

## Common Issues & Fixes

### 1. MongoDB Not Running

**Symptoms:**
- "Failed to connect to MongoDB" error
- "ECONNREFUSED ::1:27017" error

**Fix:**
```bash
# Start MongoDB
mongod

# Or with Homebrew
brew services start mongodb-community

# Verify it's running
ps aux | grep mongod
```

### 2. Port 3001 Already in Use

**Symptoms:**
- "EADDRINUSE: address already in use :::3001"

**Fix:**
```bash
# Find process using port 3001
lsof -i :3001

# Kill the process
lsof -ti:3001 | xargs kill -9

# Or change port in .env
PORT=3002
```

### 3. Missing Environment Variables

**Symptoms:**
- "Configuration validation failed"
- "MONGODB_URI is not defined"

**Fix:**
```bash
cd server

# Copy example env file
cp .env.example .env

# Edit with your values
nano .env
```

Required variables:
```env
MONGODB_URI=mongodb://localhost:27017/news-platform
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key-change-this
```

### 4. Missing Dependencies

**Symptoms:**
- "Cannot find module" errors
- Import errors

**Fix:**
```bash
cd server
rm -rf node_modules package-lock.json
npm install
```

### 5. Database Connection Issues

**Symptoms:**
- Server starts but crashes immediately
- "MongooseServerSelectionError"

**Fix:**
```bash
# Test MongoDB connection
mongosh --eval "db.adminCommand('ping')"

# Check MongoDB is listening
netstat -an | grep 27017

# Restart MongoDB
brew services restart mongodb-community
```

### 6. TypeScript Compilation Errors

**Symptoms:**
- "Cannot find name" errors
- Type errors in console

**Fix:**
```bash
cd server
npm run build

# If errors persist
rm -rf dist
npm run build
```

## Step-by-Step Debugging

### 1. Check Prerequisites
```bash
node --version    # Should be 18+
npm --version     # Should be 9+
mongod --version  # Should be installed
```

### 2. Verify MongoDB
```bash
# Start MongoDB
mongod

# In another terminal, test connection
mongosh
> db.adminCommand('ping')
> exit
```

### 3. Check Server Logs
```bash
cd server
npm run dev

# Look for specific error messages
```

### 4. Test Database Manually
```bash
mongosh news-platform

# Check collections
> show collections

# Check article count
> db.articles.countDocuments()

# Check sources
> db.sources.countDocuments()
```

### 5. Test API Endpoints
```bash
# Health check
curl http://localhost:3001/health

# Articles endpoint
curl http://localhost:3001/api/articles

# If these fail, server isn't running properly
```

## Specific Error Messages

### "Failed to connect to MongoDB"
1. Start MongoDB: `mongod`
2. Check connection string in `.env`
3. Verify MongoDB is listening: `netstat -an | grep 27017`

### "Port 3001 is already in use"
1. Kill existing process: `lsof -ti:3001 | xargs kill -9`
2. Or change port in `.env`

### "Cannot find module"
1. Install dependencies: `npm install`
2. Check you're in the `server` directory

### "Configuration validation failed"
1. Create `.env` file: `cp .env.example .env`
2. Add required variables (see above)

### "Search index initialization failed"
This is optional - Elasticsearch not required for basic functionality.
Comment out in `server/src/index.ts` if not using:
```typescript
// await SearchService.initializeIndex()
```

## Reset Everything

If all else fails, complete reset:

```bash
# 1. Stop all processes
lsof -ti:3001 | xargs kill -9
brew services stop mongodb-community

# 2. Clean database
mongosh news-platform --eval "db.dropDatabase()"

# 3. Clean dependencies
cd server
rm -rf node_modules package-lock.json dist
npm install

# 4. Restart MongoDB
brew services start mongodb-community

# 5. Seed database
npm run seed

# 6. Start server
npm run dev
```

## Getting Help

If you're still having issues, provide:

1. **Error message** from console
2. **What you were doing** when error occurred
3. **Output of troubleshoot script**: `./troubleshoot.sh`
4. **Server logs** from `npm run dev`

Example:
```
Error: ECONNREFUSED ::1:27017
When: Running npm run dev
MongoDB status: Not running
```

## Prevention

### Always Start MongoDB First
```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Backend
cd server && npm run dev

# Terminal 3: Frontend
npm run dev
```

### Use Process Manager (Optional)
```bash
# Install PM2
npm install -g pm2

# Start MongoDB as service
brew services start mongodb-community

# Start server with PM2
cd server
pm2 start npm --name "newsgator-api" -- run dev

# View logs
pm2 logs newsgator-api
```

## Quick Reference

| Issue | Command |
|-------|---------|
| Start MongoDB | `mongod` or `brew services start mongodb-community` |
| Kill port 3001 | `lsof -ti:3001 \| xargs kill -9` |
| Reset database | `mongosh news-platform --eval "db.dropDatabase()"` |
| Reinstall deps | `rm -rf node_modules && npm install` |
| Check MongoDB | `ps aux \| grep mongod` |
| Test connection | `mongosh --eval "db.adminCommand('ping')"` |
| View logs | `cd server && npm run dev` |
| Seed database | `cd server && npm run seed` |

---

**Most Common Fix**: Start MongoDB with `mongod` before running the server!
