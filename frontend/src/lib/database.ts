import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc,
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import { db } from './firebase';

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
export async function saveBusinessData(userId: string, data: Omit<BusinessData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const docRef = doc(collection(db, 'businesses'));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getBusinessData(userId: string): Promise<BusinessData | null> {
  const q = query(collection(db, 'businesses'), where('userId', '==', userId), limit(1));
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    return snapshot.docs[0].data() as BusinessData;
  }
  return null;
}

// Bank Accounts
export async function saveBankAccount(userId: string, data: Omit<BankAccount, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const docRef = doc(collection(db, 'bankAccounts'));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getBankAccounts(userId: string): Promise<BankAccount[]> {
  const q = query(collection(db, 'bankAccounts'), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as BankAccount);
}

export async function updateBankBalance(accountId: string, balance: number): Promise<void> {
  await updateDoc(doc(db, 'bankAccounts', accountId), {
    currentBalance: balance,
    lastUpdated: serverTimestamp(),
  });
}

// GST Data
export async function saveGSTData(userId: string, data: Omit<GSTData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const docRef = doc(collection(db, 'gstData'));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getGSTData(userId: string): Promise<GSTData | null> {
  const q = query(collection(db, 'gstData'), where('userId', '==', userId), limit(1));
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    return snapshot.docs[0].data() as GSTData;
  }
  return null;
}

// Transactions
export async function createTransaction(userId: string, data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const docRef = doc(collection(db, 'transactions'));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getTransactions(userId: string, type?: 'income' | 'expense'): Promise<Transaction[]> {
  let q = query(
    collection(db, 'transactions'), 
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  if (type) {
    q = query(
      collection(db, 'transactions'), 
      where('userId', '==', userId),
      where('type', '==', type),
      orderBy('createdAt', 'desc')
    );
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Transaction);
}

export async function getPendingReceivables(userId: string): Promise<Transaction[]> {
  const q = query(
    collection(db, 'transactions'), 
    where('userId', '==', userId),
    where('type', '==', 'income'),
    where('status', 'in', ['pending', 'overdue']),
    orderBy('dueDate', 'asc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Transaction);
}

export async function updateTransactionStatus(transactionId: string, status: Transaction['status']): Promise<void> {
  await updateDoc(doc(db, 'transactions', transactionId), {
    status,
    ...(status === 'completed' ? { completedDate: serverTimestamp() } : {}),
  });
}

// Clients
export async function createClient(userId: string, data: Omit<Client, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const docRef = doc(collection(db, 'clients'));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getClients(userId: string): Promise<Client[]> {
  const q = query(collection(db, 'clients'), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Client);
}

// Alerts
export async function createAlert(userId: string, data: Omit<Alert, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const docRef = doc(collection(db, 'alerts'));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getAlerts(userId: string, unreadOnly: boolean = false): Promise<Alert[]> {
  let q = query(
    collection(db, 'alerts'), 
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  
  if (unreadOnly) {
    q = query(
      collection(db, 'alerts'), 
      where('userId', '==', userId),
      where('isRead', '==', false),
      orderBy('createdAt', 'desc')
    );
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Alert);
}

export async function markAlertAsRead(alertId: string): Promise<void> {
  await updateDoc(doc(db, 'alerts', alertId), {
    isRead: true,
  });
}

// Financial Summary
export async function updateFinancialSummary(userId: string, data: Omit<FinancialSummary, 'userId' | 'lastUpdated'>): Promise<void> {
  await setDoc(doc(db, 'financialSummaries', userId), {
    ...data,
    userId,
    lastUpdated: serverTimestamp(),
  }, { merge: true });
}

export async function getFinancialSummary(userId: string): Promise<FinancialSummary | null> {
  const docSnap = await getDoc(doc(db, 'financialSummaries', userId));
  if (docSnap.exists()) {
    return docSnap.data() as FinancialSummary;
  }
  return null;
}

// Subsidies (pre-populated data)
export async function getAvailableSubsidies(sector: string, state: string): Promise<Subsidy[]> {
  const q = query(
    collection(db, 'subsidies'),
    where('isActive', '==', true),
    where('eligibleSectors', 'array-contains', sector)
  );
  
  const snapshot = await getDocs(q);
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
    const docRef = doc(collection(db, 'subsidies'));
    await setDoc(docRef, { ...subsidy, id: docRef.id });
  }
}
