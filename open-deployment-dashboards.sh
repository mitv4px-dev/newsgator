#!/bin/bash

echo "🚀 Opening deployment dashboards..."
echo ""
echo "Opening Railway project..."
open "https://railway.com/project/7427581e-239e-4962-9b99-b9d2f12548a0"

sleep 2

echo "Opening Vercel project..."
open "https://vercel.com/s-projects-ba7337c6/newsgator"

sleep 2

echo "Opening MongoDB Atlas..."
open "https://cloud.mongodb.com"

echo ""
echo "✅ All dashboards opened!"
echo ""
echo "📖 Follow the guide in: COMPLETE_DEPLOYMENT_NOW.md"
echo ""
echo "Quick steps:"
echo "1. Railway: New Service → GitHub Repo → server folder → Add 6 env vars → Deploy"
echo "2. Vercel: Settings → Delete old env vars → Add NEXT_PUBLIC_API_URL → Redeploy"
echo "3. Update CORS in Railway to your Vercel URL"
echo "4. Run: curl -X POST YOUR_RAILWAY_URL/api/admin/auto-refresh/trigger -H 'Content-Type: application/json' -d '{\"priority\":\"high\"}'"
echo ""
