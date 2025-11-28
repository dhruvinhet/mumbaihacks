# FinWeave AI Agents

Autonomous AI agents for proactive financial monitoring and analysis.

## Overview

FinWeave includes two powerful AI agents that continuously monitor your business finances:

1. **Cashflow Agent** - Forecasts cashflow, detects shortfalls, and analyzes burn rate
2. **Receivables Agent** - Monitors accounts receivable, tracks aging, and provides collection recommendations

## Architecture

### Backend (TypeScript)

```
backend/src/agents/
├── types.ts                    # Shared type definitions
├── utils.ts                    # Utility functions (date, stats, formatting)
├── cashflow-agent/
│   └── index.ts               # Cashflow analysis engine
└── receivables-agent/
    └── index.ts               # Receivables analysis engine
```

### Frontend (React + TypeScript)

```
frontend/src/
├── pages/
│   └── AgentsPage.tsx         # Main agents dashboard
└── components/agents/
    ├── CashflowAgent.tsx      # Cashflow visualization
    └── ReceivablesAgent.tsx   # Receivables visualization
```

## Cashflow Agent

### Features

- **Forecasting**: 30/60/90-day cashflow projections using historical data
- **Anomaly Detection**: Identifies unusual transactions and spending patterns
- **Burn Rate Analysis**: Calculates monthly burn rate and runway
- **Health Scoring**: 0-100 financial health score with risk assessment
- **Proactive Alerts**: Critical, high, medium, and low severity alerts
- **AI Insights**: Actionable recommendations based on analysis

### Key Metrics

- Current Balance
- Projected Balances (30/60/90 days)
- Average Monthly Inflow/Outflow
- Burn Rate
- Runway Days
- Health Score (0-100)
- Risk Level (low/medium/high/critical)

### Alert Types

1. **Shortfall Alerts**: Low balance warnings
2. **Surplus Alerts**: Excess cash recommendations
3. **Anomaly Alerts**: Unusual transaction detection
4. **Trend Warnings**: Negative cashflow trends

### Usage

```typescript
// Backend API
POST /analyzeCashflowApi
{
  "forceRefresh": false,
  "forecastDays": 90
}

// Response
{
  "success": true,
  "data": {
    "currentBalance": 250000,
    "projectedBalance30Days": 280000,
    "healthScore": 85,
    "riskLevel": "low",
    "alerts": [...],
    "insights": [...]
  }
}
```

## Receivables Agent

### Features

- **Aging Analysis**: Categorizes receivables by 0-30, 31-60, 61-90, 90+ days
- **Overdue Tracking**: Monitors overdue payments with priority levels
- **Client Risk Scoring**: Analyzes payment patterns and reliability
- **Collection Recommendations**: AI-powered collection strategies
- **DSO Calculation**: Days Sales Outstanding tracking
- **Cashflow Impact**: Shows how delayed receivables affect liquidity

### Key Metrics

- Total Outstanding
- Total Overdue
- Overdue Percentage
- Aging Buckets (4 categories)
- DSO (Days Sales Outstanding)
- Collection Efficiency (%)
- Average Collection Period

### Alert Types

1. **Overdue Alerts**: Critical overdue payments
2. **Approaching Due**: Payments due within 7 days
3. **High Risk Client**: Clients with poor payment history
4. **Collection Needed**: High aging concentration warnings

### Aging Buckets

| Range | Status | Color | Description |
|-------|--------|-------|-------------|
| 0-30 | Current | Green | On time or slightly delayed |
| 31-60 | Warning | Yellow | Moderately overdue |
| 61-90 | Critical | Orange | Seriously overdue |
| 90+ | Severe | Red | Very high risk |

### Client Risk Scoring

Risk factors (0-100 scale):
- Days overdue (max 40 points)
- Outstanding amount (max 30 points)
- Average payment delay (max 20 points)
- Payment pattern volatility (max 10 points)

### Usage

```typescript
// Backend API
POST /analyzeReceivablesApi
{
  "forceRefresh": false
}

// Response
{
  "success": true,
  "data": {
    "totalOutstanding": 500000,
    "totalOverdue": 150000,
    "overduePercentage": 30,
    "dso": 45,
    "collectionEfficiency": 78.5,
    "agingBuckets": [...],
    "highRiskClients": [...],
    "alerts": [...],
    "insights": [...]
  }
}
```

## API Endpoints

### Cashflow Analysis
```
POST /analyzeCashflowApi
Authorization: Bearer <firebase-token>
Body: { forceRefresh?: boolean, forecastDays?: number }
```

### Receivables Analysis
```
POST /analyzeReceivablesApi
Authorization: Bearer <firebase-token>
Body: { forceRefresh?: boolean }
```

### Combined Alerts
```
POST /getAgentAlertsApi
Authorization: Bearer <firebase-token>
Body: {}
Returns: Combined alerts from both agents, sorted by severity
```

## Data Flow

1. **Automatic Analysis**: Agents analyze data when accessed
2. **Caching**: Results cached for 60 minutes to reduce load
3. **Force Refresh**: User can trigger immediate re-analysis
4. **Firestore Storage**: Analysis results saved to Firestore
5. **Real-time Updates**: Frontend displays latest analysis

## Forecasting Algorithm

The Cashflow Agent uses a simple moving average with trend adjustment:

1. Calculate daily average inflow/outflow from last 90 days
2. Compute net daily cashflow
3. Project balance forward day-by-day
4. Calculate confidence intervals using standard deviation
5. Detect trend direction (increasing/decreasing/stable)

## Collection Probability

Receivables Agent calculates collection probability based on aging:

| Days Overdue | Probability |
|--------------|-------------|
| 0 (current) | 95% |
| 1-30 | 85% |
| 31-60 | 60% |
| 61-90 | 35% |
| 90+ | 15% |

## Health Score Calculation

Financial health score (0-100) considers:

- **Balance Level** (30 points): Current vs required
- **Burn Rate** (25 points): Spend vs income ratio
- **Runway** (25 points): Days until funds depleted
- **Overdue %** (20 points): Collection efficiency

## Thresholds (Configurable)

### Cashflow
- Critical Balance: ₹50,000
- Warning Balance: ₹1,00,000
- High Burn Rate: 1.2x income
- Anomaly Detection: 2σ from mean

### Receivables
- Critical Amount: ₹1,00,000
- High Amount: ₹50,000
- Warning Days: 15 days before due
- Critical Overdue: 30 days
- Severe Overdue: 60 days
- Risk Threshold: 70/100

## Frontend Components

### CashflowAgent.tsx

Features:
- Health score gauge with color coding
- Key metrics dashboard (4 cards)
- 30/60/90-day projections
- Alert cards with recommended actions
- AI insights panel

### ReceivablesAgent.tsx

Features:
- Aging bucket visualization (4 buckets)
- Interactive bucket details
- High-risk client cards
- Alert management
- Collection efficiency metrics
- Cashflow impact indicator

### AgentsPage.tsx

Tab-based interface for switching between agents.

## Integration with FinWeave

The agents leverage existing FinWeave data:

- **Transactions**: Income/expense history for cashflow
- **Clients**: Customer information for receivables
- **Firebase**: Authentication and data storage
- **Cloud Functions**: Serverless execution

## Future Enhancements

1. **Machine Learning**: More sophisticated forecasting models
2. **Email Integration**: Automated payment reminders
3. **WhatsApp Alerts**: Real-time notifications
4. **Automated Follow-ups**: Schedule collection calls
5. **Predictive Analytics**: Early warning system
6. **Scenario Planning**: What-if analysis
7. **Benchmarking**: Industry comparison
8. **Export Reports**: PDF/Excel downloads

## Usage in Frontend

```tsx
import { useAuth } from './contexts/AuthContext';

// In your component
const { currentUser } = useAuth();
const token = await currentUser.getIdToken();

// Fetch cashflow analysis
const response = await fetch(
  `${VITE_FIREBASE_FUNCTIONS_URL}/analyzeCashflowApi`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ forceRefresh: false }),
  }
);
```

## Performance

- **Analysis Time**: 1-3 seconds
- **Cache Duration**: 60 minutes
- **Data Range**: Last 500 transactions
- **Forecast Range**: 90 days
- **Concurrent Users**: Scales with Firebase

## Security

- Firebase Authentication required
- Row-level security via userId
- HTTPS-only communication
- Token-based authorization
- CORS protection enabled

## Testing

Run the backend:
```bash
cd backend
npm run build
firebase emulators:start --only functions
```

Test endpoints:
```bash
# Get token from Firebase Auth
TOKEN="your-firebase-token"

# Test cashflow
curl -X POST http://localhost:5001/finweave/us-central1/analyzeCashflowApi \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"forceRefresh": true}'

# Test receivables
curl -X POST http://localhost:5001/finweave/us-central1/analyzeReceivablesApi \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"forceRefresh": true}'
```

## Monitoring

Monitor agent performance:
- Check Firestore for cached analyses
- Review Firebase Functions logs
- Track API response times
- Monitor alert generation rates

## Support

For issues or questions:
1. Check Firebase Functions logs
2. Verify Firestore data exists
3. Confirm user authentication
4. Review browser console for errors

---

Built with ❤️ for FinWeave - AI-Powered Financial Intelligence
