/**
 * Database Service - Server-side database operations
 */

import { db } from '../firebase';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

// Type definitions for database models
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
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface BankAccount {
  id: string;
  userId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: 'savings' | 'current';
  isLinked: boolean;
  currentBalance: number;
  lastUpdated: Timestamp;
  createdAt: Timestamp;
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
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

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
  dueDate?: Timestamp;
  completedDate?: Timestamp;
  createdAt: Timestamp;
}

export interface Client {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalReceivables: number;
  lastTransactionDate?: Timestamp;
  createdAt: Timestamp;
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
  createdAt: Timestamp;
}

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

export interface FinancialSummary {
  userId: string;
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  totalReceivables: number;
  totalPayables: number;
  projectedCashflow: number;
  lastUpdated: Timestamp;
}

// Database operations

// Business Data
export async function saveBusinessData(
  userId: string, 
  data: Omit<BusinessData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const docRef = db.collection('businesses').doc();
  await docRef.set({
    ...data,
    id: docRef.id,
    userId,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getBusinessData(userId: string): Promise<BusinessData | null> {
  const snapshot = await db.collection('businesses')
    .where('userId', '==', userId)
    .limit(1)
    .get();
  
  if (!snapshot.empty) {
    return snapshot.docs[0].data() as BusinessData;
  }
  return null;
}

// Bank Accounts
export async function saveBankAccount(
  userId: string, 
  data: Omit<BankAccount, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const docRef = db.collection('bankAccounts').doc();
  await docRef.set({
    ...data,
    id: docRef.id,
    userId,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getBankAccounts(userId: string): Promise<BankAccount[]> {
  const snapshot = await db.collection('bankAccounts')
    .where('userId', '==', userId)
    .get();
  return snapshot.docs.map(doc => doc.data() as BankAccount);
}

export async function updateBankAccountSync(userId: string, accountId: string): Promise<void> {
  const docRef = db.collection('bankAccounts').doc(accountId);
  const doc = await docRef.get();
  
  if (!doc.exists) {
    throw new Error('Bank account not found');
  }
  
  const data = doc.data();
  if (data?.userId !== userId) {
    throw new Error('Unauthorized');
  }
  
  await docRef.update({
    lastSynced: FieldValue.serverTimestamp(),
  });
}

export async function updateBankBalance(accountId: string, balance: number): Promise<void> {
  await db.collection('bankAccounts').doc(accountId).update({
    currentBalance: balance,
    lastUpdated: FieldValue.serverTimestamp(),
  });
}

// GST Data
export async function saveGSTData(
  userId: string, 
  data: Omit<GSTData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const docRef = db.collection('gstData').doc();
  await docRef.set({
    ...data,
    id: docRef.id,
    userId,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getGSTData(userId: string): Promise<GSTData | null> {
  const snapshot = await db.collection('gstData')
    .where('userId', '==', userId)
    .limit(1)
    .get();
  
  if (!snapshot.empty) {
    return snapshot.docs[0].data() as GSTData;
  }
  return null;
}

// Transactions
export async function createTransaction(
  userId: string, 
  data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const docRef = db.collection('transactions').doc();
  await docRef.set({
    ...data,
    id: docRef.id,
    userId,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getTransactions(
  userId: string, 
  type?: 'income' | 'expense'
): Promise<Transaction[]> {
  let query = db.collection('transactions')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc');
  
  if (type) {
    query = db.collection('transactions')
      .where('userId', '==', userId)
      .where('type', '==', type)
      .orderBy('createdAt', 'desc');
  }
  
  const snapshot = await query.get();
  return snapshot.docs.map(doc => doc.data() as Transaction);
}

export async function getPendingReceivables(userId: string): Promise<Transaction[]> {
  const snapshot = await db.collection('transactions')
    .where('userId', '==', userId)
    .where('type', '==', 'income')
    .where('status', 'in', ['pending', 'overdue'])
    .orderBy('dueDate', 'asc')
    .get();
  
  return snapshot.docs.map(doc => doc.data() as Transaction);
}

export async function updateTransactionStatus(
  transactionId: string, 
  status: Transaction['status']
): Promise<void> {
  const updateData: Record<string, unknown> = { status };
  if (status === 'completed') {
    updateData.completedDate = FieldValue.serverTimestamp();
  }
  await db.collection('transactions').doc(transactionId).update(updateData);
}

// Clients
export async function createClient(
  userId: string, 
  data: Omit<Client, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const docRef = db.collection('clients').doc();
  await docRef.set({
    ...data,
    id: docRef.id,
    userId,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getClients(userId: string): Promise<Client[]> {
  const snapshot = await db.collection('clients')
    .where('userId', '==', userId)
    .get();
  return snapshot.docs.map(doc => doc.data() as Client);
}

// Alerts
export async function createAlert(
  userId: string, 
  data: Omit<Alert, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const docRef = db.collection('alerts').doc();
  await docRef.set({
    ...data,
    id: docRef.id,
    userId,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getAlerts(userId: string, unreadOnly: boolean = false): Promise<Alert[]> {
  let query = db.collection('alerts')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(50);
  
  if (unreadOnly) {
    query = db.collection('alerts')
      .where('userId', '==', userId)
      .where('isRead', '==', false)
      .orderBy('createdAt', 'desc');
  }
  
  const snapshot = await query.get();
  return snapshot.docs.map(doc => doc.data() as Alert);
}

export async function markAlertAsRead(alertId: string): Promise<void> {
  await db.collection('alerts').doc(alertId).update({
    isRead: true,
  });
}

// Financial Summary
export async function updateFinancialSummary(
  userId: string, 
  data: Omit<FinancialSummary, 'userId' | 'lastUpdated'>
): Promise<void> {
  await db.collection('financialSummaries').doc(userId).set({
    ...data,
    userId,
    lastUpdated: FieldValue.serverTimestamp(),
  }, { merge: true });
}

export async function getFinancialSummary(userId: string): Promise<FinancialSummary | null> {
  const docSnap = await db.collection('financialSummaries').doc(userId).get();
  if (docSnap.exists) {
    return docSnap.data() as FinancialSummary;
  }
  return null;
}

// Subsidies
export async function getAvailableSubsidies(sector: string, state: string): Promise<Subsidy[]> {
  const snapshot = await db.collection('subsidies')
    .where('isActive', '==', true)
    .where('eligibleSectors', 'array-contains', sector)
    .get();
  
  const subsidies = snapshot.docs.map(doc => doc.data() as Subsidy);
  
  // Filter by state
  return subsidies.filter(s => 
    s.eligibleStates.includes(state) || s.eligibleStates.includes('All India')
  );
}

// Seed sample subsidies
export async function seedSubsidies(): Promise<void> {
  const subsidies: Omit<Subsidy, 'id'>[] = [
    {
      name: 'Credit Linked Capital Subsidy Scheme (CLCSS)',
      description: 'Capital subsidy of 15% for technology upgradation in MSMEs',
      eligibleSectors: ['Manufacturing', 'Food Processing', 'Textiles', 'Engineering'],
      eligibleStates: ['All India'],
      maxAmount: 1500000,
      applicationDeadline: '2025-03-31',
      documentRequired: ['Udyam Registration', 'GST Certificate', 'Bank Statement', 'Project Report'],
      applicationLink: 'https://msme.gov.in/clcss',
      isActive: true,
    },
    {
      name: 'Maharashtra State MSME Subsidy',
      description: 'Capital subsidy for plant and machinery in priority sectors',
      eligibleSectors: ['Manufacturing', 'Engineering', 'Electronics'],
      eligibleStates: ['Maharashtra'],
      maxAmount: 2500000,
      applicationDeadline: '2025-06-30',
      documentRequired: ['Udyam Registration', 'GST Certificate', 'Land Documents'],
      applicationLink: 'https://mahaindustry.gov.in',
      isActive: true,
    },
    {
      name: 'PMEGP Loan Subsidy',
      description: 'Margin money subsidy for new manufacturing and service enterprises',
      eligibleSectors: ['Manufacturing', 'Services', 'Food Processing', 'Handicrafts'],
      eligibleStates: ['All India'],
      maxAmount: 2500000,
      applicationDeadline: '2025-12-31',
      documentRequired: ['Aadhar Card', 'Bank Account', 'Project Proposal', 'Educational Certificates'],
      applicationLink: 'https://www.kviconline.gov.in/pmegpeportal',
      isActive: true,
    },
  ];

  for (const subsidy of subsidies) {
    const docRef = db.collection('subsidies').doc();
    await docRef.set({ ...subsidy, id: docRef.id });
  }
}

// ============================================
// DOCUMENT MANAGEMENT
// ============================================

export interface Document {
  id: string;
  userId: string;
  name: string;
  type: 'bank_statement' | 'invoice' | 'receipt' | 'gst_return' | 'other';
  size: number;
  uploadedAt: Timestamp;
  url: string;
  storagePath: string;
}

export async function saveDocument(
  userId: string,
  data: {
    fileName: string;
    fileType: string;
    documentType: string;
    fileData: string; // base64 encoded
  }
): Promise<string> {
  // In a production environment, this would:
  // 1. Decode the base64 file data
  // 2. Upload to Firebase Storage
  // 3. Get the download URL
  // 4. Save metadata to Firestore
  
  // For now, we'll save metadata with a placeholder URL
  const docRef = db.collection('documents').doc();
  
  // Decode base64 to get file size
  const buffer = Buffer.from(data.fileData.split(',')[1] || data.fileData, 'base64');
  const size = buffer.length;
  
  const document = {
    id: docRef.id,
    userId,
    name: data.fileName,
    type: data.documentType,
    size,
    uploadedAt: FieldValue.serverTimestamp(),
    url: `https://storage.googleapis.com/finweave-fde77.appspot.com/documents/${userId}/${docRef.id}`,
    storagePath: `documents/${userId}/${docRef.id}`,
  };

  await docRef.set(document);
  return docRef.id;
}

export async function getDocuments(userId: string): Promise<Document[]> {
  const snapshot = await db.collection('documents')
    .where('userId', '==', userId)
    .orderBy('uploadedAt', 'desc')
    .get();

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      ...data,
      uploadedAt: data.uploadedAt?.toDate() || new Date(),
    } as Document;
  });
}

export async function deleteDocument(userId: string, documentId: string): Promise<void> {
  const docRef = db.collection('documents').doc(documentId);
  const doc = await docRef.get();
  
  if (!doc.exists) {
    throw new Error('Document not found');
  }
  
  const data = doc.data();
  if (data?.userId !== userId) {
    throw new Error('Unauthorized');
  }
  
  // In production, also delete from Firebase Storage
  // const storage = getStorage();
  // await storage.bucket().file(data.storagePath).delete();
  
  await docRef.delete();
}

// ============================================
// DATA CONNECTIONS
// ============================================

export interface DataConnection {
  id: string;
  userId: string;
  type: 'bank' | 'accounting' | 'gst' | 'payment_gateway';
  name: string;
  provider: string;
  status: 'connected' | 'disconnected' | 'pending';
  connectedAt?: Timestamp;
  lastSync?: Timestamp;
  credentials?: Record<string, unknown>; // Encrypted in production
}

export async function createDataConnection(
  userId: string,
  data: { type: string; provider: string }
): Promise<string> {
  const docRef = db.collection('dataConnections').doc();
  
  const connection = {
    id: docRef.id,
    userId,
    type: data.type,
    name: data.provider,
    provider: data.provider,
    status: 'pending',
    connectedAt: FieldValue.serverTimestamp(),
  };

  await docRef.set(connection);
  return docRef.id;
}

export async function getDataConnections(userId: string): Promise<DataConnection[]> {
  const snapshot = await db.collection('dataConnections')
    .where('userId', '==', userId)
    .orderBy('connectedAt', 'desc')
    .get();

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      ...data,
      connectedAt: data.connectedAt?.toDate(),
      lastSync: data.lastSync?.toDate(),
    } as DataConnection;
  });
}

export async function deleteDataConnection(userId: string, connectionId: string): Promise<void> {
  const docRef = db.collection('dataConnections').doc(connectionId);
  const doc = await docRef.get();
  
  if (!doc.exists) {
    throw new Error('Connection not found');
  }
  
  const data = doc.data();
  if (data?.userId !== userId) {
    throw new Error('Unauthorized');
  }
  
  await docRef.delete();
}
