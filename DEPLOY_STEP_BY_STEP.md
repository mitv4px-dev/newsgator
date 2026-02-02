# Deploy NewsGator - Step by Step Commands 🚀

Copy and paste these commands one by one in your terminal.

## ✅ Prerequisites

- ✅ MongoDB Atlas set up (done!)
- ✅ Railway CLI installed (done!)
- ✅ Vercel CLI installed (done!)

## 🎯 Step 1: Login to Railway

```bash
railway login
```

- Browser will open
- Click "Login with GitHub"
- Authorize Railway
- Return to terminal

## 🎯 Step 2: Deploy Backend to Railway

```bash
cd server

# Create project (when asked for name, type: newsgator-backend)
railway init

# Set environment variables
railway variables set NODE_ENV=production
railway variables set PORT=3001
railway variables set MONGODB_URI="mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator?retryWrites=true&w=majority"
railway variables set CORS_ORIGIN="https://newsgator.vercel.app"
railway variables set ENABLE_SCHEDULED_INGESTION=true
railway variables set NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05"

# Deploy
railway up

# Get your Railway URL (save this!)
railway domain

cd ..
```

**⚠️ SAVE YOUR RAILWAY URL!** You'll need it for the next step.

## 🎯 Step 3: Login to Vercel

```bash
vercel login
```

- Browser will open
- Click "Login with GitHub"
- Authorize Vercel
- Return to terminal

## 🎯 Step 4: Deploy Frontend to Vercel

```bash
# Deploy (replace YOUR_RAILWAY_URL with the URL from Step 2)
vercel --prod --yes --env NEXT_PUBLIC_API_URL="YOUR_RAILWAY_URL"
```

Example:
```bash
vercel --prod --yes --env NEXT_PUBLIC_API_URL="https://newsgator-production.up.railway.app"
```

**⚠️ SAVE YOUR VERCEL URL!** You'll get it after deployment.

## 🎯 Step 5: Update CORS

```bash
cd server

# Replace YOUR_VERCEL_URL with the URL from Step 4
railway variables set CORS_ORIGIN="YOUR_VERCEL_URL"

cd ..
```

Example:
```bash
railway variables set CORS_ORIGIN="https://newsgator-xyz.vercel.app"
```

## 🎯 Step 6: Trigger First Content Fetch

```bash
# Replace YOUR_RAILWAY_URL with your actual Railway URL
curl -X POST YOUR_RAILWAY_URL/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

Example:
```bash
curl -X POST https://newsgator-production.up.railway.app/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

## 🎉 Done!

Visit your Vercel URL and wait 1-2 minutes for articles to appear!

---

## 📝 Quick Reference

**Your MongoDB:**
- URI: `mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator`

**Commands to remember:**
```bash
# Check Railway status
cd server && railway status

# Check Vercel status
vercel ls

# View Railway logs
cd server && railway logs

# View Vercel logs
vercel logs
```

---

## 🆘 Troubleshooting

**Railway login fails?**
```bash
railway logout
railway login
```

**Vercel login fails?**
```bash
vercel logout
vercel login
```

**Deployment failed?**
```bash
# Check logs
cd server && railway logs
vercel logs

# Redeploy
cd server && railway up
vercel --prod
```

---

## 💰 Cost

**Total: $0/month forever!**

- MongoDB Atlas: Free 512MB
- Railway: Free $5 credit/month
- Vercel: Free 100GB/month

---

**Ready?** Start with Step 1! 🚀
