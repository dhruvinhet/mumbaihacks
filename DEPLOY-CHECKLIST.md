# FinWeave - Quick Deploy Checklist

## ✅ Pre-Deployment Complete
Your project is now ready for deployment! Here's what was configured:

### Backend (Firebase Functions)
- ✅ Environment detection (dev vs production)
- ✅ Emulator configuration fixed
- ✅ All endpoints exported in `backend/src/index.ts`
- ✅ `.env.example` created for reference

### Frontend (Vercel)
- ✅ `vercel.json` configuration created
- ✅ `.env.production` created with production URLs
- ✅ `.env.example` updated
- ✅ `.gitignore` configured
- ✅ API calls use `VITE_API_BASE_URL` from env

### Configuration Files
- ✅ `firebase.json` - Functions configuration
- ✅ `vercel.json` - Frontend deployment config
- ✅ `.env.production` - Production environment variables

---

## 🚀 Deploy Now (Quick Steps)

### 1. Set Gemini API Key (One-time)
```powershell
firebase functions:secrets:set GEMINI_API_KEY
# Paste your key from: https://aistudio.google.com/app/apikey
```

### 2. Deploy Backend to Firebase
```powershell
cd F:\FinWeave
firebase deploy --only functions
```

Wait for: `✔ Deploy complete!`

### 3. Deploy Frontend to Vercel

**Option A: Connect to GitHub (Recommended)**
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import repository
4. Set Root Directory: `frontend`
5. Add environment variable:
   - `VITE_API_BASE_URL` = `https://us-central1-finweave-fde77.cloudfunctions.net`
6. Deploy!

**Option B: CLI Deploy**
```powershell
cd F:\FinWeave\frontend
vercel --prod
```

---

## 📋 What You Need

### Required Right Now:
1. **Gemini API Key** - Get from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. **Firebase CLI** - `npm install -g firebase-tools`
3. **Firebase Login** - `firebase login`

### Optional (for Vercel CLI):
4. **Vercel CLI** - `npm install -g vercel`
5. **Vercel Login** - `vercel login`

---

## 🎯 After Deployment

Your app will be live at:
- **Frontend**: `https://finweave.vercel.app` (or your custom domain)
- **Backend**: `https://us-central1-finweave-fde77.cloudfunctions.net`

Test these features:
- [ ] User registration & login
- [ ] Dashboard loads
- [ ] GST Filing page works
- [ ] Click "Analyze GST" (tests AI agent)
- [ ] AI Insights generate

---

## 📖 Full Documentation

For detailed instructions, troubleshooting, and advanced configuration:
- See: `docs/DEPLOYMENT-GUIDE.md`

---

## ⚠️ Important Notes

1. **Render NOT Recommended**: Your backend uses Firebase Cloud Functions, not Express. Deploying to Render would require complete rewrite.

2. **Firebase Blaze Plan Required**: Cloud Functions need pay-as-you-go plan, but free tier covers most usage (2M invocations/month).

3. **Environment Variables**: 
   - Backend: Use Firebase Secrets (not .env)
   - Frontend: Set in Vercel Dashboard

4. **Firebase Auth**: Add your Vercel domain to authorized domains in Firebase Console.

---

## 💰 Estimated Costs

- Firebase: $0-10/month (free tier likely sufficient)
- Vercel: $0 (Hobby plan) or $20/month (Pro)
- Gemini API: $0-5/month
- **Total**: $0-35/month

---

## 🆘 Need Help?

- Firebase issues: Check `docs/DEPLOYMENT-GUIDE.md`
- Function errors: `firebase functions:log`
- Vercel issues: View logs in Vercel Dashboard

---

**Ready to deploy? Start with Step 1!** 🚀
