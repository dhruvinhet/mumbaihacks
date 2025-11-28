# 🚀 Quick Start - Fix CORS & Run FinWeave

## TL;DR - 3 Commands to Fix Everything

```bash
# Option 1: Automatic (Run both frontend + backend)
./start-dev.sh

# Option 2: Manual (More control)
# Terminal 1:
firebase emulators:start

# Terminal 2:
cd frontend && npm run dev
```

Then open: **http://localhost:5173** ✅

---

## What Was Wrong?

**CORS Error:** Your frontend was trying to call **production** Cloud Functions while running locally.

```
❌ Before: localhost:5173 → Production (CORS blocked)
✅ After:  localhost:5173 → Local emulators (Works!)
```

---

## What I Fixed

1. ✅ Created `frontend/.env` - tells frontend to use local emulators
2. ✅ Updated `firebase.json` - added emulators configuration  
3. ✅ Created `start-dev.sh` - automatic startup script
4. ✅ Updated scripts in `package.json` - easier commands

---

## How to Run (Choose One)

### Method 1: Automatic Script ⭐ Recommended
```bash
cd /home/sanvict/Documents/Code/FinWeave
./start-dev.sh
```

**Starts everything automatically!** Press Ctrl+C to stop.

### Method 2: Manual Control
```bash
# Terminal 1: Start emulators
cd /home/sanvict/Documents/Code/FinWeave
firebase emulators:start

# Terminal 2: Start frontend
cd /home/sanvict/Documents/Code/FinWeave/frontend
npm run dev
```

### Method 3: Using npm scripts
```bash
# Terminal 1: Emulators
npm run emulators

# Terminal 2: Frontend  
npm run dev
```

---

## Access Your App

| Service | URL |
|---------|-----|
| **Your App** | http://localhost:5173 |
| Emulator UI | http://localhost:4000 |
| Functions | http://localhost:5001 |

---

## Verify It Works

1. Open browser: `http://localhost:5173`
2. Open Developer Console (F12)
3. Go to Network tab
4. Refresh page
5. Look at API requests - should show `localhost:5001` ✅
6. **No CORS errors!** 🎉

---

## Optional: Seed Sample Data

```bash
# While emulators are running (in a new terminal):
cd /home/sanvict/Documents/Code/FinWeave
npm run seed:ratings
```

This adds:
- 15 customer reviews
- Sample transactions
- Financial data
- GST compliance info

---

## Troubleshooting

### "Firebase command not found"
```bash
npm install -g firebase-tools
firebase login
```

### "Port already in use"
Kill the process using that port:
```bash
lsof -ti:5001 | xargs kill  # Functions
lsof -ti:5173 | xargs kill  # Frontend
```

### Still seeing CORS errors?
1. Verify `frontend/.env` exists:
   ```bash
   cat frontend/.env
   ```
   Should show: `VITE_API_BASE_URL=http://localhost:5001/finweave-fde77/us-central1`

2. Restart frontend (Ctrl+C then `npm run dev`)

3. Clear browser cache (Ctrl+Shift+Delete)

---

## Files Changed

```
✅ frontend/.env (created)
   - Points to local emulators

✅ firebase.json (updated)
   - Added emulators config

✅ start-dev.sh (created)
   - Automatic startup script

✅ package.json (updated)
   - Added emulators script
```

---

## Next Steps

Once running:
1. ✅ Login/Signup at http://localhost:5173
2. ✅ View dashboard (no CORS errors!)
3. ✅ Seed data: `npm run seed:ratings`
4. ✅ Calculate business rating
5. ✅ View AI insights

---

## Production vs Development

### Development (Now):
```env
# frontend/.env
VITE_API_BASE_URL=http://localhost:5001/finweave-fde77/us-central1
```

### Production (When Deploying):
```bash
# Comment out or change frontend/.env to:
# VITE_API_BASE_URL=https://us-central1-finweave-fde77.cloudfunctions.net

# Then deploy:
npm run deploy
```

---

**You're all set! Run the app and enjoy CORS-free development! 🎉**
