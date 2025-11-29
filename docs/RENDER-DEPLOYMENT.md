# Deploy FinWeave Backend to Render

## ✅ Backend Converted to Express.js

Your backend has been successfully converted from Firebase Cloud Functions to Express.js! 

**What Changed:**
- Created `backend/src/server.ts` - Express server with all endpoints
- Updated `middleware.ts` - Removed Firebase Functions dependencies
- Updated `package.json` - Added Express, changed start script
- Created `render.yaml` - Render deployment configuration

---

## 🚀 Deploy to Render (Free Tier)

### Step 1: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub account (recommended)
3. Verify your email

### Step 2: Prepare Repository

Make sure your code is pushed to GitHub:

```powershell
cd F:\FinWeave
git add .
git commit -m "Convert backend to Express.js for Render deployment"
git push origin main
```

### Step 3: Create Web Service on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository: `SanVic009/FinWeave`
4. Configure the service:

**Basic Settings:**
- **Name**: `finweave-backend`
- **Region**: Oregon (US West) - free tier available
- **Branch**: `main`
- **Root Directory**: `backend`
- **Runtime**: Node
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`

**Plan:**
- Select **"Free"** plan

### Step 4: Add Environment Variables

In the Render dashboard, scroll to "Environment Variables" and add:

#### Required:
```
GEMINI_API_KEY=your_gemini_api_key_here
```
Get from: [Google AI Studio](https://aistudio.google.com/app/apikey)

#### Firebase Service Account (For Firestore):
You need to add Firebase credentials as an environment variable:

1. Go to [Firebase Console](https://console.firebase.google.com/project/finweave-fde77/settings/serviceaccounts/adminsdk)
2. Click "Generate new private key"
3. Download the JSON file
4. Copy the entire JSON content
5. In Render, add environment variable:
```
GOOGLE_APPLICATION_CREDENTIALS_JSON=<paste entire JSON here>
```

#### Optional:
```
NODE_ENV=production
PORT=10000
```

### Step 5: Deploy!

1. Click **"Create Web Service"**
2. Render will automatically:
   - Clone your repo
   - Run `npm install && npm run build`
   - Start server with `npm start`
3. Wait 3-5 minutes for first deployment

---

## 📍 Your Backend URL

After deployment, your backend will be available at:
```
https://finweave-backend.onrender.com
```

**Test it:**
```powershell
curl https://finweave-backend.onrender.com/health
```

Should return:
```json
{
  "success": true,
  "status": "healthy",
  "uptime": 123.456
}
```

---

## 🔧 Update Frontend to Use Render Backend

### Option 1: Update Environment Variable (Recommended)

Edit `frontend/.env.production`:
```env
VITE_API_BASE_URL=https://finweave-backend.onrender.com
VITE_ENV=production
```

### Option 2: Update Vercel Environment Variables

If already deployed to Vercel:
1. Go to Vercel Dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Update `VITE_API_BASE_URL` to: `https://finweave-backend.onrender.com`
5. Redeploy frontend

---

## ⚠️ Important: Render Free Tier Limitations

### Cold Starts
Free tier services **sleep after 15 minutes of inactivity**. First request after sleep takes 30-60 seconds.

**Solutions:**
1. **Upgrade to Paid Plan** ($7/month) - No cold starts
2. **Use Cron Job** - Keep service alive:
   ```
   # Use external service like cron-job.org
   # Ping: https://finweave-backend.onrender.com/health
   # Every 10 minutes
   ```

### Monthly Limits (Free Tier):
- **750 hours/month** (enough for 1 service running 24/7)
- **100 GB bandwidth**
- **No custom domains** (use .onrender.com subdomain)

---

## 🧪 Test Your Deployment

### 1. Health Check
```powershell
curl https://finweave-backend.onrender.com/health
```

### 2. Test API Endpoint (Requires Auth)
```powershell
# Login to your frontend first to get auth token
# Then test an endpoint
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  https://finweave-backend.onrender.com/getUserProfileApi
```

### 3. Test GST Agent
```powershell
curl -X POST https://finweave-backend.onrender.com/autoDraftGSTApi \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"month":"2025-11"}'
```

---

## 📊 Monitor Your Service

### View Logs
1. Go to Render Dashboard
2. Select your service
3. Click "Logs" tab
4. See real-time logs

### Check Metrics
- **Dashboard**: View CPU, memory, bandwidth usage
- **Events**: Deployment history
- **Settings**: Update environment variables

---

## 🔄 Redeploy After Code Changes

Render auto-deploys on git push:

```powershell
cd F:\FinWeave
git add .
git commit -m "Update backend code"
git push origin main
```

Render will automatically:
1. Detect the push
2. Rebuild your service
3. Deploy new version
4. Zero-downtime deployment

### Manual Deploy
If auto-deploy doesn't trigger:
1. Go to Render Dashboard
2. Click "Manual Deploy" → "Deploy latest commit"

---

## 🐛 Troubleshooting

### Issue 1: "Service Failed to Start"

**Check Logs:**
1. Go to Render Dashboard → Logs
2. Look for error messages

**Common Causes:**
- Missing environment variables
- Build command failed
- Port binding issues (Render uses PORT env var)

**Solution:**
- Ensure `PORT` is read from `process.env.PORT` (already configured)
- Verify all environment variables are set

### Issue 2: "502 Bad Gateway"

**Cause:** Service is starting up (cold start) or crashed

**Solution:**
- Wait 60 seconds and retry
- Check logs for crash reason
- Verify Firebase credentials are correct

### Issue 3: "Firebase Admin SDK Error"

**Error:**
```
Error: Could not load the default credentials
```

**Solution:**
1. Ensure `GOOGLE_APPLICATION_CREDENTIALS_JSON` is set in Render
2. Format should be complete JSON with escaped quotes:
```json
{"type":"service_account","project_id":"finweave-fde77",...}
```

### Issue 4: "CORS Error from Frontend"

**Cause:** Frontend origin not allowed

**Solution:**
Already configured with `cors({ origin: true })` - allows all origins.

For production, restrict origins in `backend/src/server.ts`:
```typescript
app.use(cors({ 
  origin: ['https://finweave.vercel.app', 'https://your-domain.com']
}));
```

---

## 💰 Cost Comparison

| Platform | Free Tier | Paid Tier | Cold Starts |
|----------|-----------|-----------|-------------|
| **Render** | ✅ 750hrs/mo | $7/month | Yes (free only) |
| **Firebase Functions** | ❌ Requires Blaze | ~$5-10/mo | No |
| **Heroku** | ❌ No free tier | $5/month | No |
| **Railway** | ✅ $5 credit | $5/month | No |

**Recommendation:** Start with Render free tier, upgrade to $7/month if cold starts are problematic.

---

## 🔐 Security Checklist

Before going live:

- [ ] **Environment Variables**: Never commit `.env` files
- [ ] **Firebase Credentials**: Use `GOOGLE_APPLICATION_CREDENTIALS_JSON` env var
- [ ] **CORS**: Restrict origins in production
- [ ] **Gemini API Key**: Add API restrictions in Google Cloud Console
- [ ] **HTTPS Only**: Render provides free SSL (automatic)
- [ ] **Rate Limiting**: Consider adding rate limiting middleware

---

## 📝 Post-Deployment Tasks

### 1. Update Frontend Environment
```powershell
cd F:\FinWeave\frontend

# Update .env.production
echo "VITE_API_BASE_URL=https://finweave-backend.onrender.com" > .env.production
echo "VITE_ENV=production" >> .env.production

# Rebuild and redeploy to Vercel
npm run build
vercel --prod
```

### 2. Test Full Workflow
- [ ] User registration
- [ ] User login
- [ ] Dashboard loads
- [ ] GST filing works
- [ ] AI insights generate
- [ ] All CRUD operations work

### 3. Monitor for 24 Hours
- Check Render logs for errors
- Monitor cold start times
- Verify Firebase Firestore queries work
- Check Gemini API usage

---

## 🎉 Deployment Complete!

Your FinWeave backend is now live on Render!

- **Backend**: https://finweave-backend.onrender.com
- **Frontend**: Deploy to Vercel (see main DEPLOYMENT-GUIDE.md)

**Next Steps:**
1. Test all API endpoints
2. Update frontend to use Render backend URL
3. Deploy frontend to Vercel
4. Monitor logs for any issues

---

## 🆘 Need Help?

**Render Support:**
- [Render Docs](https://render.com/docs)
- [Render Community](https://community.render.com/)
- [Status Page](https://status.render.com/)

**FinWeave Issues:**
- Check backend logs in Render Dashboard
- Verify environment variables are set correctly
- Test endpoints with curl/Postman

---

**🚀 Your backend is ready for production!**
