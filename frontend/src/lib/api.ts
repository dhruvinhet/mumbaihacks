/**
 * API Client for FinWeave Frontend
 * All backend calls go through this module - no direct Firebase/API calls from components
 */

import { auth } from './firebase';

// API base URL - uses Firebase Functions
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://us-central1-finweave-fde77.cloudfunctions.net';

// Get the current user's ID token for authentication
async function getIdToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) {
    // Check for dev mode
    const devUser = localStorage.getItem('devUser');
    if (devUser) {
      // In dev mode, return a mock token
      return 'dev-token';
    }
    return null;
  }
  return await user.getIdToken();
}

// Generic API request helper
async function apiRequest<T>(
  endpoint: string, 
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: Record<string, unknown>;
    params?: Record<string, string>;
  } = {}
): Promise<T> {
  const { method = 'GET', body, params } = options;
  
  const token = await getIdToken();
  if (!token) {
    throw new Error('Not authenticated');
  }

  let url = `${API_BASE_URL}/${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams.toString()}`;
  }

  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    ...(body && { body: JSON.stringify(body) }),
  });

  const data = await response.json();
  
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'API request failed');
  }

  return data.data;
}

// ============================================
// AUTH API
// ============================================

export interface UserProfile {
  uid: string;
  email?: string;
  phone?: string;
  displayName?: string;
  businessName?: string;
  udyamNumber?: string;
  gstin?: string;
  sector?: string;
  state?: string;
  city?: string;
  onboardingComplete: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  try {
    return await apiRequest<UserProfile>('getUserProfileApi');
  } catch {
    return null;
  }
}

export async function updateUserProfile(data: Partial<UserProfile>): Promise<void> {
  await apiRequest('updateUserProfileApi', { method: 'POST', body: data as Record<string, unknown> });
}

export async function completeOnboarding(data: {
  businessName: string;
  udyamNumber: string;
  gstin?: string;
  sector: string;
  state: string;
  city: string;
}): Promise<void> {
  await apiRequest('completeOnboardingApi', { method: 'POST', body: data });
}

export async function createUserProfile(data: Partial<UserProfile>): Promise<void> {
  await apiRequest('createUserProfileApi', { method: 'POST', body: data as Record<string, unknown> });
}

// ============================================
// BUSINESS DATA API
// ============================================

export interface BusinessData {
  id: string;
  userId: string;
  udyamNumber: string;
  businessName: string;
  businessType: string;
  sector: string;
  registrationDate: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  createdAt: unknown;
  updatedAt: unknown;
}

export async function saveBusinessData(data: Omit<BusinessData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('saveBusinessDataApi', { method: 'POST', body: data as Record<string, unknown> });
  return result.id;
}

export async function getBusinessData(): Promise<BusinessData | null> {
  try {
    return await apiRequest<BusinessData>('getBusinessDataApi');
  } catch {
    return null;
  }
}

// ============================================
// BANK ACCOUNT API
// ============================================

export interface BankAccount {
  id: string;
  userId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: 'savings' | 'current';
  isLinked: boolean;
  currentBalance: number;
  lastUpdated: unknown;
  createdAt: unknown;
}

export async function saveBankAccount(data: Omit<BankAccount, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('saveBankAccountApi', { method: 'POST', body: data as Record<string, unknown> });
  return result.id;
}

export async function getBankAccounts(): Promise<BankAccount[]> {
  try {
    return await apiRequest<BankAccount[]>('getBankAccountsApi');
  } catch {
    return [];
  }
}

export async function updateBankBalance(accountId: string, balance: number): Promise<void> {
  await apiRequest('updateBankBalanceApi', { method: 'POST', body: { accountId, balance } });
}

// ============================================
// GST DATA API
// ============================================

export interface MonthlyReturn {
  month: string;
  year: number;
  totalSales: number;
  totalPurchases: number;
  taxCollected: number;
  taxPaid: number;
  netTax: number;
  filedOn: string;
}

export interface GSTData {
  id: string;
  userId: string;
  gstin: string;
  legalName: string;
  tradeName: string;
  registrationDate: string;
  lastFilingDate: string;
  filingStatus: 'filed' | 'pending' | 'overdue';
  monthlyReturns: MonthlyReturn[];
  createdAt: unknown;
  updatedAt: unknown;
}

export async function saveGSTData(data: Omit<GSTData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('saveGSTDataApi', { method: 'POST', body: data as Record<string, unknown> });
  return result.id;
}

export async function getGSTData(): Promise<GSTData | null> {
  try {
    return await apiRequest<GSTData>('getGSTDataApi');
  } catch {
    return null;
  }
}

// ============================================
// TRANSACTION API
// ============================================

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  clientName?: string;
  clientId?: string;
  status: 'completed' | 'pending' | 'overdue';
  dueDate?: FirebaseTimestamp;
  completedDate?: FirebaseTimestamp;
  createdAt?: FirebaseTimestamp;
}

export async function createTransaction(data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('createTransactionApi', { method: 'POST', body: data as Record<string, unknown> });
  return result.id;
}

export async function getTransactions(type?: 'income' | 'expense'): Promise<Transaction[]> {
  try {
    const params = type ? { type } : undefined;
    return await apiRequest<Transaction[]>('getTransactionsApi', { params });
  } catch {
    return [];
  }
}

export async function getPendingReceivables(): Promise<Transaction[]> {
  try {
    return await apiRequest<Transaction[]>('getPendingReceivablesApi');
  } catch {
    return [];
  }
}

export async function updateTransactionStatus(transactionId: string, status: Transaction['status']): Promise<void> {
  await apiRequest('updateTransactionStatusApi', { method: 'POST', body: { transactionId, status } });
}

// ============================================
// CLIENT API
// ============================================

export interface Client {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalReceivables: number;
  lastTransactionDate?: unknown;
  createdAt: unknown;
}

export async function createClient(data: Omit<Client, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('createClientApi', { method: 'POST', body: data as Record<string, unknown> });
  return result.id;
}

export async function getClients(): Promise<Client[]> {
  try {
    return await apiRequest<Client[]>('getClientsApi');
  } catch {
    return [];
  }
}

// ============================================
// ALERT API
// ============================================

export interface FirebaseTimestamp {
  _seconds: number;
  _nanoseconds: number;
  toDate(): Date;
}

export interface Alert {
  id: string;
  userId: string;
  type: 'payment_due' | 'cashflow_warning' | 'subsidy' | 'gst_reminder' | 'insight';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  actionRequired: boolean;
  actionType?: 'send_reminder' | 'apply_subsidy' | 'review' | 'file_gst';
  relatedEntityId?: string;
  createdAt?: FirebaseTimestamp;
}

export async function createAlert(data: Omit<Alert, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('createAlertApi', { method: 'POST', body: data as Record<string, unknown> });
  return result.id;
}

export async function getAlerts(unreadOnly: boolean = false): Promise<Alert[]> {
  try {
    const params = unreadOnly ? { unreadOnly: 'true' } : undefined;
    return await apiRequest<Alert[]>('getAlertsApi', { params });
  } catch {
    return [];
  }
}

export async function markAlertAsRead(alertId: string): Promise<void> {
  await apiRequest('markAlertAsReadApi', { method: 'POST', body: { alertId } });
}

// ============================================
// FINANCIAL SUMMARY API
// ============================================

export interface FinancialSummary {
  userId: string;
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  totalReceivables: number;
  totalPayables: number;
  projectedCashflow: number;
  lastUpdated: unknown;
}

export async function updateFinancialSummary(data: Omit<FinancialSummary, 'userId' | 'lastUpdated'>): Promise<void> {
  await apiRequest('updateFinancialSummaryApi', { method: 'POST', body: data as Record<string, unknown> });
}

export async function getFinancialSummary(): Promise<FinancialSummary | null> {
  try {
    return await apiRequest<FinancialSummary>('getFinancialSummaryApi');
  } catch {
    return null;
  }
}

// ============================================
// SUBSIDY API
// ============================================

export interface Subsidy {
  id: string;
  name: string;
  description: string;
  eligibleSectors: string[];
  eligibleStates: string[];
  maxAmount: number;
  applicationDeadline: string;
  documentRequired: string[];
  applicationLink: string;
  isActive: boolean;
}

export async function getAvailableSubsidies(sector: string, state: string): Promise<Subsidy[]> {
  try {
    return await apiRequest<Subsidy[]>('getAvailableSubsidiesApi', { params: { sector, state } });
  } catch {
    return [];
  }
}

export async function seedSubsidies(): Promise<void> {
  await apiRequest('seedSubsidiesApi', { method: 'POST' });
}

// ============================================
// AI/GEMINI API - All AI calls go through backend
// ============================================

export async function generateFinancialAnalysis(data: {
  bankBalance: number;
  monthlySales: number;
  receivables: number;
  expenses: number;
  sector: string;
}): Promise<string> {
  try {
    const result = await apiRequest<{ insight: string }>('generateFinancialAnalysisApi', { method: 'POST', body: data });
    return result.insight;
  } catch {
    return 'Unable to generate insight at this time.';
  }
}

export async function generatePaymentReminder(
  clientName: string, 
  amount: number, 
  daysOverdue: number, 
  language: string = 'English'
): Promise<string> {
  try {
    const result = await apiRequest<{ message: string }>('generatePaymentReminderApi', { 
      method: 'POST', 
      body: { clientName, amount, daysOverdue, language } 
    });
    return result.message;
  } catch {
    return 'Unable to generate reminder at this time.';
  }
}

export async function generateDailyDigest(data: {
  collections: number;
  avgCollections: number;
  pendingPayments: number;
  alerts: string[];
}): Promise<string> {
  try {
    const result = await apiRequest<{ digest: string }>('generateDailyDigestApi', { method: 'POST', body: data });
    return result.digest;
  } catch {
    return 'Unable to generate digest at this time.';
  }
}

// ============================================
// DOCUMENT MANAGEMENT API
// ============================================

export interface Document {
  id: string;
  name: string;
  type: 'bank_statement' | 'invoice' | 'receipt' | 'gst_return' | 'other';
  size: number;
  uploadedAt: Date;
  url: string;
}

export async function uploadDocument(file: File, documentType: Document['type']): Promise<string> {
  // Convert file to base64
  const reader = new FileReader();
  const fileData = await new Promise<string>((resolve, reject) => {
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const result = await apiRequest<{ id: string }>('uploadDocumentApi', {
    method: 'POST',
    body: {
      fileName: file.name,
      fileType: file.type,
      documentType,
      fileData,
    },
  });
  
  return result.id;
}

export async function getDocuments(): Promise<Document[]> {
  try {
    return await apiRequest<Document[]>('getDocumentsApi');
  } catch {
    return [];
  }
}

export async function deleteDocument(documentId: string): Promise<void> {
  await apiRequest('deleteDocumentApi', {
    method: 'POST',
    body: { documentId },
  });
}

// ============================================
// DATA CONNECTIONS API
// ============================================

export interface DataConnection {
  id: string;
  type: 'bank' | 'accounting' | 'gst' | 'payment_gateway';
  name: string;
  status: 'connected' | 'disconnected' | 'pending';
  connectedAt?: Date;
  lastSync?: Date;
}

export async function getDataConnections(): Promise<DataConnection[]> {
  try {
    return await apiRequest<DataConnection[]>('getDataConnectionsApi');
  } catch {
    return [];
  }
}

export async function createDataConnection(type: DataConnection['type'], provider: string): Promise<string> {
  const result = await apiRequest<{ id: string }>('createDataConnectionApi', {
    method: 'POST',
    body: { type, provider },
  });
  
  return result.id;
}

export async function deleteDataConnection(connectionId: string): Promise<void> {
  await apiRequest('deleteDataConnectionApi', {
    method: 'POST',
    body: { connectionId },
  });
}

// ============================================
// BUSINESS RATING API
// ============================================

export interface BusinessRating {
  id: string;
  userId: string;
  overallScore: number;
  metrics: RatingMetrics;
  history: RatingHistory[];
  aiInsights?: AIInsights;
  lastCalculated: unknown;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface AIInsights {
  reviewAnalysis?: string;
  healthReport?: string;
  improvementSuggestions?: string;
  reviewThemes?: string;
  generatedAt: unknown;
}

export interface RatingMetrics {
  customerReviews: MetricScore;
  financialHealth: MetricScore;
  complianceScore: MetricScore;
  transactionConsistency: MetricScore;
  businessStability: MetricScore;
}

export interface MetricScore {
  score: number;
  weight: number;
  details: string;
  rawData?: unknown;
}

export interface RatingHistory {
  date: unknown;
  score: number;
  changedMetrics: string[];
}

export interface CustomerReview {
  id: string;
  businessId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  serviceQuality: number;
  deliveryTimeliness: number;
  communication: number;
  valueForMoney: number;
  createdAt: unknown;
  verified: boolean;
}

export async function getBusinessRating(): Promise<BusinessRating | null> {
  try {
    return await apiRequest<BusinessRating>('getBusinessRatingApi');
  } catch {
    return null;
  }
}

export async function calculateBusinessRating(): Promise<BusinessRating> {
  return await apiRequest<BusinessRating>('calculateBusinessRatingApi', { method: 'POST' });
}

export async function addCustomerReview(review: Omit<CustomerReview, 'id' | 'businessId' | 'createdAt'>): Promise<string> {
  const result = await apiRequest<{ id: string }>('addCustomerReviewApi', {
    method: 'POST',
    body: review as Record<string, unknown>,
  });
  return result.id;
}

export async function getReviews(limit?: number): Promise<CustomerReview[]> {
  try {
    return await apiRequest<CustomerReview[]>('getReviewsApi', {
      params: limit ? { limit: limit.toString() } : undefined,
    });
  } catch {
    return [];
  }
}

export async function getAIInsights(): Promise<AIInsights | null> {
  try {
    return await apiRequest<AIInsights>('getAIInsightsApi');
  } catch {
    return null;
  }
}

export async function regenerateAIInsights(): Promise<AIInsights> {
  return await apiRequest<AIInsights>('regenerateAIInsightsApi', { method: 'POST' });
}

// ============================================
// BANK TRANSACTION ANALYSIS API
// ============================================

export interface TransactionAnalysis {
  creditScore: number;
  scoreChange: number;
  insights: string[];
  patterns: {
    avgTransactionSize: number;
    onTimePaymentRate: number;
    latePaymentRate: number;
    totalTransactions: number;
    avgDelayDays: number;
    spendingTrend: 'increasing' | 'decreasing' | 'stable';
    categoryBreakdown: { category: string; percentage: number }[];
  };
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
}

export async function syncBankTransactions(accountId: string): Promise<void> {
  await apiRequest('syncBankTransactionsApi', {
    method: 'POST',
    body: { accountId },
  });
}

export async function analyzeTransactionPatterns(userId: string, accountId: string): Promise<TransactionAnalysis> {
  return await apiRequest<TransactionAnalysis>('analyzeTransactionPatternsApi', {
    method: 'POST',
    body: { userId, accountId },
  });
}

// ============================================
// GST FILING AGENT API
// ============================================

export interface GSTReturn {
  userId: string;
  month: string;
  totalSales: number;
  totalPurchases: number;
  gstCollected: number;
  inputTaxCredit: number;
  netLiability: number;
  status: 'draft' | 'filed' | 'error';
  filedAt?: { _seconds: number; _nanoseconds: number };
  arn?: string;
  redFlags: string[];
  optimizations: string[];
  agentActions: GSTAgentAction[];
  createdAt: { _seconds: number; _nanoseconds: number };
  updatedAt: { _seconds: number; _nanoseconds: number };
}

export interface GSTAgentAction {
  action: string;
  reasoning: string;
  executed: boolean;
  result?: unknown;
  timestamp: { _seconds: number; _nanoseconds: number };
}

export interface GSTAnalysis {
  gstPayable: number;
  inputCredit: number;
  netLiability: number;
  redFlags: string[];
  optimizations: string[];
  errors: string[];
  confidence: number;
  readyToFile: boolean;
}

export interface GSTHistoryItem {
  month: string;
  totalSales: number;
  gstCollected: number;
  netLiability: number;
  status: 'draft' | 'filed' | 'error';
  filedAt?: { _seconds: number; _nanoseconds: number };
}

export interface ProactiveGSTCheck {
  isDue: boolean;
  daysUntilDue: number;
  month: string;
  hasDraft: boolean;
  recommendation: string;
}

export async function analyzeGST(month: string): Promise<GSTAnalysis> {
  return await apiRequest<GSTAnalysis>(`analyzeGSTApi?month=${month}`, { method: 'GET' });
}

export async function autoDraftGST(month: string): Promise<GSTReturn> {
  return await apiRequest<GSTReturn>('autoDraftGSTApi', { method: 'POST', body: { month } });
}

export async function getGSTReturn(month: string): Promise<GSTReturn> {
  return await apiRequest<GSTReturn>(`getGSTReturnApi?month=${month}`, { method: 'GET' });
}

export async function getGSTHistory(limit: number = 12): Promise<GSTHistoryItem[]> {
  return await apiRequest<GSTHistoryItem[]>(`getGSTHistoryApi?limit=${limit}`, { method: 'GET' });
}

export async function proactiveGSTCheck(): Promise<ProactiveGSTCheck> {
  return await apiRequest<ProactiveGSTCheck>('proactiveGSTCheckApi', { method: 'POST' });
}
