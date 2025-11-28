# FinWeave Architecture

## Overview

FinWeave has been refactored to follow a **strict backend/frontend separation** architecture. The frontend **never** calls external APIs directly - all API calls are routed through the secure backend.

## Project Structure

```
FinWeave/
├── frontend/                # Frontend (React + Vite)
│   ├── src/
│   │   ├── lib/
│   │   │   ├── api.ts      # API client (calls backend)
│   │   │   ├── auth.ts     # Client-side auth only
│   │   │   └── firebase.ts # Firebase client config
│   │   ├── pages/          # React pages
│   │   ├── components/     # React components
│   │   └── contexts/       # React contexts
│   ├── public/             # Static assets
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.ts      # Vite configuration
│   └── tsconfig.json       # TypeScript config
│
├── backend/                 # Backend (Firebase Cloud Functions)
│   ├── src/
│   │   ├── index.ts        # API endpoints
│   │   ├── firebase.ts     # Firebase Admin SDK setup
│   │   └── services/
│   │       ├── auth.ts     # Authentication service
│   │       ├── database.ts # Database operations
│   │       └── gemini.ts   # AI service (Gemini API - server-only)
│   ├── package.json        # Backend dependencies
│   └── tsconfig.json       # TypeScript config
│
├── scripts/                 # Utility scripts
├── firebase.json            # Firebase configuration
├── package.json             # Root package.json (workspace manager)
└── tsconfig.json            # Root TypeScript config
```

## Architecture Principles

### 1. **No Direct API Calls from Frontend**

❌ **Before (Insecure):**
```typescript
// Frontend directly calling Gemini API
const response = await fetch(`https://generativelanguage.googleapis.com/...?key=${GEMINI_API_KEY}`);
```

✅ **After (Secure):**
```typescript
// Frontend calls backend, backend calls Gemini API
import { generateFinancialAnalysis } from '../lib/api';
const insight = await generateFinancialAnalysis({ bankBalance, monthlySales, ... });
```

### 2. **Backend-Only Services**

**Gemini AI Service** (`backend/src/services/gemini.ts`):
- API key stored securely on backend as environment variable
- Never exposed to client
- All AI operations go through authenticated backend endpoints

**Database Service** (`backend/src/services/database.ts`):
- Uses Firebase Admin SDK
- Full access to Firestore
- Server-side validation and security

### 3. **Frontend API Client**

**API Client** (`frontend/src/lib/api.ts`):
- Single source of truth for all backend communication
- Handles authentication headers
- Type-safe interfaces
- Error handling

```typescript
// Example: Making an authenticated API call
async function apiRequest<T>(endpoint: string, options?: RequestOptions): Promise<T> {
  const token = await getIdToken(); // Get user's auth token
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...options
  });
  return response.json();
}
```

## Backend API Endpoints

All endpoints are deployed as Firebase Cloud Functions:

### Authentication
- `getUserProfileApi` - Get user profile
- `updateUserProfileApi` - Update user profile
- `completeOnboardingApi` - Complete onboarding
- `createUserProfileApi` - Create user profile

### Business Data
- `saveBusinessDataApi` - Save business information
- `getBusinessDataApi` - Get business information

### Bank Accounts
- `saveBankAccountApi` - Link bank account
- `getBankAccountsApi` - Get all bank accounts
- `updateBankBalanceApi` - Update account balance

### GST Data
- `saveGSTDataApi` - Save GST information
- `getGSTDataApi` - Get GST information

### Transactions
- `createTransactionApi` - Create transaction
- `getTransactionsApi` - Get transactions (with optional filter)
- `getPendingReceivablesApi` - Get pending receivables
- `updateTransactionStatusApi` - Update transaction status

### Clients
- `createClientApi` - Add new client
- `getClientsApi` - Get all clients

### Alerts
- `createAlertApi` - Create alert
- `getAlertsApi` - Get alerts (with optional unread filter)
- `markAlertAsReadApi` - Mark alert as read

### Financial Summary
- `updateFinancialSummaryApi` - Update financial summary
- `getFinancialSummaryApi` - Get financial summary

### Subsidies
- `getAvailableSubsidiesApi` - Get available subsidies
- `seedSubsidiesApi` - Seed subsidy data

### AI Services (Secure - Powered by Gemini)
- `generateFinancialAnalysisApi` - Generate AI financial insights
- `generatePaymentReminderApi` - Generate payment reminders
- `generateDailyDigestApi` - Generate daily digest
- `getAIInsightsApi` - Get AI-powered business rating insights
- `regenerateAIInsightsApi` - Regenerate AI insights with latest data

**NEW: AI-Powered Business Rating Insights**
- Automatic analysis of customer reviews
- Comprehensive business health reports
- Personalized improvement suggestions
- Review theme extraction and sentiment analysis
- See [README-AI-INSIGHTS.md](./README-AI-INSIGHTS.md) for details

## Security Features

1. **API Key Protection**: Gemini API key is stored only on backend, never exposed to client
2. **Authentication**: All API endpoints require Firebase ID token
3. **CORS**: Configured to accept requests only from authorized origins
4. **Input Validation**: Backend validates all incoming requests
5. **Firebase Rules**: Firestore security rules provide additional layer of protection

## Development Setup

### Install Dependencies
```bash
npm run install:all         # Install all dependencies (root, frontend, backend)
```

### Frontend Development
```bash
npm run dev                 # Start Vite dev server
# OR
cd frontend && npm run dev
```

### Backend Development
```bash
cd backend
npm install                 # Install backend dependencies
npm run build              # Build TypeScript
npm run serve              # Start Firebase emulator
```

### Run Both Simultaneously
```bash
npm run dev:all            # Starts both frontend and backend
```

## Environment Variables

### Frontend (`frontend/.env`)
```bash
VITE_API_BASE_URL=https://us-central1-finweave-fde77.cloudfunctions.net
```

### Backend (Firebase Functions)
Set using Firebase CLI:
```bash
firebase functions:config:set gemini.api_key="YOUR_GEMINI_API_KEY"
# OR use environment variables
export GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

## Deployment

### Deploy Frontend Only
```bash
npm run build
firebase deploy --only hosting
```

### Deploy Backend Only
```bash
npm run backend:deploy
```

### Deploy Everything
```bash
npm run deploy
```

## Migration Notes

The following files were modified to use the API client:

**Frontend:**
- `frontend/src/pages/DashboardPage.tsx` - Uses `api.ts` instead of direct calls
- `frontend/src/pages/TransactionsPage.tsx` - Uses `api.ts` instead of `database.ts`
- `frontend/src/pages/ClientsPage.tsx` - Uses `api.ts` instead of `database.ts` and `gemini.ts`
- `frontend/src/pages/AlertsPage.tsx` - Uses `api.ts` instead of `database.ts`
- `frontend/src/pages/SettingsPage.tsx` - Uses `api.ts` for profile updates
- `frontend/src/pages/OnboardingPage.tsx` - Uses `api.ts` for all data operations
- `frontend/src/contexts/AuthContext.tsx` - Uses `api.ts` for profile fetching

**Backend:**
- All business logic moved to `backend/src/services/`
- API endpoints created in `backend/src/index.ts`
- Firebase Admin SDK used for server-side operations

## Benefits of This Architecture

✅ **Security**: API keys never exposed to client
✅ **Scalability**: Backend can be scaled independently
✅ **Maintainability**: Clear separation of concerns
✅ **Type Safety**: Shared types between frontend and backend
✅ **Testing**: Backend can be tested independently
✅ **Performance**: Backend can implement caching, rate limiting, etc.
✅ **Flexibility**: Easy to switch to different backend infrastructure if needed

## Future Enhancements

- Add request rate limiting on backend
- Implement caching for frequently accessed data
- Add more comprehensive error handling
- Set up monitoring and logging
- Add API versioning
- Implement webhook handlers for bank/GST integrations
