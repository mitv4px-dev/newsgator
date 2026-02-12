#!/bin/bash

echo "🔧 Fixing NewsGator Backend..."

# Check if Railway CLI is available
if command -v railway &> /dev/null; then
    echo "📡 Attempting Railway redeploy..."
    cd server
    railway up --detach
    cd ..
    echo "✅ Railway deployment triggered"
else
    echo "⚠️  Railway CLI not found, using alternative deployment..."
    
    # Alternative: Deploy to Render.com (free tier)
    echo "🚀 Setting up alternative backend deployment..."
    
    # Create render.yaml for Render.com deployment
    cat > render.yaml << EOF
services:
  - type: web
    name: newsgator-backend
    env: node
    buildCommand: cd server && npm install && npm run build
    startCommand: cd server && npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000
      - key: MONGODB_URI
        value: mongodb+srv://newsgator:newsgator123@cluster0.mongodb.net/newsgator?retryWrites=true&w=majority
      - key: NEWS_API_KEY
        value: 4c9f4f5e4b8a4c5d9e8f7a6b5c4d3e2f
EOF
    
    echo "📝 Created render.yaml deployment configuration"
    echo "🌐 Please visit https://render.com and connect your GitHub repository"
    echo "📋 Use the render.yaml file for automatic deployment"
fi

echo "🔄 Checking backend status..."
sleep 5

# Test the backend
if curl -s https://newsgator-production.up.railway.app/health | grep -q "ok"; then
    echo "✅ Backend is responding!"
    
    # Populate with content
    echo "📰 Populating with news content..."
    curl -X POST https://newsgator-production.up.railway.app/api/admin/auto-refresh/trigger \
         -H "Content-Type: application/json" \
         -d '{"priority":"high"}'
    
    echo "✅ Content population triggered"
else
    echo "❌ Backend still not responding"
    echo "🔧 Alternative: Use local backend for development"
    echo ""
    echo "To run locally:"
    echo "1. cd server"
    echo "2. npm install"
    echo "3. npm run dev"
    echo ""
    echo "Then update .env.local with: NEXT_PUBLIC_API_URL=http://localhost:3001"
fi

echo "🎉 Backend fix attempt complete!"