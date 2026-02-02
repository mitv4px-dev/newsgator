#!/bin/bash

# NewsGator Railway Deployment (Non-Interactive)
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║              NewsGator Railway Deployment                    ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

MONGODB_URI="mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator?retryWrites=true&w=majority"

cd server

echo "Step 1: Railway Backend"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Login check
if ! railway whoami &> /dev/null; then
    echo -e "${YELLOW}Please run: railway login${NC}"
    echo "Then run this script again"
    exit 1
fi

echo -e "${GREEN}✓ Logged in to Railway${NC}"
echo ""

# Create project with name
echo "Creating Railway project..."
echo "newsgator-backend" | railway init

echo -e "${GREEN}✓ Project created${NC}"
echo ""

# Set variables
echo "Setting environment variables..."
railway variables set NODE_ENV=production
railway variables set PORT=3001
railway variables set MONGODB_URI="$MONGODB_URI"
railway variables set CORS_ORIGIN="https://newsgator.vercel.app"
railway variables set ENABLE_SCHEDULED_INGESTION=true
railway variables set NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05"

echo -e "${GREEN}✓ Variables set${NC}"
echo ""

# Deploy
echo "Deploying..."
railway up --detach

echo -e "${GREEN}✓ Deployed${NC}"
echo ""

# Get URL
echo "Getting Railway URL..."
sleep 5
RAILWAY_URL=$(railway domain 2>/dev/null || echo "")

if [ -z "$RAILWAY_URL" ]; then
    echo "Generating domain..."
    railway domain
    sleep 3
    RAILWAY_URL=$(railway domain 2>/dev/null)
fi

echo -e "${GREEN}✓ Railway URL: $RAILWAY_URL${NC}"
echo ""

cd ..

echo "Step 2: Vercel Frontend"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Login check
if ! vercel whoami &> /dev/null; then
    echo -e "${YELLOW}Please run: vercel login${NC}"
    echo "Then run this script again"
    exit 1
fi

echo -e "${GREEN}✓ Logged in to Vercel${NC}"
echo ""

# Deploy
echo "Deploying to Vercel..."
vercel --prod --yes --env NEXT_PUBLIC_API_URL="$RAILWAY_URL"

VERCEL_URL=$(vercel inspect --json 2>/dev/null | grep -o '"url":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "newsgator.vercel.app")

echo -e "${GREEN}✓ Vercel URL: https://$VERCEL_URL${NC}"
echo ""

echo "Step 3: Update CORS"
echo "════════════════════════════════════════════════════════════════"
echo ""

cd server
railway variables set CORS_ORIGIN="https://$VERCEL_URL"
echo -e "${GREEN}✓ CORS updated${NC}"
cd ..

echo ""
echo "════════════════════════════════════════════════════════════════"
echo -e "${GREEN}🎉 DEPLOYMENT COMPLETE!${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "Frontend:  https://$VERCEL_URL"
echo "Backend:   $RAILWAY_URL"
echo ""
echo "Trigger first fetch:"
echo "curl -X POST $RAILWAY_URL/api/admin/auto-refresh/trigger -H 'Content-Type: application/json' -d '{\"priority\":\"high\"}'"
echo ""
