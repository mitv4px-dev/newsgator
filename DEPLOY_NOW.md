# 🚀 Deploy NewsGator Now - Step by Step

Your code is ready! Follow these steps to deploy for FREE.

## ✅ Step 1: MongoDB Atlas (5 minutes)

### 1.1 Create Account
1. Open: https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google/GitHub (fastest)
3. Choose "Free" plan

### 1.2 Create Cluster
1. Click "Build a Database"
2. Choose **FREE** (M0) tier
3. Provider: **AWS**
4. Region: Choose closest to you (e.g., US East)
5. Cluster Name: `newsgator`
6. Click "Create"

### 1.3 Create Database User
1. Security → Database Access → Add New Database User
2. Authentication Method: **Password**
3. Username: `newsgator`
4. Password: Click "Autogenerate Secure Password" → **COPY IT!**
5. Database User Privileges: **Read and write to any database**
6. Click "Add User"

### 1.4 Allow Network Access
1. Security → Network Access → Add IP Address
2. Click "Allow Access from Anywhere"
3. IP Address: `0.0.0.0/0`
4. Click "Confirm"

### 1.5 Get Connection String
1. Database → Connect → Drivers
2. Driver: **Node.js**
3. Version: **5.5 or later**
4. Copy the connection string:
   ```
   mongodb+srv://newsgator:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password
6. Add database name at the end:
   ```
   mongodb+srv://newsgator:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/newsgator?retryWrites=true&w=majority
   ```
7. **SAVE THIS STRING** - you'll need it!

---

## ✅ Step 2: Railway Backend (5 minutes)

### 2.1 Create Account
1. Open: https://railway.app
2. Click "Login" → "Login with GitHub"
3. Authorize Railway

### 2.2 Create Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Select your repository: `scoels/newsgator`
4. Click "Deploy Now"

### 2.3 Configure Root Directory
1. Click on your service
2. Settings → Root Directory
3. Enter: `/server`
4. Click "Update"

### 2.4 Add Environment Variables
1. Click "Variables" tab
2. Click "New Variable" and add these one by one:

```bash
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://newsgator:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/newsgator?retryWrites=true&w=majority
CORS_ORIGIN=https://your-app.vercel.app
ENABLE_SCHEDULED_INGESTION=true
NEWSAPI_KEY=e6b60b5f7988404181c8cf25d5b1fa05
```

**Important**: 
- Replace `MONGODB_URI` with your actual connection string from Step 1.5
- Leave `CORS_ORIGIN` as is for now (we'll update it in Step 3)

### 2.5 Get Your Railway URL
1. Settings → Domains
2. Click "Generate Domain"
3. Copy your URL (e.g., `https://newsgator-production.up.railway.app`)
4. **SAVE THIS URL** - you'll need it!

### 2.6 Wait for Deployment
- Watch the deployment logs
- Wait for "Build successful" and "Deployment successful"
- Should take 2-3 minutes

---

## ✅ Step 3: Vercel Frontend (5 minutes)

### 3.1 Create Account
1. Open: https://vercel.com/signup
2. Click "Continue with GitHub"
3. Authorize Vercel

### 3.2 Import Project
1. Click "Add New..." → "Project"
2. Import Git Repository
3. Find `scoels/newsgator` → Click "Import"

### 3.3 Configure Project
1. Framework Preset: **Next.js** (auto-detected)
2. Root Directory: `./` (leave as is)
3. Build Command: `npm run build` (auto-filled)
4. Output Directory: `.next` (auto-filled)

### 3.4 Add Environment Variable
1. Click "Environment Variables"
2. Add variable:
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: Your Railway URL from Step 2.5 (e.g., `https://newsgator-production.up.railway.app`)
3. Click "Add"

### 3.5 Deploy
1. Click "Deploy"
2. Wait 2-3 minutes for build
3. Once done, click "Visit" to see your site!
4. Copy your Vercel URL (e.g., `https://newsgator-xyz.vercel.app`)

---

## ✅ Step 4: Update CORS (2 minutes)

### 4.1 Update Railway
1. Go back to Railway dashboard
2. Click on your service
3. Variables tab
4. Find `CORS_ORIGIN`
5. Update value to your Vercel URL from Step 3.5
6. Click "Update"
7. Wait for automatic redeploy (~1 minute)

---

## ✅ Step 5: Test Your Deployment

### 5.1 Test Frontend
1. Visit your Vercel URL
2. You should see the NewsGator homepage
3. Articles should load (might take 30 seconds first time)

### 5.2 Test Backend
1. Visit: `https://your-railway-url.railway.app/health`
2. You should see: `{"status":"ok"}`

### 5.3 Trigger Content Fetch
```bash
curl -X POST https://your-railway-url.railway.app/api/admin/auto-refresh/trigger \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

Wait 1-2 minutes, then refresh your site - articles should appear!

---

## 🎉 Success!

Your NewsGator is now live and FREE forever!

### Your URLs:
- **Frontend**: https://your-app.vercel.app
- **Backend**: https://your-app.railway.app
- **Database**: MongoDB Atlas (managed)

### What's Running:
- ✅ Auto-refresh every 15-60 minutes
- ✅ Real-time WebSocket updates
- ✅ 62+ news sources
- ✅ Automatic cleanup
- ✅ Source reputation tracking

---

## 🔧 Optional: Custom Domain

### Vercel (Frontend)
1. Vercel Dashboard → Your Project → Settings → Domains
2. Add your domain (e.g., `newsgator.com`)
3. Follow DNS configuration steps

### Railway (Backend)
1. Railway Dashboard → Your Service → Settings → Domains
2. Add custom domain (e.g., `api.newsgator.com`)
3. Update CORS_ORIGIN in Railway variables
4. Update NEXT_PUBLIC_API_URL in Vercel

---

## 📊 Monitor Your Site

### UptimeRobot (Free Monitoring)
1. Sign up: https://uptimerobot.com
2. Add Monitor → HTTP(s)
3. URL: Your Vercel URL
4. Monitoring Interval: 5 minutes
5. Add another monitor for Railway URL

### Check Stats
```bash
curl https://your-railway-url.railway.app/api/admin/auto-refresh/stats
```

---

## 🆘 Troubleshooting

### No Articles Loading?
1. Check Railway logs for errors
2. Verify MongoDB connection string
3. Manually trigger fetch (see Step 5.3)

### CORS Errors?
1. Verify CORS_ORIGIN in Railway matches your Vercel URL exactly
2. Include `https://` in the URL
3. No trailing slash

### Build Failures?
1. Check Railway logs
2. Verify all environment variables are set
3. Check Node version (should be 18+)

---

## 💰 Cost Breakdown

| Service | Cost | Limits |
|---------|------|--------|
| Vercel | **$0** | 100GB bandwidth/month |
| Railway | **$0** | $5 credit/month (~500 hours) |
| MongoDB Atlas | **$0** | 512MB storage |
| **Total** | **$0/month** | ✨ |

---

## 📚 Next Steps

1. **Add Custom Domain** (optional)
2. **Set up Monitoring** (UptimeRobot)
3. **Configure Analytics** (Google Analytics)
4. **Optimize Images** (Cloudinary)
5. **Add Error Tracking** (Sentry)

---

## 🎯 Quick Links

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Railway Dashboard**: https://railway.app/dashboard
- **MongoDB Atlas**: https://cloud.mongodb.com
- **Your GitHub Repo**: https://github.com/scoels/newsgator

---

**Need Help?** Check the full guides:
- `FREE_HOSTING_GUIDE.md` - Complete hosting guide
- `DEPLOYMENT_STEPS.md` - Quick deployment steps
- `AUTOMATION_COMPLETE.md` - System documentation

**Your NewsGator is ready to go live! 🚀**
