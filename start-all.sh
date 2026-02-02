#!/bin/bash

# NewsGator Startup Script
# Starts MongoDB, Backend, and Frontend

echo "🚀 Starting NewsGator Platform..."
echo ""

# Check if MongoDB is already running
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB already running"
else
    echo "📦 Starting MongoDB..."
    ./mongodb-macos-x86_64-7.0.4/bin/mongod --dbpath server/data/db --fork --logpath server/data/db/mongod.log
    sleep 2
    echo "✅ MongoDB started"
fi

echo ""
echo "🔧 Starting Backend Server..."
echo "   (This will run in the background)"
cd server
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"
cd ..

echo ""
echo "⏳ Waiting for backend to be ready..."
sleep 5

# Check if backend is responding
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ Backend is ready"
else
    echo "⚠️  Backend may still be starting..."
fi

echo ""
echo "🎨 Starting Frontend..."
echo "   (This will run in the foreground)"
echo ""
npm run dev

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
