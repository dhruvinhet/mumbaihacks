/**
 * FinWeave Backend API - Firebase Cloud Functions
 * All API calls from the frontend should go through these functions
 */

// Load environment variables from .env file
import * as dotenv from 'dotenv';
dotenv.config();

import * as functions from 'firebase-functions';
import cors from 'cors';

// Import services
import { verifyIdToken, getUserProfile, updateUserProfile, completeOnboarding, createUserProfile } from './services/auth';
import * as database from './services/database';
import * as gemini from './services/gemini';
import * as rating from './services/rating';

// CORS configuration
const corsMiddleware = cors({ origin: true });

// Helper to verify auth and extract user ID
async function authenticateRequest(req: functions.https.Request): Promise<string> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new functions.https.HttpsError('unauthenticated', 'Missing or invalid authorization header');
  }
  
  const idToken = authHeader.split('Bearer ')[1];
  return await verifyIdToken(idToken);
}

// Helper to handle errors
function handleError(error: unknown): { status: number; message: string } {
  console.error('API Error:', error);
  if (error instanceof functions.https.HttpsError) {
    return { status: 401, message: (error as functions.https.HttpsError).message };
  }
  if (error instanceof Error) {
    return { status: 500, message: error.message };
  }
  return { status: 500, message: 'Internal server error' };
}

// ============================================
// AUTH ENDPOINTS
// ============================================

export const getUserProfileApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const profile = await getUserProfile(uid);
      res.json({ success: true, data: profile });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const updateUserProfileApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      await updateUserProfile(uid, data);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const completeOnboardingApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      await completeOnboarding(uid, data);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const createUserProfileApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      await createUserProfile(uid, data);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// BUSINESS DATA ENDPOINTS
// ============================================

export const saveBusinessDataApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      const id = await database.saveBusinessData(uid, data);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getBusinessDataApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await database.getBusinessData(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// BANK ACCOUNT ENDPOINTS
// ============================================

export const saveBankAccountApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      const id = await database.saveBankAccount(uid, data);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getBankAccountsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await database.getBankAccounts(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const updateBankBalanceApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { accountId, balance } = req.body;
      await database.updateBankBalance(accountId, balance);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// GST DATA ENDPOINTS
// ============================================

export const saveGSTDataApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      const id = await database.saveGSTData(uid, data);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getGSTDataApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await database.getGSTData(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// TRANSACTION ENDPOINTS
// ============================================

export const createTransactionApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      const id = await database.createTransaction(uid, data);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getTransactionsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const type = req.query.type as 'income' | 'expense' | undefined;
      const data = await database.getTransactions(uid, type);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getPendingReceivablesApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await database.getPendingReceivables(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const updateTransactionStatusApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { transactionId, status } = req.body;
      await database.updateTransactionStatus(transactionId, status);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// CLIENT ENDPOINTS
// ============================================

export const createClientApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      const id = await database.createClient(uid, data);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getClientsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await database.getClients(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// ALERT ENDPOINTS
// ============================================

export const createAlertApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      const id = await database.createAlert(uid, data);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getAlertsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const unreadOnly = req.query.unreadOnly === 'true';
      const data = await database.getAlerts(uid, unreadOnly);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const markAlertAsReadApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { alertId } = req.body;
      await database.markAlertAsRead(alertId);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// FINANCIAL SUMMARY ENDPOINTS
// ============================================

export const updateFinancialSummaryApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = req.body;
      await database.updateFinancialSummary(uid, data);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getFinancialSummaryApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await database.getFinancialSummary(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// SUBSIDY ENDPOINTS
// ============================================

export const getAvailableSubsidiesApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const sector = req.query.sector as string;
      const state = req.query.state as string;
      const data = await database.getAvailableSubsidies(sector, state);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const seedSubsidiesApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      await database.seedSubsidies();
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// AI/GEMINI ENDPOINTS - API key is never exposed to client
// Set GEMINI_API_KEY as environment variable or secret
// ============================================

export const generateFinancialAnalysisApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { bankBalance, monthlySales, receivables, expenses, sector } = req.body;
      const insight = await gemini.generateFinancialAnalysis({
        bankBalance,
        monthlySales,
        receivables,
        expenses,
        sector,
      });
      res.json({ success: true, data: { insight } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const generatePaymentReminderApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { clientName, amount, daysOverdue, language } = req.body;
      const reminderMessage = await gemini.generatePaymentReminder(clientName, amount, daysOverdue, language);
      res.json({ success: true, data: { message: reminderMessage } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const generateDailyDigestApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { collections, avgCollections, pendingPayments, alerts } = req.body;
      const digest = await gemini.generateDailyDigest({
        collections,
        avgCollections,
        pendingPayments,
        alerts,
      });
      res.json({ success: true, data: { digest } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// DOCUMENT MANAGEMENT ENDPOINTS
// ============================================

export const uploadDocumentApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { fileName, fileType, documentType, fileData } = req.body;
      
      if (!fileName || !fileType || !documentType || !fileData) {
        res.status(400).json({ success: false, error: 'Missing required fields' });
        return;
      }

      const id = await database.saveDocument(uid, {
        fileName,
        fileType,
        documentType,
        fileData,
      });
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getDocumentsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const documents = await database.getDocuments(uid);
      res.json({ success: true, data: documents });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const deleteDocumentApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { documentId } = req.body;
      
      if (!documentId) {
        res.status(400).json({ success: false, error: 'Missing documentId' });
        return;
      }

      await database.deleteDocument(uid, documentId);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// DATA CONNECTION ENDPOINTS
// ============================================

export const getDataConnectionsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const connections = await database.getDataConnections(uid);
      res.json({ success: true, data: connections });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const createDataConnectionApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { type, provider } = req.body;
      
      if (!type || !provider) {
        res.status(400).json({ success: false, error: 'Missing required fields' });
        return;
      }

      const id = await database.createDataConnection(uid, { type, provider });
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const deleteDataConnectionApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { connectionId } = req.body;
      
      if (!connectionId) {
        res.status(400).json({ success: false, error: 'Missing connectionId' });
        return;
      }

      await database.deleteDataConnection(uid, connectionId);
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// BANK TRANSACTION ANALYSIS ENDPOINTS
// ============================================

export const syncBankTransactionsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { accountId } = req.body;
      
      if (!accountId) {
        res.status(400).json({ success: false, error: 'Missing accountId' });
        return;
      }

      // In production, this would:
      // 1. Connect to bank API
      // 2. Fetch recent transactions
      // 3. Store them in Firestore
      // For now, we'll just update the lastSynced timestamp
      await database.updateBankAccountSync(uid, accountId);
      
      res.json({ success: true });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const analyzeTransactionPatternsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      await authenticateRequest(req);
      const { userId, accountId } = req.body;
      
      if (!userId || !accountId) {
        res.status(400).json({ success: false, error: 'Missing required fields' });
        return;
      }

      // Get user's transactions
      const transactions = await database.getTransactions(userId);
      
      // Convert Timestamps to Dates for Gemini
      const transactionsForAI = transactions.map(t => ({
        ...t,
        dueDate: t.dueDate?.toDate(),
        completedDate: t.completedDate?.toDate(),
        createdAt: t.createdAt.toDate(),
      }));
      
      // Analyze using Gemini AI
      const analysis = await gemini.analyzeTransactionBehavior(transactionsForAI);
      
      res.json({ success: true, data: analysis });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

// ============================================
// BUSINESS RATING ENDPOINTS
// ============================================

export const getBusinessRatingApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await rating.getBusinessRating(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const calculateBusinessRatingApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await rating.calculateBusinessRating(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const addCustomerReviewApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const review = req.body;
      const id = await rating.addCustomerReview(uid, review);
      res.json({ success: true, data: { id } });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getReviewsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const data = await rating.getReviews(uid, limit);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const getAIInsightsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await rating.getAIInsights(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

export const regenerateAIInsightsApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const data = await rating.regenerateAIInsights(uid);
      res.json({ success: true, data });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});
