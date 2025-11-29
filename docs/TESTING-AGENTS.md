# 🧪 Testing Guide: AI Agents in FinWeave

Complete guide to test all AI agents (Cashflow, Receivables, and Rating agents) in FinWeave.

---

## 📋 Prerequisites

1. **Firebase Emulators Running**
   ```bash
   cd F:\FinWeave
   firebase emulators:start
   ```
   ✅ Emulators should be running on:
   - Functions: `http://localhost:5001`
   - Firestore: `http://localhost:8081`
   - Auth: `http://localhost:9099`

2. **Frontend Dev Server Running** (in separate terminal)
   ```bash
   cd F:\FinWeave\frontend
   npm run dev
   ```
   ✅ Frontend should be at: `http://localhost:5173`

3. **Gemini API Key Configured**
   - Check `F:\FinWeave\backend\.env` has `GEMINI_API_KEY`
   - If missing, get one from: https://aistudio.google.com/app/apikey

---

## 🎯 Method 1: Test via Frontend (Easiest)

### Step 1: Login
1. Open `http://localhost:5173`
2. Login with test credentials:
   - Email: `test@finweave.com`
   - Password: `test123456`
   
   (Or create your own account)

### Step 2: Seed Test Data
Before testing agents, you need transaction data. Run:

```bash
cd F:\FinWeave\backend
npm run seed-agents
```

This creates:
- ✅ Test user (if doesn't exist)
- ✅ 10 client records
- ✅ 100 realistic transactions (income/expense)
- ✅ Receivables (pending/overdue payments)

### Step 3: Test Cashflow Agent

1. **Navigate**: Click "Agents" in sidebar → Select "Cashflow Agent" tab
2. **Observe**:
   - Current balance
   - 30/60/90 day forecasts
   - Burn rate & runway
   - Health score (0-100)
   - Risk level
   - Alerts (color-coded by severity)
   - AI-generated insights

3. **Actions**:
   - Click **"Refresh Analysis"** to re-run agent
   - Check alerts for:
     - 🔴 Critical: Balance < ₹50K
     - 🟠 High: Balance < ₹1L
     - 🟡 Medium: Warnings
     - 🟢 Low: Information

4. **What to Test**:
   - ✅ Agent runs automatically on page load
   - ✅ Forecast shows projected balances
   - ✅ Anomalies detected (if any unusual transactions)
   - ✅ Insights are actionable and relevant
   - ✅ Refresh button updates data

### Step 4: Test Receivables Agent

1. **Navigate**: Click "Agents" in sidebar → Select "Receivables Agent" tab
2. **Observe**:
   - Total outstanding receivables
   - Total overdue amount
   - Overdue percentage
   - Aging buckets (0-30, 31-60, 61-90, 90+ days)
   - DSO (Days Sales Outstanding)
   - High-risk clients
   - Collection recommendations

3. **Actions**:
   - Click **"Refresh Analysis"** to re-run agent
   - View aging breakdown chart
   - Check high-risk clients list

4. **What to Test**:
   - ✅ Aging analysis categorizes correctly
   - ✅ Overdue amounts calculated properly
   - ✅ Client risk scoring working
   - ✅ Collection recommendations provided
   - ✅ DSO calculated accurately

### Step 5: Test Rating Agent

1. **Navigate**: Dashboard → Scroll to "Business Health Rating" card
2. **Action**: Click **"Calculate Rating"** (if not already calculated)
3. **Observe**:
   - Overall score (1-5)
   - Score label (Excellent/Good/Fair/Poor)
   - 5 metric breakdowns:
     - Customer Reviews (30%)
     - Financial Health (25%)
     - Compliance Score (20%)
     - Transaction Consistency (15%)
     - Business Stability (10%)
   - Rating history graph

4. **Test AI Insights**:
   - Click **"Show Insights"**
   - View 4 AI-generated sections:
     - 📊 **Business Health Report** (2048 tokens)
     - 👥 **Customer Review Analysis** (1536 tokens)
     - 💬 **Customer Feedback Themes** (1536 tokens)
     - 💡 **Improvement Suggestions** (2048 tokens)
   
5. **Test Expandable Content**:
   - Long AI responses should have "▼ Show More" button
   - Click to expand full content
   - Click "▲ Show Less" to collapse

6. **Test Regeneration**:
   - Click **"Regenerate AI Insights"**
   - Wait ~10-15 seconds
   - New insights should appear

7. **What to Test**:
   - ✅ Metrics calculate correctly
   - ✅ Weighted scoring works (30% + 25% + 20% + 15% + 10% = 100%)
   - ✅ AI insights are comprehensive
   - ✅ Markdown formatting renders properly (bullets, bold text)
   - ✅ Show More/Less works
   - ✅ Regenerate updates insights

---

## 🔧 Method 2: Test via API Directly (cURL)

### Get Your Auth Token First
1. Open browser console on `http://localhost:5173` (after login)
2. Run:
   ```javascript
   firebase.auth().currentUser.getIdToken().then(token => console.log(token))
   ```
3. Copy the token

### Test Cashflow Agent API

```bash
# Windows PowerShell
$token = "YOUR_AUTH_TOKEN_HERE"
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}
$body = @{
    forecastDays = 90
    forceRefresh = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5001/finweave-fde77/us-central1/analyzeCashflowApi" -Method POST -Headers $headers -Body $body | ConvertTo-Json -Depth 10
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "currentBalance": 250000,
    "projectedBalance30Days": 280000,
    "projectedBalance60Days": 310000,
    "projectedBalance90Days": 340000,
    "burnRate": -15000,
    "runwayDays": 165,
    "healthScore": 78,
    "riskLevel": "low",
    "alerts": [...],
    "insights": [...],
    "forecast": [...],
    "trends": {...}
  }
}
```

### Test Receivables Agent API

```bash
# Windows PowerShell
Invoke-RestMethod -Uri "http://localhost:5001/finweave-fde77/us-central1/analyzeReceivablesApi" -Method POST -Headers $headers -Body '{"forceRefresh": true}' | ConvertTo-Json -Depth 10
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "totalOutstanding": 500000,
    "totalOverdue": 150000,
    "overduePercentage": 30,
    "agingBuckets": [
      { "range": "0-30", "amount": 200000, "count": 5 },
      { "range": "31-60", "amount": 150000, "count": 3 },
      { "range": "61-90", "amount": 100000, "count": 2 },
      { "range": "90+", "amount": 50000, "count": 1 }
    ],
    "dso": 45,
    "highRiskClients": [...],
    "alerts": [...],
    "insights": [...]
  }
}
```

### Test Rating Agent API

```bash
# Calculate Rating
Invoke-RestMethod -Uri "http://localhost:5001/finweave-fde77/us-central1/calculateBusinessRatingApi" -Method POST -Headers $headers | ConvertTo-Json -Depth 10

# Get Existing Rating
Invoke-RestMethod -Uri "http://localhost:5001/finweave-fde77/us-central1/getBusinessRatingApi" -Method GET -Headers $headers | ConvertTo-Json -Depth 10

# Regenerate AI Insights
Invoke-RestMethod -Uri "http://localhost:5001/finweave-fde77/us-central1/regenerateAIInsightsApi" -Method POST -Headers $headers | ConvertTo-Json -Depth 10
```

---

## 🧪 Method 3: Automated Testing Script

Create a test script `F:\FinWeave\test-agents.ps1`:

```powershell
# Test All AI Agents Script
Write-Host "🧪 Testing FinWeave AI Agents..." -ForegroundColor Cyan

# Configuration
$baseUrl = "http://localhost:5001/finweave-fde77/us-central1"
$token = Read-Host "Enter your auth token"

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Test 1: Cashflow Agent
Write-Host "`n📊 Testing Cashflow Agent..." -ForegroundColor Yellow
try {
    $cashflow = Invoke-RestMethod -Uri "$baseUrl/analyzeCashflowApi" -Method POST -Headers $headers -Body '{"forceRefresh": true}'
    if ($cashflow.success) {
        Write-Host "✅ Cashflow Agent: PASS" -ForegroundColor Green
        Write-Host "   Balance: ₹$($cashflow.data.currentBalance)"
        Write-Host "   Health Score: $($cashflow.data.healthScore)/100"
        Write-Host "   Risk: $($cashflow.data.riskLevel)"
    } else {
        Write-Host "❌ Cashflow Agent: FAIL" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Cashflow Agent: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Receivables Agent
Write-Host "`n💰 Testing Receivables Agent..." -ForegroundColor Yellow
try {
    $receivables = Invoke-RestMethod -Uri "$baseUrl/analyzeReceivablesApi" -Method POST -Headers $headers -Body '{"forceRefresh": true}'
    if ($receivables.success) {
        Write-Host "✅ Receivables Agent: PASS" -ForegroundColor Green
        Write-Host "   Outstanding: ₹$($receivables.data.totalOutstanding)"
        Write-Host "   Overdue: ₹$($receivables.data.totalOverdue)"
        Write-Host "   DSO: $($receivables.data.dso) days"
    } else {
        Write-Host "❌ Receivables Agent: FAIL" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Receivables Agent: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Rating Agent
Write-Host "`n⭐ Testing Rating Agent..." -ForegroundColor Yellow
try {
    $rating = Invoke-RestMethod -Uri "$baseUrl/calculateBusinessRatingApi" -Method POST -Headers $headers
    if ($rating.success) {
        Write-Host "✅ Rating Agent: PASS" -ForegroundColor Green
        Write-Host "   Overall Score: $($rating.data.overallScore)/5"
        Write-Host "   AI Insights: $($rating.data.aiInsights -ne $null)"
    } else {
        Write-Host "❌ Rating Agent: FAIL" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Rating Agent: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n✨ Testing Complete!" -ForegroundColor Cyan
```

**Run the script**:
```bash
powershell -ExecutionPolicy Bypass -File F:\FinWeave\test-agents.ps1
```

---

## 🎨 Method 4: Test Individual Components

### Test Cashflow Agent Component Only

```tsx
// Create test file: frontend/src/test-cashflow.tsx
import CashflowAgent from './components/agents/CashflowAgent';

function TestCashflowPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Cashflow Agent</h1>
      <CashflowAgent />
    </div>
  );
}

export default TestCashflowPage;
```

### Test Receivables Agent Component Only

```tsx
// Create test file: frontend/src/test-receivables.tsx
import ReceivablesAgent from './components/agents/ReceivablesAgent';

function TestReceivablesPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Receivables Agent</h1>
      <ReceivablesAgent />
    </div>
  );
}

export default TestReceivablesPage;
```

---

## 🐛 Troubleshooting

### Issue: "Failed to fetch" or Connection Refused

**Solution**: Make sure Firebase emulators are running:
```bash
cd F:\FinWeave
firebase emulators:start
```

### Issue: "Unauthenticated" Error

**Solution**: 
1. Make sure you're logged in
2. Token might be expired - logout and login again
3. Check auth emulator is running on port 9099

### Issue: No Data Showing

**Solution**: Seed data first:
```bash
cd F:\FinWeave\backend
npm run seed-agents
```

### Issue: AI Insights Not Generating

**Solution**:
1. Check `backend/.env` has valid `GEMINI_API_KEY`
2. Check backend console logs for API errors
3. Verify Gemini API quota not exceeded

### Issue: Agents Show "No Data"

**Solution**:
1. Make sure transactions exist in Firestore
2. Check user is authenticated
3. Verify transaction data belongs to logged-in user

---

## 📊 Success Criteria

### ✅ Cashflow Agent Working If:
- Current balance displays correctly
- Forecasts show 30/60/90 day projections
- Alerts generated based on thresholds
- Health score between 0-100
- Risk level determined (low/medium/high/critical)
- Insights are actionable

### ✅ Receivables Agent Working If:
- Total outstanding calculated correctly
- Aging buckets categorize properly
- DSO calculated accurately
- High-risk clients identified
- Collection recommendations provided
- Overdue percentage accurate

### ✅ Rating Agent Working If:
- Overall score calculated (1-5)
- 5 metrics weighted correctly
- AI insights generated (4 sections)
- Markdown renders properly
- Expandable content works
- Regeneration updates insights

---

## 🚀 Quick Test Checklist

Use this checklist for complete testing:

- [ ] Firebase emulators started
- [ ] Frontend dev server running
- [ ] Logged in with test user
- [ ] Test data seeded (`npm run seed-agents`)
- [ ] Cashflow agent loads and displays data
- [ ] Cashflow refresh button works
- [ ] Receivables agent loads and displays data
- [ ] Receivables refresh button works
- [ ] Rating calculation completes
- [ ] AI insights generate (all 4 sections)
- [ ] Markdown formatting renders properly
- [ ] Show More/Less buttons work
- [ ] Regenerate insights works
- [ ] No console errors
- [ ] Backend logs show API calls

---

## 📞 Need Help?

**Check Logs**:
- Frontend: Browser console (F12)
- Backend: Terminal running `firebase emulators:start`
- Firestore: `http://localhost:4000` (Emulator UI)

**Common Log Messages**:
- ✅ `Gemini API Success, response length: 6529` - AI working
- ❌ `Gemini API key not configured` - Check .env file
- ⚠️ `Failed to generate AI insight` - API quota or network issue

---

## 🎓 Learning Resources

- **Agents Documentation**: `docs/README-AGENTS.md`
- **Rating System**: `docs/README-RATING-SYSTEM.md`
- **AI Implementation**: `docs/README-AI-IMPLEMENTATION.md`
- **Architecture**: `docs/README-ARCHITECTURE.md`

---

**Happy Testing! 🎉**
