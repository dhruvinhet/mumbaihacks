# FinWeave Deployment Guide

## 🚀 Deployment Architecture

**Recommended Setup:**
- **Backend**: Firebase Cloud Functions (Google Cloud Platform)
- **Frontend**: Vercel
- **Database**: Cloud Firestore (Firebase)
- **Authentication**: Firebase Auth

**Why NOT Render for Backend?**
Your backend uses Firebase Cloud Functions, which are designed for Google Cloud Platform. Deploying to Render would require rewriting all endpoints to Express.js. Firebase Functions is free for low usage and scales automatically.

---

## 📋 Pre-Deployment Checklist

### 1. **Get Required API Keys**

- [ ] **Gemini API Key**: Get from [Google AI Studio](https://aistudio.google.com/app/apikey)
  - Required for: AI insights, GST agent, credit scoring
  - Cost: Free tier available

- [ ] **Firebase Project**: Already have `finweave-fde77`
  - Ensure billing is enabled for Cloud Functions

### 2. **Install Required Tools**

```powershell
# Firebase CLI
npm install -g firebase-tools

# Vercel CLI (optional)
npm install -g vercel
```

### 3. **Authenticate**

```powershell
# Login to Firebase
firebase login

# Login to Vercel
vercel login
```

---

## 🔧 Part 1: Deploy Backend to Firebase Functions

### Step 1: Set Gemini API Key as Firebase Secret

```powershell
cd F:\FinWeave

# Set the Gemini API key as a secret
firebase functions:secrets:set GEMINI_API_KEY
# When prompted, paste your Gemini API key
```

### Step 2: Update Backend Package.json (if needed)

Ensure `backend/package.json` has the correct engine:

```json
{
  "engines": {
    "node": "20"
  }
}
```

### Step 3: Build Backend

```powershell
cd F:\FinWeave\backend
npm run build
```

Verify no errors in the `dist` folder.

### Step 4: Deploy to Firebase

```powershell
cd F:\FinWeave

# Deploy ONLY functions (not hosting, since we use Vercel for frontend)
firebase deploy --only functions

# Or deploy everything (functions + Firestore rules + storage rules)
firebase deploy
```

**Expected Output:**
```
✔  Deploy complete!

Functions:
  - getUserProfileApi(us-central1)
  - createUserProfileApi(us-central1)
  - analyzeGSTApi(us-central1)
  - autoDraftGSTApi(us-central1)
  - getGSTReturnApi(us-central1)
  - getGSTHistoryApi(us-central1)
  - proactiveGSTCheckApi(us-central1)
  ... (all other endpoints)
```

### Step 5: Note Your Functions URL

Your functions will be available at:
```
https://us-central1-finweave-fde77.cloudfunctions.net
```

Example endpoints:
- `https://us-central1-finweave-fde77.cloudfunctions.net/getUserProfileApi`
- `https://us-central1-finweave-fde77.cloudfunctions.net/analyzeGSTApi`

---

## 🌐 Part 2: Deploy Frontend to Vercel

### Step 1: Update Production Environment Variables

Create `frontend/.env.production`:

```env
# API Base URL - Your deployed Firebase Functions
VITE_API_BASE_URL=https://us-central1-finweave-fde77.cloudfunctions.net

# Environment
VITE_ENV=production
```

### Step 2: Test Production Build Locally

```powershell
cd F:\FinWeave\frontend

# Build for production
npm run build

# Preview production build
npm run preview
```

Visit `http://localhost:4173` and test:
- Login/signup
- Dashboard loads
- GST filing works
- AI insights generate

### Step 3: Push to GitHub (if not already)

Vercel deploys from Git repositories:

```powershell
cd F:\FinWeave

# Initialize git (if not done)
git init
git add .
git commit -m "Prepare for deployment"

# Create GitHub repo and push
git remote add origin https://github.com/SanVic009/FinWeave.git
git branch -M main
git push -u origin main
```

### Step 4: Deploy to Vercel

**Option A: Via Vercel Dashboard (Recommended)**

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository: `SanVic009/FinWeave`
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variables:
   - `VITE_API_BASE_URL`: `https://us-central1-finweave-fde77.cloudfunctions.net`
   - `VITE_ENV`: `production`
6. Click "Deploy"

**Option B: Via Vercel CLI**

```powershell
cd F:\FinWeave\frontend

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? finweave
# - Directory? ./
# - Override settings? No
```

Set production environment variables:

```powershell
# Add environment variables
vercel env add VITE_API_BASE_URL production
# Enter: https://us-central1-finweave-fde77.cloudfunctions.net

vercel env add VITE_ENV production
# Enter: production

# Deploy to production
vercel --prod
```

### Step 5: Verify Deployment

Your app will be live at: `https://finweave.vercel.app` (or your custom domain)

Test:
- [ ] Login with existing user
- [ ] Create new user
- [ ] Dashboard loads with data
- [ ] GST Filing page works
- [ ] Click "Analyze GST" - should call Firebase Functions
- [ ] Check browser console for errors

---

## 🔍 Part 3: Configure Firebase for Production

### Step 1: Enable Required Firebase Services

1. Go to [Firebase Console](https://console.firebase.google.com/project/finweave-fde77)

2. **Enable Authentication:**
   - Go to Authentication → Sign-in method
   - Ensure Email/Password is enabled
   - Add your Vercel domain to authorized domains:
     - `finweave.vercel.app`
     - Any custom domains

3. **Configure Firestore:**
   - Go to Firestore Database
   - Ensure database is created
   - Update security rules (already in `firestore.rules`)

4. **Enable Billing:**
   - Cloud Functions require Blaze (pay-as-you-go) plan
   - Free tier: 2M invocations/month, 400K GB-seconds
   - Cost estimate for small app: $0-5/month

### Step 2: Update CORS for Functions

Your functions already have CORS configured in `middleware.ts`:

```typescript
export const corsMiddleware = cors({ origin: true });
```

This allows all origins. For production, you can restrict to your domain:

```typescript
export const corsMiddleware = cors({ 
  origin: ['https://finweave.vercel.app', 'https://your-custom-domain.com']
});
```

---

## 📊 Part 4: Monitoring & Troubleshooting

### Firebase Functions Logs

```powershell
# View real-time logs
firebase functions:log --only analyzeGSTApi

# View all function logs
firebase functions:log
```

Or view in [Firebase Console](https://console.firebase.google.com/project/finweave-fde77/functions/logs):
- Go to Functions → Logs
- Filter by function name
- Check for errors

### Vercel Logs

View deployment and runtime logs:
- Go to [Vercel Dashboard](https://vercel.com/dashboard)
- Select your project
- Click "Deployments"
- Click on a deployment → View logs

### Common Issues

**Issue 1: "CORS Error"**
```
Access to fetch at 'https://...' from origin 'https://finweave.vercel.app' 
has been blocked by CORS policy
```

**Solution:**
- Ensure `corsMiddleware` is applied to all functions
- Check Firebase Functions logs for actual error
- Verify API_BASE_URL is correct

**Issue 2: "Function execution took too long"**
```
Function execution took 60001 ms, finished with status: 'timeout'
```

**Solution:**
- Increase timeout in `backend/src/index.ts`:
```typescript
export const analyzeGSTApi = functions
  .runWith({ timeoutSeconds: 300, memory: '1GB' })  // 5 minutes
  .https.onRequest(async (req, res) => { ... });
```

**Issue 3: "Unauthorized - Firebase Auth token invalid"**

**Solution:**
- Check if user is logged in
- Verify `Authorization: Bearer <token>` header is sent
- Check Firebase Auth emulator is NOT running in production

---

## 🔐 Part 5: Security Checklist

Before going live:

- [ ] **Firestore Rules**: Ensure production rules are strict
  ```
  firebase deploy --only firestore:rules
  ```

- [ ] **Storage Rules**: If using Cloud Storage
  ```
  firebase deploy --only storage
  ```

- [ ] **Environment Variables**: Never commit `.env` files
  - Add `.env` to `.gitignore` (should already be there)
  - Use Firebase Secrets for backend
  - Use Vercel Environment Variables for frontend

- [ ] **API Keys**: Restrict Gemini API key
  - Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
  - Find your API key
  - Add restrictions:
    - **Application restrictions**: None (or IP if known)
    - **API restrictions**: Generative Language API

- [ ] **Firebase Security**: Enable App Check (optional)
  - Protects against abuse
  - Follow: https://firebase.google.com/docs/app-check

---

## 🚦 Deployment Commands Summary

### Initial Deploy

```powershell
# 1. Set Firebase secret
firebase functions:secrets:set GEMINI_API_KEY

# 2. Deploy backend
cd F:\FinWeave
firebase deploy --only functions

# 3. Build frontend
cd frontend
npm run build

# 4. Deploy to Vercel (first time)
vercel

# 5. Deploy to production
vercel --prod
```

### Subsequent Deploys

```powershell
# Backend changes
cd F:\FinWeave
firebase deploy --only functions

# Frontend changes (auto-deploys on git push if connected to GitHub)
cd frontend
git add .
git commit -m "Update frontend"
git push

# Or manual Vercel deploy
vercel --prod
```

---

## 💰 Cost Estimates

**Firebase (Blaze Plan):**
- Cloud Functions: Free tier 2M invocations/month
- Firestore: Free tier 50K reads, 20K writes/day
- Auth: Free unlimited
- **Estimated Cost**: $0-10/month for small app

**Vercel:**
- Hobby plan: Free for personal projects
- Pro plan: $20/month (for production apps)
- **Estimated Cost**: $0 (Hobby) or $20/month (Pro)

**Gemini API:**
- Free tier: 60 requests/minute
- Paid: $0.00025 per 1K characters
- **Estimated Cost**: $0-5/month

**Total Estimated Cost**: $0-35/month

---

## 🎯 Production Checklist

Before announcing to users:

- [ ] Backend deployed to Firebase Functions
- [ ] Frontend deployed to Vercel
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active (auto on Vercel)
- [ ] Firebase Auth authorized domains updated
- [ ] All environment variables set correctly
- [ ] Test user registration
- [ ] Test GST filing workflow
- [ ] Test AI insights generation
- [ ] Monitor logs for 24 hours
- [ ] Set up error alerting (Sentry, Firebase Crashlytics)

---

## 📞 Support

**Firebase Issues:**
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Support](https://firebase.google.com/support)
- [StackOverflow: firebase](https://stackoverflow.com/questions/tagged/firebase)

**Vercel Issues:**
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Support](https://vercel.com/support)
- [Discord: Vercel Community](https://vercel.com/discord)

**Gemini API Issues:**
- [Gemini API Docs](https://ai.google.dev/docs)
- [Google AI Support](https://support.google.com/ai-platform)

---

## 🔄 Rollback Plan

If deployment fails:

**Firebase Functions:**
```powershell
# View previous versions
firebase functions:list

# Rollback is not direct - redeploy previous version
git checkout <previous-commit>
firebase deploy --only functions
```

**Vercel:**
- Go to Vercel Dashboard → Deployments
- Find working deployment
- Click "..." → "Promote to Production"

---

## ✅ Post-Deployment Tasks

1. **Monitor Performance:**
   - Firebase Console → Functions → Usage
   - Vercel Dashboard → Analytics

2. **Set Up Alerts:**
   - Firebase Alerts for function failures
   - Vercel alerts for deployment failures

3. **Backup Strategy:**
   - Enable Firestore backups (paid feature)
   - Or export data regularly:
     ```powershell
     firebase firestore:export gs://your-bucket/backups
     ```

4. **Update Documentation:**
   - Add production URLs to README
   - Update API documentation
   - Create user guide

---

**🎉 Congratulations! Your FinWeave app is now live!**

Access your app at: `https://finweave.vercel.app`
