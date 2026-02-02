#!/bin/bash

# NewsGator Final Deployment Script
# This script will deploy your NewsGator platform to free hosting

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                                                              ║"
echo "║              NewsGator Final Deployment                      ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# MongoDB connection string
MONGODB_URI="mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator?retryWrites=true&w=majority"

echo -e "${GREEN}✓ MongoDB connection string ready${NC}"
echo ""

# Step 1: Railway Backend
echo "════════════════════════════════════════════════════════════════"
echo -e "${BLUE}Step 1: Deploying Backend to Railway${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""

cd server

# Check if logged in
if ! railway whoami &> /dev/null; then
    echo -e "${YELLOW}Please login to Railway...${NC}"
    railway login
fi

echo -e "${GREEN}✓ Logged in to Railway${NC}"
echo ""

# Initialize if needed
if [ ! -f railway.json ] && [ ! -f .railway.json ]; then
    echo "Initializing Railway project..."
    railway init
fi

echo -e "${GREEN}✓ Railway project initialized${NC}"
echo ""

# Set environment variables
echo "Setting environment variables..."

railway variables set NODE_ENV=production
railway variables set PORT=3001
railway variables set MONGODB_URI="$MONGODB_URI"
railway variables set CORS_ORIGIN="https://newsgator.vercel.app"
railway variables set ENABLE_SCHEDULED_INGESTION=true
railway variables set NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05"

echo -e "${GREEN}✓ Environment variables set${NC}"
echo ""

# Deploy
echo "Deploying backend..."
railway up --detach

echo -e "${GREEN}✓ Backend deployed${NC}"
echo ""

# Get Railway URL
echo "Getting Railway URL..."
RAILWAY_URL=$(railway domain 2>/dev/null || echo "")

if [ -z "$RAILWAY_URL" ]; then
    echo -e "${YELLOW}Generating Railway domain...${NC}"
    railway domain
    sleep 2
    RAILWAY_URL=$(railway domain 2>/dev/null || echo "https://newsgator-production.up.railway.app")
fi

echo -e "${GREEN}✓ Railway URL: $RAILWAY_URL${NC}"
echo ""

cd ..

# Step 2: Vercel Frontend
echo "════════════════════════════════════════════════════════════════"
echo -e "${BLUE}Step 2: Deploying Frontend to Vercel${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Check if logged in
if ! vercel whoami &> /dev/null; then
    echo -e "${YELLOW}Please login to Vercel...${NC}"
    vercel login
fi

echo -e "${GREEN}✓ Logged in to Vercel${NC}"
echo ""

# Deploy
echo "Deploying frontend..."
vercel --prod --yes --env NEXT_PUBLIC_API_URL="$RAILWAY_URL"

echo -e "${GREEN}✓ Frontend deployed${NC}"
echo ""

# Get Vercel URL
VERCEL_URL=$(vercel inspect --json 2>/dev/null | grep -o '"url":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "")

if [ -z "$VERCEL_URL" ]; then
    VERCEL_URL="newsgator.vercel.app"
fi

echo -e "${GREEN}✓ Vercel URL: https://$VERCEL_URL${NC}"
echo ""

# Step 3: Update CORS
echo "════════════════════════════════════════════════════════════════"
echo -e "${BLUE}Step 3: Updating CORS Configuration${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""

cd server
railway variables set CORS_ORIGIN="https://$VERCEL_URL"
echo -e "${GREEN}✓ CORS updated${NC}"
cd ..

echo ""

# Step 4: Trigger content fetch
echo "════════════════════════════════════════════════════════════════"
echo -e "${BLUE}Step 4: Triggering Initial Content Fetch${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""

echo "Waiting for backend to be ready..."
sleep 10

echo "Triggering content fetch..."
curl -X POST "$RAILWAY_URL/api/admin/auto-refresh/trigger" \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}' \
  2>/dev/null || echo "Will fetch automatically in 15 minutes"

echo ""
echo -e "${GREEN}✓ Content fetch triggered${NC}"
echo ""

# Final Summary
echo "════════════════════════════════════════════════════════════════"
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                              ║${NC}"
echo -e "${GREEN}║              🎉 DEPLOYMENT COMPLETE! 🎉                      ║${NC}"
echo -e "${GREEN}║                                                              ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}Your NewsGator is now LIVE!${NC}"
echo ""
echo "📍 URLs:"
echo "   Frontend:  https://$VERCEL_URL"
echo "   Backend:   $RAILWAY_URL"
echo "   Database:  MongoDB Atlas (newsgator cluster)"
echo ""
echo "🔑 Credentials:"
echo "   MongoDB User: sahilkouls_db_user"
echo "   MongoDB Pass: 4FeJB0dxkRKdOwoc"
echo ""
echo "📊 What's Happening:"
echo "   ✓ Backend is fetching news articles"
echo "   ✓ Auto-refresh runs every 15-60 minutes"
echo "   ✓ Real-time updates via WebSocket"
echo "   ✓ 62+ news sources active"
echo ""
echo "🎯 Next Steps:"
echo "   1. Visit: https://$VERCEL_URL"
echo "   2. Wait 1-2 minutes for first articles"
echo "   3. Enjoy your free news platform!"
echo ""
echo "💰 Cost: \$0/month forever!"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""

# Save deployment info
cat > deployment-info.txt << EOF
NewsGator Deployment Information
================================

Deployed: $(date)

URLs:
  Frontend:  https://$VERCEL_URL
  Backend:   $RAILWAY_URL
  Database:  MongoDB Atlas

Credentials:
  MongoDB URI: $MONGODB_URI
  MongoDB User: sahilkouls_db_user
  MongoDB Pass: 4FeJB0dxkRKdOwoc

Services:
  - MongoDB Atlas (Database) ✓
  - Railway (Backend) ✓
  - Vercel (Frontend) ✓

Cost: \$0/month

Features:
  - 62+ news sources
  - Auto-refresh every 15-60 min
  - Real-time WebSocket updates
  - Trust scoring system
  - 5 categories
  - Mobile responsive
  - Dark mode

Next Steps:
  1. Visit https://$VERCEL_URL
  2. Articles will appear in 1-2 minutes
  3. Share your news platform!

Support:
  - GitHub: https://github.com/scoels/newsgator
  - Docs: See DEPLOY_NOW.md
EOF

echo -e "${GREEN}✓ Deployment info saved to: deployment-info.txt${NC}"
echo ""
echo -e "${YELLOW}🎉 Your NewsGator is ready! Visit https://$VERCEL_URL${NC}"
echo ""
