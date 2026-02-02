# Automated Deployment with CLI Tools 🤖

## Overview

I've created an automated deployment script that uses CLI tools to deploy NewsGator to free hosting services.

## Prerequisites

You'll need to install these CLI tools first:

### 1. Vercel CLI
```bash
npm install -g vercel
```

### 2. Railway CLI
```bash
npm install -g @railway/cli
```

### 3. MongoDB Atlas CLI
```bash
# macOS
brew install mongodb-atlas-cli

# Linux
curl -LO https://fastdl.mongodb.org/mongocli/mongodb-atlas-cli_latest_linux_x86_64.tar.gz
tar -zxvf mongodb-atlas-cli_latest_linux_x86_64.tar.gz
sudo mv mongodb-atlas-cli_*/bin/atlas /usr/local/bin/

# Windows
# Download from: https://www.mongodb.com/try/download/atlascli
```

## Automated Deployment

### Option 1: Run the Script (Recommended)

The script will:
- ✅ Check for required CLI tools
- ✅ Install missing tools (with permission)
- ✅ Authenticate with all services
- ✅ Create MongoDB cluster
- ✅ Deploy backend to Railway
- ✅ Deploy frontend to Vercel
- ✅ Configure environment variables
- ✅ Update CORS settings

```bash
./auto-deploy.sh
```

The script will:
1. Prompt you to login to each service (opens browser)
2. Create all resources automatically
3. Deploy your code
4. Give you the live URLs

**Time: ~10-15 minutes** (mostly waiting for MongoDB cluster creation)

### Option 2: Manual CLI Deployment

If you prefer to run commands manually:

#### Step 1: MongoDB Atlas
```bash
# Login
atlas auth login

# Create cluster
atlas clusters create newsgator \
  --provider AWS \
  --region US_EAST_1 \
  --tier M0

# Create user
atlas dbusers create \
  --username newsgator \
  --password YOUR_PASSWORD \
  --role readWriteAnyDatabase

# Get connection string
atlas clusters connectionStrings describe newsgator
```

#### Step 2: Railway Backend
```bash
cd server

# Login
railway login

# Initialize project
railway init

# Set environment variables
railway variables set NODE_ENV=production
railway variables set PORT=3001
railway variables set MONGODB_URI="your-connection-string"
railway variables set CORS_ORIGIN="https://your-app.vercel.app"
railway variables set ENABLE_SCHEDULED_INGESTION=true
railway variables set NEWSAPI_KEY="e6b60b5f7988404181c8cf25d5b1fa05"

# Deploy
railway up

# Get URL
railway domain
```

#### Step 3: Vercel Frontend
```bash
cd ..

# Login
vercel login

# Deploy
vercel --prod --env NEXT_PUBLIC_API_URL="your-railway-url"

# Get URL
vercel inspect
```

## What the Script Does

### 1. Checks CLI Tools
- Verifies Vercel CLI is installed
- Verifies Railway CLI is installed
- Verifies MongoDB Atlas CLI is installed
- Offers to install missing tools

### 2. MongoDB Atlas Setup
- Authenticates with MongoDB Atlas
- Creates free M0 cluster (if doesn't exist)
- Creates database user with secure password
- Configures network access
- Gets connection string

### 3. Railway Deployment
- Authenticates with Railway
- Creates new project
- Sets all environment variables
- Deploys backend code
- Gets deployment URL

### 4. Vercel Deployment
- Authenticates with Vercel
- Deploys frontend code
- Sets API URL environment variable
- Gets deployment URL

### 5. Final Configuration
- Updates CORS in Railway with Vercel URL
- Saves all credentials to `deployment-info.txt`
- Displays summary with URLs

## Authentication

Each service requires authentication (one-time):

### Vercel
```bash
vercel login
# Opens browser → Login with GitHub
```

### Railway
```bash
railway login
# Opens browser → Login with GitHub
```

### MongoDB Atlas
```bash
atlas auth login
# Opens browser → Login with email/Google
```

## Output

After successful deployment, you'll get:

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║              🎉 DEPLOYMENT COMPLETE! 🎉                      ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

📍 URLs:
   Frontend:  https://newsgator-xyz.vercel.app
   Backend:   https://newsgator-production.up.railway.app
   Database:  MongoDB Atlas (newsgator cluster)

🔑 Credentials:
   MongoDB User: newsgator
   MongoDB Pass: [auto-generated]

💰 Cost: $0/month forever!
```

## Saved Information

All deployment info is saved to `deployment-info.txt`:
- Frontend URL
- Backend URL
- MongoDB connection string
- Database credentials
- Deployment timestamp

## Troubleshooting

### CLI Tool Not Found
```bash
# Install missing tool
npm install -g vercel
npm install -g @railway/cli
brew install mongodb-atlas-cli
```

### Authentication Failed
```bash
# Re-authenticate
vercel logout && vercel login
railway logout && railway login
atlas auth logout && atlas auth login
```

### Deployment Failed
```bash
# Check logs
railway logs
vercel logs

# Redeploy
railway up
vercel --prod
```

### MongoDB Cluster Creation Slow
- This is normal - takes 5-10 minutes
- The script will wait automatically
- You can check progress in MongoDB Atlas dashboard

## Manual Deployment Alternative

If you prefer the web UI (easier for first time):

1. **MongoDB Atlas**: https://mongodb.com/cloud/atlas
2. **Railway**: https://railway.app
3. **Vercel**: https://vercel.com

Follow the guide in `DEPLOY_NOW.md`

## Advantages of CLI Deployment

✅ **Faster**: No clicking through web UIs
✅ **Automated**: Script does everything
✅ **Reproducible**: Can redeploy anytime
✅ **Scriptable**: Can integrate into CI/CD
✅ **Version Controlled**: Deployment config in code

## Disadvantages

❌ **Requires CLI tools**: Need to install first
❌ **Terminal-based**: Less visual feedback
❌ **Authentication**: Still need browser for login
❌ **Learning curve**: Need to understand CLI commands

## Recommendation

**For first deployment**: Use web UI (`DEPLOY_NOW.md`)
- Easier to understand
- Visual feedback
- No CLI tools needed

**For subsequent deployments**: Use CLI script
- Much faster
- Automated
- Reproducible

## Next Steps After Deployment

1. **Visit your frontend URL**
2. **Trigger first content fetch**:
   ```bash
   curl -X POST https://your-backend-url/api/admin/auto-refresh/trigger \
     -H "Content-Type: application/json" \
     -d '{"priority":"high"}'
   ```
3. **Wait 1-2 minutes** for articles to appear
4. **Set up monitoring** (optional):
   ```bash
   # Add to UptimeRobot
   # https://uptimerobot.com
   ```

## Cost

**Total: $0/month forever!**

All services used have permanent free tiers:
- Vercel: 100GB bandwidth/month
- Railway: $5 credit/month (~500 hours)
- MongoDB Atlas: 512MB storage

---

**Ready to deploy?**

```bash
./auto-deploy.sh
```

Or follow the manual guide in `DEPLOY_NOW.md`
