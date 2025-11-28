# 🚀 Quick Start: See the AI Rating Agent

Your Gemini API key has been configured! Here's how to see the AI agent in action:

## ✅ Setup Complete

- ✅ Gemini API Key: Configured in `backend/.env`
- ✅ Component: Added to Dashboard (`DashboardPage.tsx`)
- ✅ Backend: AI functions ready in `backend/src/services/gemini.ts`
- ✅ Frontend: Rating component in `frontend/src/components/BusinessRatingGraph.tsx`

## 📍 Where to See It

The **AI Rating Agent** is now visible on your **Dashboard** page at:
```
http://localhost:5173/dashboard
```

## 🎬 Steps to View

### 1. Start the Backend (Terminal 1)
```bash
cd /home/sanvict/Documents/Code/FinWeave
cd backend
npm install
npm run serve
```

This starts Firebase emulators on port 5001.

### 2. Start the Frontend (Terminal 2)
```bash
cd /home/sanvict/Documents/Code/FinWeave
cd frontend
npm install
npm run dev
```

This starts Vite dev server on port 5173.

### 3. Seed Sample Data
```bash
# Terminal 3 (while backend is running)
cd /home/sanvict/Documents/Code/FinWeave
npm run seed:ratings
```

This adds:
- 15 customer reviews
- Sample transactions
- GST compliance data
- Financial summary

### 4. Open the Dashboard
1. Open browser: `http://localhost:5173`
2. Login or signup
3. Navigate to Dashboard
4. Scroll down to see **"Business Health Rating"** card

### 5. Calculate Your Rating
1. Click **"Calculate Rating"** button
2. Wait 30-60 seconds (AI is analyzing your data)
3. View your overall score (1-5 stars)
4. See metric breakdown

### 6. View AI Insights
1. Click **"Show Insights"** button
2. See 4 AI-generated sections:
   - 📈 Business Health Report
   - 👥 Customer Review Analysis
   - 📊 Customer Feedback Themes
   - ⭐ Improvement Suggestions

## 🎨 What You'll See

### Overall Score Display
```
┌─────────────────────────────┐
│  [4.2] ⭐⭐⭐⭐            │
│   Good                      │
│  +0.3 from last time        │
└─────────────────────────────┘
```

### Metric Breakdown
```
Customer Reviews     [████████░░] 4.5/5 (30%)
Financial Health     [███████░░░] 4.0/5 (25%)
Compliance Score     [█████░░░░░] 2.8/5 (20%)
Transaction Consist  [███████░░░] 3.9/5 (15%)
Business Stability   [████████░░] 4.2/5 (10%)
```

### AI Insights (Expandable)
Click "Show Insights" to see:
- 📈 **Business Health Report**: Executive summary, strengths, concerns, 90-day action plan
- 👥 **Customer Review Analysis**: What customers love, areas to improve
- 📊 **Feedback Themes**: Common positive/negative themes
- ⭐ **Improvement Suggestions**: Quick wins, medium-term strategies

## 🔧 Troubleshooting

### "Calculate Rating" button not working?
```bash
# Check backend is running
curl http://localhost:5001

# Check Gemini API key
cd backend
cat .env

# Should show:
# GEMINI_API_KEY=AIzaSyBsAm-IA7Hj0clC7PYZRg1SJL_tvQTCqU4
```

### No data showing?
```bash
# Run seed script
npm run seed:ratings

# Verify data in Firebase Console
# https://console.firebase.google.com/project/finweave-fde77/firestore
```

### AI insights not generating?
```bash
# Check backend logs
cd backend
npm run serve

# Look for:
# "Generating AI insights..."
# "✅ Health Report generated"

# Test Gemini API key
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyBsAm-IA7Hj0clC7PYZRg1SJL_tvQTCqU4" \
  -H "Content-Type: application/json" \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

### Component not showing on dashboard?
Check these files were updated:
- ✅ `frontend/src/pages/DashboardPage.tsx` - Import and component added
- ✅ `frontend/src/components/BusinessRatingGraph.tsx` - Component exists
- ✅ `frontend/src/lib/api.ts` - Rating API methods added

## 📱 Mobile View

The rating component is fully responsive and looks great on mobile devices too!

## 🎯 Next Steps

Once you see the rating:

1. **Add Real Reviews**: Use the `addCustomerReview()` API to add actual customer feedback
2. **Update Financial Data**: Keep your transactions and GST data current
3. **Track Progress**: Rating recalculates automatically, view history chart
4. **Act on Insights**: Follow the AI-generated 90-day action plan
5. **Share Rating**: Consider showing your rating to potential customers

## 💡 Tips

- **Regenerate weekly**: Click "Regenerate AI Insights" to get updated recommendations
- **Focus on weak metrics**: AI prioritizes low-scoring areas
- **Review history**: Chart shows your improvement over time
- **Share insights**: Use the business health report in team meetings

## 🆘 Need Help?

If you still can't see the agent:

1. Check all services are running:
   ```bash
   # Backend should be on http://localhost:5001
   # Frontend should be on http://localhost:5173
   ```

2. Check browser console for errors (F12)

3. Verify you're logged in and on the dashboard page

4. Make sure data is seeded (`npm run seed:ratings`)

5. Check the README files:
   - `README-AI-IMPLEMENTATION.md` - Complete implementation guide
   - `README-AI-INSIGHTS.md` - AI features documentation
   - `README-RATING-SYSTEM.md` - Rating system mechanics

---

**The AI agent is now live on your dashboard! 🎉**
