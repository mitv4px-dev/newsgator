#!/bin/bash

# NewsGator Automated Deployment Script
# This script uses CLI tools to deploy to free hosting services

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                                                              ║"
echo "║          NewsGator Automated Deployment Script              ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# Check if CLI tools are installed
echo -e "${YELLOW}Checking for required CLI tools...${NC}"
echo ""

# Check for Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo -e "${RED}✗ Vercel CLI not found${NC}"
    echo "  Install: npm install -g vercel"
    VERCEL_MISSING=true
else
    echo -e "${GREEN}✓ Vercel CLI installed${NC}"
    VERCEL_MISSING=false
fi

# Check for Railway CLI
if ! command -v railway &> /dev/null; then
    echo -e "${RED}✗ Railway CLI not found${NC}"
    echo "  Install: npm install -g @railway/cli"
    RAILWAY_MISSING=true
else
    echo -e "${GREEN}✓ Railway CLI installed${NC}"
    RAILWAY_MISSING=false
fi

# Check for MongoDB Atlas CLI
if ! command -v atlas &> /dev/null; then
    echo -e "${RED}✗ MongoDB Atlas CLI not found${NC}"
    echo "  Install: brew install mongodb-atlas-cli (macOS)"
    echo "  Or visit: https://www.mongodb.com/docs/atlas/cli/stable/install-atlas-cli/"
    ATLAS_MISSING=true
else
    echo -e "${GREEN}✓ MongoDB Atlas CLI installed${NC}"
    ATLAS_MISSING=false
fi

echo ""

# If any tools are missing, offer to install
if [ "$VERCEL_MISSING" = true ] || [ "$RAILWAY_MISSING" = true ] || [ "$ATLAS_MISSING" = true ]; then
    echo -e "${YELLOW}Some CLI tools are missing. Would you like to install them? (y/n)${NC}"
    read -r INSTALL_TOOLS
    
    if [ "$INSTALL_TOOLS" = "y" ]; then
        echo ""
        echo -e "${BLUE}Installing CLI tools...${NC}"
        
        if [ "$VERCEL_MISSING" = true ]; then
            echo "Installing Vercel CLI..."
            npm install -g vercel
        fi
        
        if [ "$RAILWAY_MISSING" = true ]; then
            echo "Installing Railway CLI..."
            npm install -g @railway/cli
        fi
        
        if [ "$ATLAS_MISSING" = true ]; then
            echo "Installing MongoDB Atlas CLI..."
            if [[ "$OSTYPE" == "darwin"* ]]; then
                brew install mongodb-atlas-cli
            else
                echo -e "${RED}Please install MongoDB Atlas CLI manually:${NC}"
                echo "https://www.mongodb.com/docs/atlas/cli/stable/install-atlas-cli/"
                exit 1
            fi
        fi
        
        echo -e "${GREEN}✓ CLI tools installed${NC}"
        echo ""
    else
        echo ""
        echo -e "${RED}Cannot proceed without CLI tools. Exiting.${NC}"
        echo ""
        echo "Install manually:"
        echo "  npm install -g vercel"
        echo "  npm install -g @railway/cli"
        echo "  brew install mongodb-atlas-cli (macOS)"
        echo ""
        exit 1
    fi
fi

echo "════════════════════════════════════════════════════════════════"
echo ""

# Step 1: MongoDB Atlas Setup
echo -e "${BLUE}Step 1: MongoDB Atlas Setup${NC}"
echo "────────────────────────────────────────────────────────────────"
echo ""

if ! atlas auth whoami &> /dev/null; then
    echo "You need to authenticate with MongoDB Atlas."
    echo "This will open a browser window for login."
    echo ""
    echo -e "${YELLOW}Press Enter to continue...${NC}"
    read -r
    
    atlas auth login
fi

echo -e "${GREEN}✓ Authenticated with MongoDB Atlas${NC}"
echo ""

# Check if cluster exists
echo "Checking for existing cluster..."
CLUSTER_EXISTS=$(atlas clusters list --output json 2>/dev/null | grep -c "newsgator" || true)

if [ "$CLUSTER_EXISTS" -eq 0 ]; then
    echo "Creating free MongoDB cluster (this takes 5-10 minutes)..."
    echo ""
    
    # Create cluster
    atlas clusters create newsgator \
        --provider AWS \
        --region US_EAST_1 \
        --tier M0 \
        --tag "app=newsgator" \
        --tag "env=production"
    
    echo ""
    echo -e "${GREEN}✓ Cluster created${NC}"
else
    echo -e "${GREEN}✓ Cluster 'newsgator' already exists${NC}"
fi

echo ""

# Create database user
echo "Creating database user..."
DB_PASSWORD=$(openssl rand -base64 16 | tr -d "=+/" | cut -c1-16)

atlas dbusers create \
    --username newsgator \
    --password "$DB_PASSWORD" \
    --role readWriteAnyDatabase \
    2>/dev/null || echo "User may already exist"

echo -e "${GREEN}✓ Database user created${NC}"
echo ""

# Get connection string
echo "Getting connection string..."
CONNECTION_STRING=$(atlas clusters connectionStrings describe newsgator --type standard --output json | grep -o 'mongodb+srv://[^"]*')
MONGODB_URI="${CONNECTION_STRING//<password>/$DB_PASSWORD}"
MONGODB_URI="${MONGODB_URI//\?/newsgator?}"

echo -e "${GREEN}✓ Connection string obtained${NC}"
echo ""

# Step 2: Railway Backend Deployment
echo "════════════════════════════════════════════════════════════════"
echo ""
echo -e "${BLUE}Step 2: Railway Backend Deployment${NC}"
echo "────────────────────────────────────────────────────────────────"
echo ""

if ! railway whoami &> /dev/null; then
    echo "You need to authenticate with Railway."
    echo "This will open a browser window for login."
    echo ""
    echo -e "${YELLOW}Press Enter to continue...${NC}"
    read -r
    
    railway login
fi

echo -e "${GREEN}✓ Authenticated with Railway${NC}"
echo ""

# Create Railway project
cd server

if [ ! -f .railway.json ]; then
    echo "Creating Railway project..."
    railway init
    echo -e "${GREEN}✓ Railway project created${NC}"
else
    echo -e "${GREEN}✓ Railway project already exists${NC}"
fi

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

# Deploy to Railway
echo "Deploying backend to Railway..."
railway up

echo -e "${GREEN}✓ Backend deployed to Railway${NC}"
echo ""

# Get Railway URL
RAILWAY_URL=$(railway domain)
echo "Railway URL: $RAILWAY_URL"
echo ""

cd ..

# Step 3: Vercel Frontend Deployment
echo "════════════════════════════════════════════════════════════════"
echo ""
echo -e "${BLUE}Step 3: Vercel Frontend Deployment${NC}"
echo "────────────────────────────────────────────────────────────────"
echo ""

if ! vercel whoami &> /dev/null; then
    echo "You need to authenticate with Vercel."
    echo ""
    echo -e "${YELLOW}Press Enter to continue...${NC}"
    read -r
    
    vercel login
fi

echo -e "${GREEN}✓ Authenticated with Vercel${NC}"
echo ""

# Deploy to Vercel
echo "Deploying frontend to Vercel..."

vercel --prod \
    --yes \
    --env NEXT_PUBLIC_API_URL="$RAILWAY_URL"

echo ""
echo -e "${GREEN}✓ Frontend deployed to Vercel${NC}"
echo ""

# Get Vercel URL
VERCEL_URL=$(vercel inspect --json | grep -o '"url":"[^"]*"' | head -1 | cut -d'"' -f4)

echo "Vercel URL: https://$VERCEL_URL"
echo ""

# Step 4: Update CORS
echo "════════════════════════════════════════════════════════════════"
echo ""
echo -e "${BLUE}Step 4: Updating CORS Configuration${NC}"
echo "────────────────────────────────────────────────────────────────"
echo ""

cd server
railway variables set CORS_ORIGIN="https://$VERCEL_URL"
echo -e "${GREEN}✓ CORS updated${NC}"
cd ..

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
echo -e "${BLUE}Your NewsGator is now live!${NC}"
echo ""
echo "📍 URLs:"
echo "   Frontend:  https://$VERCEL_URL"
echo "   Backend:   $RAILWAY_URL"
echo "   Database:  MongoDB Atlas (newsgator cluster)"
echo ""
echo "🔑 Credentials:"
echo "   MongoDB User: newsgator"
echo "   MongoDB Pass: $DB_PASSWORD"
echo ""
echo "📊 Next Steps:"
echo "   1. Visit your frontend URL"
echo "   2. Trigger first content fetch:"
echo "      curl -X POST $RAILWAY_URL/api/admin/auto-refresh/trigger"
echo "   3. Wait 1-2 minutes for articles to appear"
echo ""
echo "💰 Cost: \$0/month forever!"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""

# Save credentials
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
  MongoDB User: newsgator
  MongoDB Pass: $DB_PASSWORD

Services:
  - Vercel (Frontend)
  - Railway (Backend)
  - MongoDB Atlas (Database)

Cost: \$0/month

Next Steps:
  1. Visit https://$VERCEL_URL
  2. Trigger content fetch:
     curl -X POST $RAILWAY_URL/api/admin/auto-refresh/trigger
  3. Enjoy your free news platform!
EOF

echo -e "${GREEN}✓ Deployment info saved to: deployment-info.txt${NC}"
echo ""
