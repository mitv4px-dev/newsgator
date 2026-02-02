# 🔗 Connect NewsGator to New GitHub Account

## Step 1: Create/Access Your New GitHub Account

1. **Go to GitHub.com** in your web browser
2. **Sign up for a new account** or **sign into your existing new account**
3. **Verify your email** if it's a new account

## Step 2: Set Up Git Configuration

Run these commands in your terminal (replace with your new account details):

```bash
# Set your new GitHub username and email
git config --global user.name "YourNewUsername"
git config --global user.email "your-new-email@example.com"

# Verify the configuration
git config --global --list
```

## Step 3: Create New Repository on GitHub

1. **Go to GitHub.com** and sign into your new account
2. **Click the "+" icon** in the top right corner
3. **Select "New repository"**
4. **Repository details:**
   - **Name:** `newsgator` (or your preferred name)
   - **Description:** `Professional news aggregation platform with trust scoring and real-time updates`
   - **Visibility:** Public (recommended) or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. **Click "Create repository"**

## Step 4: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the new remote (replace USERNAME with your GitHub username)
git remote add origin https://github.com/USERNAME/newsgator.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

## Step 5: Verify Connection

```bash
# Check remote connection
git remote -v

# Should show:
# origin  https://github.com/USERNAME/newsgator.git (fetch)
# origin  https://github.com/USERNAME/newsgator.git (push)
```

## Step 6: Update Vercel Connection (Optional)

If you want to connect Vercel to your new GitHub account:

1. **Go to vercel.com** and sign in
2. **Go to your project settings**
3. **Update the Git repository** to point to your new GitHub repo
4. **Redeploy** if needed

## 🎉 Success!

Your NewsGator project will now be:
- ✅ **Connected to your new GitHub account**
- ✅ **Backed up in the cloud**
- ✅ **Ready for collaboration**
- ✅ **Available for deployment from GitHub**

## Troubleshooting

### If you get authentication errors:
```bash
# Use personal access token instead of password
# Go to GitHub Settings > Developer settings > Personal access tokens
# Create a new token with repo permissions
# Use the token as your password when prompted
```

### If you need to change the remote URL later:
```bash
git remote set-url origin https://github.com/NEWUSERNAME/newsgator.git
```

---

**Ready to connect? Follow the steps above and your NewsGator platform will be connected to your new GitHub account!**