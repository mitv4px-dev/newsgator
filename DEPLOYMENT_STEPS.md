# Quick Deployment Guide 🚀

## Prerequisites
- GitHub account
- Git installed locally
- Your code pushed to GitHub

## Step-by-Step Deployment (15 minutes)

### 1. Set Up Database (5 minutes)

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create free cluster (M0)
4. Create database user:
   - Username: `newsgator`
   - Password: Generate strong password (save it!)
5. Network Access: Allow `0.0.0.0/0`
6. Get connection string:
   ```
   mongodb+srv://newsgator:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/newsgator
   ```

### 2. Deploy Backend (5 minutes)

**Option A: Railway (Recommended)**

1. Go to https://railway.app
2. Sign up with GitHub
3. New Project → Deploy from GitHub repo
4. Select your repository
5. Add environment variables:
   ```
   NODE_ENV=production
   PORT=3001
   MONGODB_URI=mongodb+srv://newsgator:YOUR_PASSWORD@...
   CORS_ORIGIN=https://your-app.vercel.app
   ENABLE_SCHEDULED_INGESTION=true
   NEWSAPI_KEY=e6b60b5f7988404181c8cf25d5b1fa05
   ```
6. Settings → Root Directory: `/server`
7. Deploy!
8. Copy your Railway URL: `https://your-app.railway.app`

**Option B: Render**

1. Go to https://render.com
2. Sign up with GitHub
3. New → Web Service
4. Connect repository
5. Root Directory: `server`
6. Build Command: `npm install && npm run build`
7. Start Command: `npm start`
8. Add environment variables (same as above)
9. Create Web Service
10. Copy your Render URL: `https://your-app.onrender.com`

### 3. Deploy Frontend (5 minutes)

**Vercel (Recommended)**

1. Go to https://vercel.com
2. Sign up with GitHub
3. New Project → Import Git Repository
4. Select your repository
5. Framework Preset: Next.js
6. Root Directory: `./`
7. Add environment variable:
   ```
   NEXT_PUBLIC_API_URL=https://your-app.railway.app
   ```
   (Use your Railway/Render URL from step 2)
8. Deploy!
9. Your site is live at: `https://your-app.vercel.app`

### 4. Update CORS (2 minutes)

1. Go back to Railway/Render
2. Update `CORS_ORIGIN` environment variable:
   ```
   CORS_ORIGIN=https://your-app.vercel.app
   ```
   (Use your Vercel URL from step 3)
3. Redeploy backend

### 5. Test Your Deployment

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Check if articles load
3. Test navigation
4. Verify real-time updates work

## Done! 🎉

Your NewsGator is now live and free forever!

## Troubleshooting

### Articles Not Loading?
- Check backend URL in Vercel environment variables
- Verify MongoDB connection string
- Check Railway/Render logs for errors

### CORS Errors?
- Update `CORS_ORIGIN` in backend to match your Vercel URL
- Redeploy backend

### Build Failures?
- Check Node version (should be 18+)
- Verify all dependencies are in package.json
- Check build logs for specific errors

## Next Steps

1. **Custom Domain** (Optional)
   - Vercel: Settings → Domains → Add
   - Railway: Settings → Domains → Add

2. **Monitoring** (Recommended)
   - Sign up at https://uptimerobot.com
   - Add monitors for frontend and backend
   - Get email alerts if site goes down

3. **Analytics** (Optional)
   - Set up Google Analytics
   - Add tracking code to Next.js

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **MongoDB Atlas**: https://docs.atlas.mongodb.com

---

**Total Time**: ~15 minutes
**Total Cost**: $0/month forever! ✨
