#!/bin/bash

# NewsGator Deployment Script
# This script helps you deploy NewsGator to free hosting services

set -e

echo "🚀 NewsGator Deployment Helper"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if git is initialized
if [ ! -d .git ]; then
    echo -e "${YELLOW}⚠️  Git repository not initialized${NC}"
    echo "Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit - NewsGator platform"
    echo -e "${GREEN}✅ Git repository initialized${NC}"
    echo ""
fi

# Check if remote is set
if ! git remote | grep -q origin; then
    echo -e "${YELLOW}⚠️  No git remote found${NC}"
    echo ""
    echo "Please create a GitHub repository and add it as remote:"
    echo -e "${BLUE}1. Go to https://github.com/new${NC}"
    echo -e "${BLUE}2. Create a new repository (e.g., 'newsgator')${NC}"
    echo -e "${BLUE}3. Run: git remote add origin https://github.com/YOUR_USERNAME/newsgator.git${NC}"
    echo -e "${BLUE}4. Run: git push -u origin main${NC}"
    echo ""
    exit 1
fi

echo -e "${GREEN}✅ Git repository configured${NC}"
echo ""

# Check if changes need to be committed
if ! git diff-index --quiet HEAD --; then
    echo -e "${YELLOW}⚠️  You have uncommitted changes${NC}"
    echo "Committing changes..."
    git add .
    git commit -m "Prepare for deployment"
    echo -e "${GREEN}✅ Changes committed${NC}"
    echo ""
fi

# Push to GitHub
echo "Pushing to GitHub..."
git push origin main || git push origin master
echo -e "${GREEN}✅ Code pushed to GitHub${NC}"
echo ""

echo "================================"
echo -e "${GREEN}✅ Repository ready for deployment!${NC}"
echo ""
echo "Next steps:"
echo ""
echo -e "${BLUE}1. Deploy Database (MongoDB Atlas)${NC}"
echo "   → Go to: https://www.mongodb.com/cloud/atlas"
echo "   → Sign up and create free M0 cluster"
echo "   → Create database user and get connection string"
echo ""
echo -e "${BLUE}2. Deploy Backend (Railway)${NC}"
echo "   → Go to: https://railway.app"
echo "   → Sign up with GitHub"
echo "   → New Project → Deploy from GitHub repo"
echo "   → Select your repository"
echo "   → Add environment variables (see server/.env.production.example)"
echo ""
echo -e "${BLUE}3. Deploy Frontend (Vercel)${NC}"
echo "   → Go to: https://vercel.com"
echo "   → Sign up with GitHub"
echo "   → New Project → Import your repository"
echo "   → Add NEXT_PUBLIC_API_URL environment variable"
echo ""
echo "📚 Full guide: See DEPLOYMENT_STEPS.md"
echo ""
