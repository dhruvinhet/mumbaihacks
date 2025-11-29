/**
 * FinWeave Backend API - Express Server for Render
 * Converted from Firebase Cloud Functions to Express.js
 */

// Load environment variables
import * as dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';

// Import services
import { getUserProfile, updateUserProfile, completeOnboarding, createUserProfile } from './services/auth';
import * as database from './services/database';
import * as gemini from './services/gemini';
import * as rating from './services/rating';

// Import middleware helpers
import { authenticateRequest, handleError } from './middleware';

// Import GST agent functions
import { analyzeGSTAutonomously, autoDraftGSTReturn, proactiveGSTMonitoring } from './agents/gst-agent';

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({ 
    success: true, 
    message: 'FinWeave API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    success: true, 
    status: 'healthy',
    uptime: process.uptime()
  });
});

// ============================================
// AUTH ENDPOINTS
// ============================================

app.get('/getUserProfileApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const profile = await getUserProfile(uid);
    return res.json({ success: true, data: profile });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/updateUserProfileApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    await updateUserProfile(uid, data);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/completeOnboardingApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    await completeOnboarding(uid, data);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/createUserProfileApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    await createUserProfile(uid, data);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// BUSINESS DATA ENDPOINTS
// ============================================

app.post('/saveBusinessDataApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const id = await database.saveBusinessData(uid, data);
    return res.json({ success: true, data: { id } });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getBusinessDataApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = await database.getBusinessData(uid);
    return res.json({ success: true, data });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// BANK ACCOUNT ENDPOINTS
// ============================================

app.post('/saveBankAccountApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const id = await database.saveBankAccount(uid, data);
    return res.json({ success: true, data: { id } });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getBankAccountsApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const accounts = await database.getBankAccounts(uid);
    return res.json({ success: true, data: accounts });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/updateBankBalanceApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const { accountId, balance } = req.body;
    
    if (!accountId || balance === undefined) {
      return res.status(400).json({ success: false, error: 'Missing accountId or balance' });
    }
    
    await database.updateBankBalance(accountId, balance);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// GST DATA ENDPOINTS
// ============================================

app.post('/saveGSTDataApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const id = await database.saveGSTData(uid, data);
    return res.json({ success: true, data: { id } });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getGSTDataApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = await database.getGSTData(uid);
    return res.json({ success: true, data });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// TRANSACTION ENDPOINTS
// ============================================

app.post('/createTransactionApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const id = await database.createTransaction(uid, data);
    return res.json({ success: true, data: { id } });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getTransactionsApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const transactions = await database.getTransactions(uid);
    return res.json({ success: true, data: transactions });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getPendingReceivablesApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const receivables = await database.getPendingReceivables(uid);
    return res.json({ success: true, data: receivables });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/updateTransactionStatusApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const { transactionId, status } = req.body;
    
    if (!transactionId || !status) {
      return res.status(400).json({ success: false, error: 'Missing transactionId or status' });
    }
    
    await database.updateTransactionStatus(transactionId, status);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// CLIENT ENDPOINTS
// ============================================

app.post('/createClientApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const id = await database.createClient(uid, data);
    return res.json({ success: true, data: { id } });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getClientsApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const clients = await database.getClients(uid);
    return res.json({ success: true, data: clients });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// ALERT ENDPOINTS
// ============================================

app.post('/createAlertApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const id = await database.createAlert(uid, data);
    return res.json({ success: true, data: { id } });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getAlertsApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const alerts = await database.getAlerts(uid);
    return res.json({ success: true, data: alerts });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/markAlertAsReadApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const { alertId } = req.body;
    
    if (!alertId) {
      return res.status(400).json({ success: false, error: 'Missing alertId' });
    }
    
    await database.markAlertAsRead(alertId);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// FINANCIAL SUMMARY ENDPOINTS
// ============================================

app.post('/updateFinancialSummaryApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    await database.updateFinancialSummary(uid, data);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getFinancialSummaryApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const summary = await database.getFinancialSummary(uid);
    return res.json({ success: true, data: summary });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// DOCUMENT ENDPOINTS
// ============================================

// Document upload endpoint - to be implemented
// app.post('/uploadDocumentApi', async (req: Request, res: Response) => {
//   Upload functionality needs cloud storage integration
// });

app.get('/getDocumentsApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const documents = await database.getDocuments(uid);
    return res.json({ success: true, data: documents });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.delete('/deleteDocumentApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const { documentId } = req.body;
    
    if (!documentId) {
      return res.status(400).json({ success: false, error: 'Missing documentId' });
    }
    
    await database.deleteDocument(uid, documentId);
    return res.json({ success: true });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// AI & INSIGHTS ENDPOINTS
// ============================================

app.post('/generateFinancialInsightsApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const data = req.body;
    const insights = await gemini.generateFinancialAnalysis(data);
    return res.json({ success: true, data: insights });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// Cash flow analysis - to be implemented
// app.post('/analyzeCashFlowApi', async (req: Request, res: Response) => {
//   Requires dedicated cash flow analysis function
// });

// Business advice - to be implemented
// app.post('/generateBusinessAdviceApi', async (req: Request, res: Response) => {
//   Requires dedicated business advice function
// });

// ============================================
// RATING SYSTEM ENDPOINTS
// ============================================

app.post('/calculateBusinessRatingApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const ratingData = await rating.calculateBusinessRating(uid);
    return res.json({ success: true, data: ratingData });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.get('/getBusinessRatingApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const ratingData = await rating.getBusinessRating(uid);
    return res.json({ success: true, data: ratingData });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// Rating history - to be implemented
// app.get('/getRatingHistoryApi', async (req: Request, res: Response) => {
//   Requires rating history tracking
// });

// ============================================
// GST AGENT ENDPOINTS
// ============================================

app.get('/analyzeGSTApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const { month } = req.query;
    
    if (!month || typeof month !== 'string') {
      return res.status(400).json({ success: false, error: 'Missing or invalid month parameter' });
    }
    
    const analysis = await analyzeGSTAutonomously(uid, month);
    return res.json({ success: true, data: analysis });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

app.post('/autoDraftGSTApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    const { month } = req.body;
    
    if (!month) {
      return res.status(400).json({ success: false, error: 'Missing month parameter' });
    }
    
    const gstReturn = await autoDraftGSTReturn(uid, month);
    return res.json({ success: true, data: gstReturn });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// GST Return retrieval - to be implemented
// app.get('/getGSTReturnApi', async (req: Request, res: Response) => {
//   Requires GST return storage in database
// });

// GST History - to be implemented
// app.get('/getGSTHistoryApi', async (req: Request, res: Response) => {
//   Requires GST history tracking
// });

app.post('/proactiveGSTCheckApi', async (req: Request, res: Response) => {
  try {
    const uid = await authenticateRequest(req);
    await proactiveGSTMonitoring(uid);
    const check = { success: true, message: 'GST monitoring check completed' };
    return res.json({ success: true, data: check });
  } catch (error) {
    const { status, message } = handleError(error);
    return res.status(status).json({ success: false, error: message });
  }
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ 
    success: false, 
    error: 'Endpoint not found',
    path: req.path
  });
});

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// START SERVER
// ============================================

const server = app.listen(PORT, () => {
  console.log(`🚀 FinWeave API server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

// Handle server errors
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Export for testing purposes (but not needed for standalone execution)
// export default app;
