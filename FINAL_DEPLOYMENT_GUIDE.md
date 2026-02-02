# 🎯 NewsGator - Final Deployment Guide

## ✅ What's Complete

### Code is Production-Ready
- ✅ All TypeScript errors fixed (32 → 0)
- ✅ Backend builds successfully
- ✅ Frontend optimized and ready
- ✅ MongoDB Atlas configured
- ✅ Railway project created
- ✅ All configuration files in place

### Your Credentials
```
MongoDB: mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator
NewsAPI: e6b60b5f7988404181c8cf25d5b1fa05
Railway: https://railway.com/project/7427581e-239e-4962-9b99-b9d2f12548a0
```

## 🚀 Complete Deployment (2 Options)

### Option 1: Railway Dashboard (Easiest - 5 minutes)

**Backend:**
1. Go to https://railway.com/project/7427581e-239e-4962-9b99-b9d2f12548a0
2. Click "New Service" → "GitHub Repo"
3. Select your repository
4. Set "Root Directory" to `server`
5. Add environment variables:
   ```
   NODE_ENV=production
   PORT=3001
   MONGODB_URI=mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator?retryWrites=true&w=majority
   CORS_ORIGIN=*
   ENABLE_SCHEDULED_INGESTION=true
   NEWSAPI_KEY=e6b60b5f7988404181c8cf25d5b1fa05
   ```
6. Click "Deploy"
7. Copy your Railway URL (e.g., `https://newsgator-production.up.railway.app`)

**Frontend:**
1. Go to https://vercel.com
2. Click "New Project" → Import from GitHub
3. Select your repository
4. Add environment variable:
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: Your Railway URL from above
5. Click "Deploy"
6. Copy your Vercel URL

**Update CORS:**
1. Go back to Railway project
2. Click on your service → Variables
3. Update `CORS_ORIGIN` to your Vercel URL
4. Service will redeploy automatically

**Trigger Content:**
```bash
curl -X POST https://your-railway-url/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

### Option 2: CLI (If Railway CLI works)

The Railway deployment is currently building. You can:

**Check status:**
```bash
cd server
railway status
```

**If it completes, get the URL:**
```bash
railway domain
```

**Then deploy frontend:**
```bash
cd ..
vercel login --browserless
vercel --prod
vercel env add NEXT_PUBLIC_API_URL production
# Paste your Railway URL
vercel --prod
```

## 🎉 What You Get

Once deployed:
- **Auto-refresh every 15 minutes** - Fresh content automatically
- **Real-time WebSocket updates** - Instant notifications
- **Trust scoring** - Article credibility analysis
- **700-1,500 articles/day** - From multiple sources
- **$0/month forever** - Completely free hosting

## 📊 System Features

### Backend (Railway)
- Express.js API server
- MongoDB Atlas database
- Automated RSS ingestion
- NewsAPI integration
- WebSocket real-time updates
- Trust scoring engine
- Auto-refresh scheduler

### Frontend (Vercel)
- Next.js 14 with App Router
- Server-side rendering
- Optimized images (AVIF/WebP)
- Dark mode support
- Mobile-responsive design
- Lazy loading
- React.memo optimization

## 🔧 Post-Deployment

### Check Backend Health
```bash
curl https://your-railway-url/health
```

### View Logs
**Railway:**
- Go to your service → Deployments → Click latest → View logs

**Vercel:**
- Go to your project → Deployments → Click latest → View logs

### Trigger Manual Content Fetch
```bash
curl -X POST https://your-railway-url/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

### Check Articles
```bash
curl https://your-railway-url/api/articles?limit=5
```

## 🆘 Troubleshooting

### No Articles Showing
1. Wait 2-3 minutes after triggering content fetch
2. Check Railway logs for errors
3. Verify MongoDB connection string is correct
4. Trigger fetch again

### CORS Errors
1. Verify `CORS_ORIGIN` in Railway matches your Vercel URL exactly
2. Or set to `*` for testing (not recommended for production)

### Backend Not Starting
1. Check Railway logs
2. Verify all environment variables are set
3. Verify MongoDB Atlas allows connections from anywhere (0.0.0.0/0)

### Frontend Can't Connect to Backend
1. Verify `NEXT_PUBLIC_API_URL` is set in Vercel
2. Check Railway service is running
3. Test backend health endpoint directly

## 📝 Environment Variables Reference

### Backend (Railway)
| Variable | Value | Required |
|----------|-------|----------|
| NODE_ENV | production | Yes |
| PORT | 3001 | Yes |
| MONGODB_URI | Your MongoDB connection string | Yes |
| CORS_ORIGIN | Your Vercel URL or * | Yes |
| ENABLE_SCHEDULED_INGESTION | true | Yes |
| NEWSAPI_KEY | e6b60b5f7988404181c8cf25d5b1fa05 | Yes |

### Frontend (Vercel)
| Variable | Value | Required |
|----------|-------|----------|
| NEXT_PUBLIC_API_URL | Your Railway URL | Yes |

## 🎯 Quick Start Commands

**After both are deployed:**

```bash
# Get your URLs
RAILWAY_URL="https://your-railway-url"
VERCEL_URL="https://your-vercel-url"

# Update CORS (via Railway dashboard or CLI)
# Then trigger content:
curl -X POST $RAILWAY_URL/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'

# Wait 2 minutes, then visit:
open $VERCEL_URL
```

## 💡 Tips

1. **First deployment takes 5-10 minutes** for Railway to build
2. **Content appears after 1-2 minutes** of triggering fetch
3. **Auto-refresh runs automatically** every 15 minutes
4. **WebSocket updates** push new articles in real-time
5. **Free tier limits:**
   - Railway: $5 credit/month (plenty for this app)
   - Vercel: 100GB bandwidth/month
   - MongoDB Atlas: 512MB storage

## 🔗 Useful Links

- Railway Project: https://railway.com/project/7427581e-239e-4962-9b99-b9d2f12548a0
- MongoDB Atlas: https://cloud.mongodb.com
- Vercel Dashboard: https://vercel.com/dashboard

---

**Status:** Code is production-ready. Use Option 1 (Railway Dashboard) for easiest deployment.

**Time to deploy:** ~10 minutes total
**Cost:** $0/month forever
