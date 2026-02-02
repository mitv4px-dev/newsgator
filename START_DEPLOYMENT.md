# 🚀 Deploy NewsGator Now - Copy & Paste Commands

Everything is ready! Just copy and paste these commands into your terminal.

## ✅ What You Have

- ✅ MongoDB Atlas: `mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator`
- ✅ NewsAPI Key: `e6b60b5f7988404181c8cf25d5b1fa05`
- ✅ Railway CLI installed
- ✅ Vercel CLI installed

---

## 📦 Step 1: Deploy Backend to Railway (3 minutes)

Open your terminal and run these commands:

```bash
cd server
railway login
```

**→ Browser will open. Login with GitHub and authorize Railway.**

After login, continue:

```bash
railway init
```

**→ When asked for project name, type:** `newsgator-backend`

Now set environment variables:

```bash
railway variables set NODE_ENV=production
railway variables set PORT=3001
railway variables set MONGODB_URI="mongodb+srv://sahilkouls_db_user:4FeJB0dxkRKdOwoc@newsgator.jb1crzy.mongodb.net/newsgator?retryWrites=true&w=majority"
railway variables set CORS_ORIGIN="https://newsgator.vercel.app"
railway variables set ENABLE_SCHEDULED_INGESTION=true
railway variables set NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05"
```

Deploy:

```bash
railway up
```

Get your Railway URL:

```bash
railway domain
```

**⚠️ IMPORTANT: Copy and save your Railway URL!** It will look like:
`https://newsgator-backend-production.up.railway.app`

Go back to root:

```bash
cd ..
```

---

## 📦 Step 2: Deploy Frontend to Vercel (2 minutes)

```bash
vercel login
```

**→ Browser will open. Login with GitHub and authorize Vercel.**

After login, deploy:

```bash
vercel --prod --yes
```

**⚠️ IMPORTANT: Copy and save your Vercel URL!** It will look like:
`https://newsgator-xyz123.vercel.app`

Now add the environment variable:

```bash
vercel env add NEXT_PUBLIC_API_URL
```

**→ When prompted:**
- Value: Paste your Railway URL from Step 1
- Environment: Select "Production"

Redeploy with the new variable:

```bash
vercel --prod --yes
```

---

## 📦 Step 3: Update CORS (1 minute)

```bash
cd server
railway variables set CORS_ORIGIN="YOUR_VERCEL_URL_HERE"
cd ..
```

**Replace `YOUR_VERCEL_URL_HERE` with your actual Vercel URL from Step 2.**

Example:
```bash
railway variables set CORS_ORIGIN="https://newsgator-xyz123.vercel.app"
```

---

## 📦 Step 4: Trigger First Content Fetch (30 seconds)

```bash
curl -X POST YOUR_RAILWAY_URL_HERE/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

**Replace `YOUR_RAILWAY_URL_HERE` with your Railway URL from Step 1.**

Example:
```bash
curl -X POST https://newsgator-backend-production.up.railway.app/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

---

## 🎉 Done!

Visit your Vercel URL and wait 1-2 minutes for articles to appear!

**Your NewsGator is now live at:**
- 🌐 Frontend: Your Vercel URL
- 🔧 Backend: Your Railway URL

**Cost: $0/month forever!**

---

## 🔍 Check Status

```bash
# View Railway logs
cd server && railway logs

# View Vercel logs
vercel logs

# Check backend health
curl YOUR_RAILWAY_URL/health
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

**No articles showing?**
- Wait 2-3 minutes after triggering content fetch
- Check Railway logs: `cd server && railway logs`
- Trigger fetch again: Run Step 4 command again

**CORS errors?**
- Make sure CORS_ORIGIN matches your Vercel URL exactly
- Run Step 3 again with correct URL

---

## 📝 What Happens Next?

1. **Auto-refresh runs every 15 minutes** for high-priority sources
2. **WebSocket updates** push new articles in real-time
3. **Trust scoring** calculates credibility for each article
4. **Image optimization** happens automatically

Your NewsGator is now a production news platform! 🎉

---

**Ready? Start with Step 1!** 🚀
