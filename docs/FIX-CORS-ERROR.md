# 🔧 CORS Error Fix Guide

## Problem Explained

Your frontend is trying to call **production** Firebase Cloud Functions, but:
- ❌ You're not running local emulators
- ❌ Production functions have CORS enabled but you're in development
- ❌ Frontend was configured to use production URL

## ✅ Solution: Use Local Development

### What I Fixed

1. ✅ Created `frontend/.env` with local emulator URL
2. ✅ Added emulators configuration to `firebase.json`
3. ✅ CORS already configured in backend functions

### How to Run (3 Easy Steps)

#### Step 1: Start Firebase Emulators
```bash
cd /home/sanvict/Documents/Code/FinWeave
firebase emulators:start
```

This starts:
- 🔥 Functions emulator on `http://localhost:5001`
- 📊 Firestore emulator on `http://localhost:8080`
- 🔐 Auth emulator on `http://localhost:9099`
- 🎨 Emulator UI on `http://localhost:4000`

**Keep this terminal running!**

#### Step 2: Start Frontend (New Terminal)
```bash
cd /home/sanvict/Documents/Code/FinWeave/frontend
npm run dev
```

Opens on `http://localhost:5173`

#### Step 3: Access Your App
Open browser: `http://localhost:5173`

**No more CORS errors!** ✨

---

## 🔍 Why This Happened

### Before (Production Mode):
```
Frontend (localhost:5173) → Production Functions (Cloud)
                            ❌ CORS Error
```

### After (Development Mode):
```
Frontend (localhost:5173) → Local Emulators (localhost:5001)
                           ✅ Works!
```

---

## 📁 Configuration Changes

### 1. `frontend/.env` (Created)
```env
VITE_API_BASE_URL=http://localhost:5001/finweave-fde77/us-central1
```

This tells your frontend to use **local emulators** instead of production.

### 2. `firebase.json` (Updated)
Added emulators configuration:
```json
"emulators": {
  "functions": { "port": 5001 },
  "firestore": { "port": 8080 },
  "auth": { "port": 9099 },
  "ui": { "enabled": true, "port": 4000 }
}
```

### 3. Backend CORS (Already Good)
Your `backend/src/index.ts` already has:
```typescript
const corsMiddleware = cors({ origin: true });
```

---

## 🚀 Complete Workflow

### Development (Local)
```bash
# Terminal 1: Emulators
cd /home/sanvict/Documents/Code/FinWeave
firebase emulators:start

# Terminal 2: Frontend
cd frontend
npm run dev

# Access: http://localhost:5173
# API calls go to: http://localhost:5001
```

### Production (Deploy)
```bash
# Deploy backend
firebase deploy --only functions

# Build frontend
cd frontend
npm run build

# Deploy hosting
firebase deploy --only hosting

# Access: https://finweave-fde77.web.app
# API calls go to: https://us-central1-finweave-fde77.cloudfunctions.net
```

---

## 🎯 Quick Test

After starting emulators and frontend:

1. Open browser console (F12)
2. Go to Network tab
3. Refresh page
4. Look for API calls - should go to `localhost:5001` ✅
5. No CORS errors! 🎉

---

## 🔄 Switching Between Environments

### Use Local (Development):
```bash
# frontend/.env
VITE_API_BASE_URL=http://localhost:5001/finweave-fde77/us-central1
```

### Use Production:
```bash
# frontend/.env
VITE_API_BASE_URL=https://us-central1-finweave-fde77.cloudfunctions.net
```

Or comment out the line to use the default production URL.

---

## ⚠️ Common Issues

### "Connection refused" error?
**Fix:** Start emulators first:
```bash
firebase emulators:start
```

### Still seeing production URLs?
**Fix:** Restart frontend dev server:
```bash
cd frontend
# Press Ctrl+C to stop
npm run dev
```

### "Firebase emulators not found"?
**Fix:** Install Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
```

### Emulator UI not opening?
**Access manually:** `http://localhost:4000`

---

## 📊 Port Reference

| Service | Port | URL |
|---------|------|-----|
| Frontend | 5173 | http://localhost:5173 |
| Functions | 5001 | http://localhost:5001 |
| Firestore | 8080 | http://localhost:8080 |
| Auth | 9099 | http://localhost:9099 |
| Emulator UI | 4000 | http://localhost:4000 |

---

## ✅ Checklist

Before running your app:
- [ ] Created `frontend/.env` with local emulator URL
- [ ] Updated `firebase.json` with emulators config
- [ ] Installed Firebase CLI (`npm install -g firebase-tools`)
- [ ] Started emulators (`firebase emulators:start`)
- [ ] Started frontend (`cd frontend && npm run dev`)
- [ ] Opened browser to `http://localhost:5173`
- [ ] No CORS errors in console! 🎉

---

## 💡 Pro Tips

1. **Keep emulators running** while developing - no need to restart
2. **Emulator UI** (`http://localhost:4000`) lets you view/edit data
3. **Data persists** in emulators during session (cleared on restart)
4. **Use seed script** to populate data:
   ```bash
   npm run seed:ratings
   ```
5. **Hot reload** works - code changes reflect immediately

---

## 🆘 Still Having Issues?

If you still see CORS errors after following this guide:

1. **Verify emulators are running:**
   ```bash
   curl http://localhost:5001
   ```
   Should return: "Cannot GET /"

2. **Check frontend .env:**
   ```bash
   cat frontend/.env
   ```
   Should show: `VITE_API_BASE_URL=http://localhost:5001/...`

3. **Clear browser cache:**
   - Press Ctrl+Shift+Delete
   - Clear cache
   - Reload page

4. **Restart everything:**
   ```bash
   # Stop all (Ctrl+C in each terminal)
   # Start emulators
   firebase emulators:start
   # Start frontend (new terminal)
   cd frontend && npm run dev
   ```

---

**Your app is now ready for local development! 🚀**

No more CORS errors - everything runs locally!
