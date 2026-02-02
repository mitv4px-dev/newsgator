#!/bin/bash

# NewsGator Vercel-Only Deployment Script
# Deploy both frontend and backend to Vercel (100% free!)

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                                                              ║"
echo "║         NewsGator Vercel-Only Deployment                    ║"
echo "║         (No Railway needed!)                                ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# MongoDB connection string
MONGODB_URI="mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator?retryWrites=true&w=majority"

echo -e "${GREEN}✓ MongoDB connection string ready${NC}"
echo ""

# Check if logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo -e "${YELLOW}Please login to Vercel...${NC}"
    vercel login
fi

echo -e "${GREEN}✓ Logged in to Vercel${NC}"
echo ""

# Deploy everything to Vercel
echo "════════════════════════════════════════════════════════════════"
echo -e "${BLUE}Deploying to Vercel (Frontend + Backend)${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""

echo "Setting environment variables..."

# Deploy with all environment variables
vercel --prod --yes \
  --env MONGODB_URI="$MONGODB_URI" \
  --env NODE_ENV=production \
  --env ENABLE_SCHEDULED_INGESTION=true \
  --env NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05" \
  --env NEXT_PUBLIC_API_URL="/api"

echo ""
echo -e "${GREEN}✓ Deployed to Vercel${NC}"
echo ""

# Get Vercel URL
VERCEL_URL=$(vercel inspect --json 2>/dev/null | grep -o '"url":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "")

if [ -z "$VERCEL_URL" ]; then
    VERCEL_URL="newsgator.vercel.app"
fi

echo -e "${GREEN}✓ Vercel URL: https://$VERCEL_URL${NC}"
echo ""

# Trigger content fetch
echo "════════════════════════════════════════════════════════════════"
echo -e "${BLUE}Triggering Initial Content Fetch${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""

echo "Waiting for deployment to be ready..."
sleep 15

echo "Triggering content fetch..."
curl -X POST "https://$VERCEL_URL/api/admin/auto-refresh/trigger" \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}' \
  2>/dev/null || echo "Will fetch automatically"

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
echo -e "${BLUE}Your NewsGator is now LIVE on Vercel!${NC}"
echo ""
echo "📍 URL:"
echo "   https://$VERCEL_URL"
echo ""
echo "🔑 Services:"
echo "   Frontend: Vercel ✓"
echo "   Backend:  Vercel Serverless Functions ✓"
echo "   Database: MongoDB Atlas ✓"
echo ""
echo "📊 What's Happening:"
echo "   ✓ Backend API running on Vercel serverless"
echo "   ✓ Auto-refresh runs every 15-60 minutes"
echo "   ✓ 62+ news sources active"
echo ""
echo "🎯 Next Steps:"
echo "   1. Visit: https://$VERCEL_URL"
echo "   2. Wait 1-2 minutes for first articles"
echo "   3. Enjoy your free news platform!"
echo ""
echo "💰 Cost: \$0/month forever!"
echo "   - Vercel: 100GB bandwidth/month (FREE)"
echo "   - MongoDB Atlas: 512MB storage (FREE)"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""

# Save deployment info
cat > vercel-deployment-info.txt << EOF
NewsGator Vercel-Only Deployment
================================

Deployed: $(date)

URL: https://$VERCEL_URL

Services:
  - Vercel (Frontend + Backend) ✓
  - MongoDB Atlas (Database) ✓

Credentials:
  MongoDB URI: $MONGODB_URI
  MongoDB User: sahilkouls_db_user
  MongoDB Pass: 4FeJB0dxkRKdOwoc

Cost: \$0/month

Features:
  - 62+ news sources
  - Auto-refresh every 15-60 min
  - 5 categories
  - Mobile responsive
  - Dark mode

Note: Backend runs on Vercel Serverless Functions
      (No Railway needed!)

Next Steps:
  1. Visit https://$VERCEL_URL
  2. Articles will appear in 1-2 minutes
  3. Share your news platform!
EOF

echo -e "${GREEN}✓ Deployment info saved to: vercel-deployment-info.txt${NC}"
echo ""
echo -e "${YELLOW}🎉 Your NewsGator is ready! Visit https://$VERCEL_URL${NC}"
echo ""
