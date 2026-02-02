# Host NewsGator Free Forever 🚀

## Overview

You can host NewsGator completely free using a combination of free-tier services. Here are the best options:

## 🎯 Recommended Free Stack

### Option 1: Vercel + Railway (Easiest)

**Frontend**: Vercel (Free Forever)
**Backend**: Railway (Free $5/month credit)
**Database**: MongoDB Atlas (Free 512MB)
**Total Cost**: $0/month

### Option 2: Netlify + Render (Most Reliable)

**Frontend**: Netlify (Free Forever)
**Backend**: Render (Free tier with limitations)
**Database**: MongoDB Atlas (Free 512MB)
**Total Cost**: $0/month

### Option 3: GitHub Pages + Fly.io (Best Performance)

**Frontend**: GitHub Pages (Free Forever)
**Backend**: Fly.io (Free tier: 3 VMs, 160GB bandwidth)
**Database**: MongoDB Atlas (Free 512MB)
**Total Cost**: $0/month

---

## 📋 Detailed Setup Instructions

## Option 1: Vercel + Railway (RECOMMENDED)

### Step 1: Deploy Frontend to Vercel

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub (free)

2. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

3. **Prepare Frontend for Deployment**
   ```bash
   # In your project root
   
   # Update next.config.js to use environment variable for API URL
   echo 'NEXT_PUBLIC_API_URL=https://your-backend.railway.app' > .env.production
   ```

4. **Update API calls to use environment variable**
   
   Edit `lib/api.ts`:
   ```typescript
   const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
   ```

5. **Deploy to Vercel**
   ```bash
   vercel
   # Follow prompts:
   # - Link to existing project? No
   # - Project name: newsgator
   # - Directory: ./
   # - Override settings? No
   ```

6. **Set Environment Variables in Vercel**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add: `NEXT_PUBLIC_API_URL` = `https://your-backend.railway.app`

### Step 2: Deploy Database to MongoDB Atlas

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up (free)

2. **Create Free Cluster**
   - Choose AWS
   - Select free tier (M0)
   - Choose region closest to you
   - Cluster name: `newsgator`

3. **Configure Database Access**
   - Database Access → Add New Database User
   - Username: `newsgator`
   - Password: Generate secure password
   - Database User Privileges: Read and write to any database

4. **Configure Network Access**
   - Network Access → Add IP Address
   - Allow Access from Anywhere: `0.0.0.0/0` (for Railway/Render)
   - Or add specific IPs later

5. **Get Connection String**
   - Clusters → Connect → Connect your application
   - Copy connection string:
   ```
   mongodb+srv://newsgator:<password>@cluster0.xxxxx.mongodb.net/newsgator?retryWrites=true&w=majority
   ```

### Step 3: Deploy Backend to Railway

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub (free)
   - Get $5/month credit (renews monthly)

2. **Create New Project**
   - Dashboard → New Project → Deploy from GitHub repo
   - Select your repository
   - Select `server` directory as root

3. **Configure Environment Variables**
   - Project → Variables → Add Variables:
   ```bash
   NODE_ENV=production
   PORT=3001
   MONGODB_URI=mongodb+srv://newsgator:<password>@cluster0.xxxxx.mongodb.net/newsgator
   CORS_ORIGIN=https://your-app.vercel.app
   ENABLE_SCHEDULED_INGESTION=true
   NEWSAPI_KEY=e6b60b5f7988404181c8cf25d5b1fa05
   ```

4. **Configure Build Settings**
   - Settings → Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Root Directory: `/server`

5. **Deploy**
   - Railway will auto-deploy
   - Get your URL: `https://your-app.railway.app`

6. **Update Vercel Environment Variable**
   - Go back to Vercel
   - Update `NEXT_PUBLIC_API_URL` with Railway URL
   - Redeploy frontend

### Step 4: Configure Custom Domain (Optional)

**Vercel (Frontend)**:
- Settings → Domains → Add Domain
- Follow DNS configuration steps

**Railway (Backend)**:
- Settings → Domains → Generate Domain
- Or add custom domain

---

## Option 2: Netlify + Render

### Step 1: Deploy Frontend to Netlify

1. **Create Netlify Account**
   - Go to https://www.netlify.com
   - Sign up with GitHub (free)

2. **Create `netlify.toml` in project root**
   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [[plugins]]
     package = "@netlify/plugin-nextjs"

   [build.environment]
     NEXT_PUBLIC_API_URL = "https://your-backend.onrender.com"
   ```

3. **Deploy**
   - New site from Git → Select repository
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Deploy site

4. **Set Environment Variables**
   - Site settings → Environment variables
   - Add: `NEXT_PUBLIC_API_URL`

### Step 2: Deploy Backend to Render

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub (free)

2. **Create Web Service**
   - New → Web Service
   - Connect repository
   - Root Directory: `server`
   - Environment: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

3. **Configure Environment Variables**
   ```bash
   NODE_ENV=production
   PORT=3001
   MONGODB_URI=mongodb+srv://...
   CORS_ORIGIN=https://your-app.netlify.app
   ENABLE_SCHEDULED_INGESTION=true
   ```

4. **Free Tier Limitations**
   - Service spins down after 15 min of inactivity
   - Spins up on request (cold start ~30s)
   - 750 hours/month free

---

## Option 3: Fly.io (Best for Full Control)

### Step 1: Deploy Backend to Fly.io

1. **Install Fly CLI**
   ```bash
   # macOS
   brew install flyctl
   
   # Or
   curl -L https://fly.io/install.sh | sh
   ```

2. **Sign Up**
   ```bash
   flyctl auth signup
   ```

3. **Create `fly.toml` in server directory**
   ```toml
   app = "newsgator-backend"
   primary_region = "sjc"

   [build]
     [build.args]
       NODE_VERSION = "18"

   [env]
     NODE_ENV = "production"
     PORT = "8080"

   [[services]]
     internal_port = 8080
     protocol = "tcp"

     [[services.ports]]
       handlers = ["http"]
       port = 80

     [[services.ports]]
       handlers = ["tls", "http"]
       port = 443

   [http_service]
     internal_port = 8080
     force_https = true
     auto_stop_machines = true
     auto_start_machines = true
     min_machines_running = 0
   ```

4. **Deploy**
   ```bash
   cd server
   flyctl launch
   # Follow prompts
   
   # Set secrets
   flyctl secrets set MONGODB_URI="mongodb+srv://..."
   flyctl secrets set CORS_ORIGIN="https://your-app.vercel.app"
   flyctl secrets set NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05"
   
   # Deploy
   flyctl deploy
   ```

5. **Free Tier**
   - 3 shared-cpu-1x VMs
   - 160GB outbound data transfer
   - Auto-stop when idle

### Step 2: Deploy Frontend to Vercel
- Follow Vercel steps from Option 1

---

## 🎁 Additional Free Services

### Image Hosting: Cloudinary
- **Free Tier**: 25GB storage, 25GB bandwidth/month
- **Setup**:
  1. Sign up at https://cloudinary.com
  2. Get API credentials
  3. Update image upload service

### CDN: Cloudflare
- **Free Tier**: Unlimited bandwidth
- **Setup**:
  1. Sign up at https://cloudflare.com
  2. Add your domain
  3. Update DNS settings

### Monitoring: UptimeRobot
- **Free Tier**: 50 monitors, 5-min intervals
- **Setup**:
  1. Sign up at https://uptimerobot.com
  2. Add monitors for frontend and backend
  3. Get email alerts

### Analytics: Google Analytics
- **Free Tier**: Unlimited
- **Setup**:
  1. Create GA4 property
  2. Add tracking code to Next.js

---

## 💰 Cost Comparison

| Service | Free Tier | Limitations | Best For |
|---------|-----------|-------------|----------|
| **Vercel** | Unlimited | 100GB bandwidth/month | Frontend |
| **Netlify** | Unlimited | 100GB bandwidth/month | Frontend |
| **Railway** | $5 credit/month | ~500 hours/month | Backend |
| **Render** | 750 hours/month | Spins down after 15min | Backend |
| **Fly.io** | 3 VMs | 160GB bandwidth/month | Backend |
| **MongoDB Atlas** | 512MB storage | Shared cluster | Database |
| **Cloudinary** | 25GB/month | Image transformations limited | Images |

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] Update API URLs to use environment variables
- [ ] Set up MongoDB Atlas cluster
- [ ] Configure CORS origins
- [ ] Test build locally (`npm run build`)
- [ ] Commit all changes to Git

### Frontend Deployment
- [ ] Deploy to Vercel/Netlify
- [ ] Set environment variables
- [ ] Configure custom domain (optional)
- [ ] Test deployment

### Backend Deployment
- [ ] Deploy to Railway/Render/Fly.io
- [ ] Set all environment variables
- [ ] Configure database connection
- [ ] Test API endpoints
- [ ] Verify WebSocket connection

### Post-Deployment
- [ ] Update frontend with backend URL
- [ ] Test end-to-end functionality
- [ ] Set up monitoring (UptimeRobot)
- [ ] Configure analytics (Google Analytics)
- [ ] Set up error tracking (Sentry free tier)

---

## 🔧 Configuration Files

### 1. Update `lib/api.ts`
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function fetchFeaturedArticles(limit: number = 5): Promise<ArticleResponse[]> {
  const response = await fetch(`${API_URL}/api/articles?featured=true&limit=${limit}`)
  // ... rest of code
}
```

### 2. Update `server/src/index.ts`
```typescript
// Use PORT from environment
const PORT = process.env.PORT || 3001

// Update CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}))
```

### 3. Create `.env.production` (Frontend)
```bash
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```

### 4. Create `.env` (Backend - for Railway/Render)
```bash
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://newsgator:password@cluster0.xxxxx.mongodb.net/newsgator
CORS_ORIGIN=https://your-app.vercel.app
ENABLE_SCHEDULED_INGESTION=true
NEWSAPI_KEY=e6b60b5f7988404181c8cf25d5b1fa05
```

---

## 🎯 Recommended Setup (Best Free Option)

**For NewsGator, I recommend:**

1. **Frontend**: Vercel
   - Best Next.js support
   - Automatic deployments
   - Great performance
   - Free SSL

2. **Backend**: Railway
   - $5/month credit (free)
   - Always-on (no cold starts)
   - Easy deployment
   - Good for cron jobs

3. **Database**: MongoDB Atlas
   - 512MB free forever
   - Reliable
   - Good performance

4. **Images**: Cloudinary
   - 25GB free
   - Image optimization
   - CDN included

**Total Cost**: $0/month ✨

---

## 📊 Performance Optimization for Free Tiers

### Reduce Database Usage
```typescript
// Add caching to reduce DB queries
import NodeCache from 'node-cache'
const cache = new NodeCache({ stdTTL: 300 }) // 5 min cache

router.get('/api/articles', async (req, res) => {
  const cacheKey = 'featured_articles'
  const cached = cache.get(cacheKey)
  
  if (cached) {
    return res.json(cached)
  }
  
  const articles = await Article.find().limit(10)
  cache.set(cacheKey, articles)
  res.json(articles)
})
```

### Optimize Auto-Refresh for Free Tier
```typescript
// Reduce frequency to save resources
// In AutoRefreshService.ts

// Change from 15 min to 30 min
this.scheduleJob('high-priority', '*/30 * * * *', () => {
  this.ingestSourcesByPriority('high')
})

// Change from 30 min to 60 min
this.scheduleJob('medium-priority', '0 * * * *', () => {
  this.ingestSourcesByPriority('medium')
})
```

### Reduce Image Storage
```typescript
// Compress images before storing
// Use Cloudinary transformations
const imageUrl = `https://res.cloudinary.com/your-cloud/image/upload/w_800,q_auto,f_auto/${imageId}`
```

---

## 🆘 Troubleshooting

### Backend Spins Down (Render)
**Solution**: Use a free uptime monitor to ping every 14 minutes
```bash
# UptimeRobot: Monitor your backend URL
# Interval: 5 minutes
# This keeps it awake during active hours
```

### MongoDB Connection Issues
**Solution**: Whitelist all IPs
```
Network Access → Add IP Address → 0.0.0.0/0
```

### CORS Errors
**Solution**: Update CORS origin
```typescript
app.use(cors({
  origin: [
    'https://your-app.vercel.app',
    'https://your-app.netlify.app',
    'http://localhost:3000'
  ],
  credentials: true,
}))
```

### Build Failures
**Solution**: Check Node version
```json
// package.json
{
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=9.0.0"
  }
}
```

---

## 🎓 Next Steps

1. **Deploy using recommended stack** (Vercel + Railway + MongoDB Atlas)
2. **Set up monitoring** (UptimeRobot)
3. **Configure custom domain** (optional)
4. **Add analytics** (Google Analytics)
5. **Set up error tracking** (Sentry free tier)
6. **Optimize for performance** (caching, image optimization)

---

## 📚 Resources

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **MongoDB Atlas**: https://docs.atlas.mongodb.com
- **Render Docs**: https://render.com/docs
- **Fly.io Docs**: https://fly.io/docs
- **Netlify Docs**: https://docs.netlify.com

---

## ✅ Summary

**Best Free Forever Stack:**
- Frontend: Vercel (Free)
- Backend: Railway ($5 credit/month = Free)
- Database: MongoDB Atlas (512MB Free)
- Images: Cloudinary (25GB Free)
- Monitoring: UptimeRobot (Free)

**Total Cost: $0/month** 🎉

Your NewsGator platform can run completely free with excellent performance and reliability!
