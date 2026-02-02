#!/bin/bash

echo "🔍 NewsGator Server Troubleshooting"
echo "===================================="
echo ""

# Check Node.js
echo "✓ Checking Node.js..."
node --version || echo "❌ Node.js not found"
echo ""

# Check npm
echo "✓ Checking npm..."
npm --version || echo "❌ npm not found"
echo ""

# Check MongoDB
echo "✓ Checking MongoDB..."
if pgrep -x "mongod" > /dev/null; then
    echo "✓ MongoDB is running"
else
    echo "❌ MongoDB is NOT running"
    echo "   Start with: mongod"
    echo "   Or: brew services start mongodb-community"
fi
echo ""

# Check if port 3001 is in use
echo "✓ Checking port 3001..."
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 3001 is already in use"
    echo "   Process using port:"
    lsof -i :3001
    echo ""
    echo "   To kill: lsof -ti:3001 | xargs kill -9"
else
    echo "✓ Port 3001 is available"
fi
echo ""

# Check .env file
echo "✓ Checking .env file..."
if [ -f ".env" ]; then
    echo "✓ .env file exists"
    if grep -q "MONGODB_URI" .env; then
        echo "✓ MONGODB_URI is set"
    else
        echo "⚠️  MONGODB_URI not found in .env"
    fi
else
    echo "❌ .env file not found"
    echo "   Copy .env.example to .env"
fi
echo ""

# Check node_modules
echo "✓ Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "✓ node_modules exists"
else
    echo "❌ node_modules not found"
    echo "   Run: npm install"
fi
echo ""

# Check database connection
echo "✓ Checking MongoDB connection..."
if command -v mongosh &> /dev/null; then
    mongosh --eval "db.adminCommand('ping')" --quiet && echo "✓ MongoDB connection successful" || echo "❌ Cannot connect to MongoDB"
elif command -v mongo &> /dev/null; then
    mongo --eval "db.adminCommand('ping')" --quiet && echo "✓ MongoDB connection successful" || echo "❌ Cannot connect to MongoDB"
else
    echo "⚠️  mongosh/mongo CLI not found, skipping connection test"
fi
echo ""

echo "===================================="
echo "Troubleshooting complete!"
echo ""
echo "Common fixes:"
echo "1. Start MongoDB: mongod"
echo "2. Install dependencies: npm install"
echo "3. Create .env file: cp .env.example .env"
echo "4. Kill port 3001: lsof -ti:3001 | xargs kill -9"
