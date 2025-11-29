/**
 * Seed Dummy Data for FinWeave Agents Testing
 * Creates realistic transactions and client data
 */

import * as admin from 'firebase-admin';
import * as dotenv from 'dotenv';

dotenv.config();

// Set emulator hosts BEFORE initializing Firebase Admin
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8081';
process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || 'localhost:9099';

console.log('🔧 Using Firestore Emulator at', process.env.FIRESTORE_EMULATOR_HOST);
console.log('🔧 Using Auth Emulator at', process.env.FIREBASE_AUTH_EMULATOR_HOST);

// Initialize Firebase Admin for emulator (no credentials needed)
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: 'finweave-fde77', // Match your firebase.json project
  });
}

const db = admin.firestore();
const auth = admin.auth();

// Helper to generate random date within range
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper to generate realistic amounts
function randomAmount(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min) + min);
}

const CATEGORIES = {
  income: ['Sales Revenue', 'Consulting', 'Product Sales', 'Service Revenue', 'Contract Payment'],
  expense: ['Raw Materials', 'Salaries', 'Rent', 'Utilities', 'Marketing', 'Equipment', 'Transportation', 'Supplies']
};

const CLIENT_NAMES = [
  'Tech Solutions Pvt Ltd',
  'Global Traders Inc',
  'Alpha Manufacturing',
  'Beta Enterprises',
  'Gamma Industries',
  'Delta Corp',
  'Epsilon Systems',
  'Zeta Innovations',
  'Theta Technologies',
  'Omega Services'
];

async function createTestUser(): Promise<string> {
  console.log('Creating test user...');
  
  try {
    // Try to get existing user
    const userRecord = await admin.auth().getUserByEmail('test@finweave.com');
    console.log('Test user already exists:', userRecord.uid);
    return userRecord.uid;
  } catch (error) {
    // Create new user
    const userRecord = await admin.auth().createUser({
      email: 'test@finweave.com',
      password: 'test123456',
      displayName: 'Test User',
    });
    
    console.log('Test user created:', userRecord.uid);
    
    // Create user profile with correct field names
    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: 'test@finweave.com',
      displayName: 'Test User',
      businessName: 'Test Business',
      sector: 'Manufacturing',
      state: 'Maharashtra',
      city: 'Mumbai',
      onboardingComplete: true,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
    });
    
    console.log('User profile created in Firestore');
    
    return userRecord.uid;
  }
}

async function seedClients(userId: string): Promise<Map<string, string>> {
  console.log('Seeding clients...');
  
  const clientMap = new Map<string, string>();
  
  for (const clientName of CLIENT_NAMES) {
    const clientRef = db.collection('clients').doc();
    const clientId = clientRef.id;
    
    await clientRef.set({
      userId,
      name: clientName,
      phone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      email: `${clientName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      address: `${Math.floor(Math.random() * 1000)} Business Park, Mumbai`,
      totalReceivables: 0, // Will be calculated
      createdAt: admin.firestore.Timestamp.now(),
    });
    
    clientMap.set(clientName, clientId);
    console.log(`Created client: ${clientName}`);
  }
  
  return clientMap;
}

async function seedTransactions(userId: string, clientMap: Map<string, string>): Promise<void> {
  console.log('Seeding transactions...');
  
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  
  const transactions: any[] = [];
  
  // Generate ~150 transactions over 6 months
  for (let i = 0; i < 150; i++) {
    const isIncome = Math.random() > 0.4; // 60% income, 40% expense
    const date = randomDate(sixMonthsAgo, now);
    
    const transaction: any = {
      userId,
      type: isIncome ? 'income' : 'expense',
      category: isIncome 
        ? CATEGORIES.income[Math.floor(Math.random() * CATEGORIES.income.length)]
        : CATEGORIES.expense[Math.floor(Math.random() * CATEGORIES.expense.length)],
      amount: randomAmount(
        isIncome ? 20000 : 5000,
        isIncome ? 200000 : 100000
      ),
      description: isIncome 
        ? `Payment for services - Invoice #INV${Math.floor(Math.random() * 10000)}`
        : `Payment for ${CATEGORIES.expense[Math.floor(Math.random() * CATEGORIES.expense.length)]}`,
      createdAt: admin.firestore.Timestamp.fromDate(date),
    };
    
    // For income transactions
    if (isIncome) {
      const clientNames = Array.from(clientMap.keys());
      const clientName = clientNames[Math.floor(Math.random() * clientNames.length)];
      const clientId = clientMap.get(clientName)!;
      
      transaction.clientId = clientId;
      transaction.clientName = clientName;
      
      // 70% completed, 20% pending, 10% overdue
      const rand = Math.random();
      if (rand < 0.7) {
        transaction.status = 'completed';
        transaction.completedDate = admin.firestore.Timestamp.fromDate(date);
      } else if (rand < 0.9) {
        transaction.status = 'pending';
        // Due date 15-45 days after creation
        const dueDate = new Date(date.getTime() + (15 + Math.random() * 30) * 24 * 60 * 60 * 1000);
        transaction.dueDate = admin.firestore.Timestamp.fromDate(dueDate);
      } else {
        transaction.status = 'overdue';
        // Due date in the past
        const dueDate = new Date(date.getTime() - Math.random() * 60 * 24 * 60 * 60 * 1000);
        transaction.dueDate = admin.firestore.Timestamp.fromDate(dueDate);
      }
    } else {
      // All expenses are completed
      transaction.status = 'completed';
      transaction.completedDate = admin.firestore.Timestamp.fromDate(date);
    }
    
    transactions.push(transaction);
  }
  
  // Add some specific test cases for receivables
  const testReceivables = [
    {
      userId,
      type: 'income',
      category: 'Sales Revenue',
      amount: 150000,
      description: 'Large order payment - Invoice #INV9001',
      clientId: Array.from(clientMap.values())[0],
      clientName: Array.from(clientMap.keys())[0],
      status: 'overdue',
      dueDate: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 95 * 24 * 60 * 60 * 1000)), // 95 days overdue
      createdAt: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000)),
    },
    {
      userId,
      type: 'income',
      category: 'Service Revenue',
      amount: 75000,
      description: 'Consulting services - Invoice #INV9002',
      clientId: Array.from(clientMap.values())[1],
      clientName: Array.from(clientMap.keys())[1],
      status: 'overdue',
      dueDate: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 65 * 24 * 60 * 60 * 1000)), // 65 days overdue
      createdAt: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 80 * 24 * 60 * 60 * 1000)),
    },
    {
      userId,
      type: 'income',
      category: 'Product Sales',
      amount: 45000,
      description: 'Product delivery - Invoice #INV9003',
      clientId: Array.from(clientMap.values())[2],
      clientName: Array.from(clientMap.keys())[2],
      status: 'overdue',
      dueDate: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000)), // 35 days overdue
      createdAt: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 50 * 24 * 60 * 60 * 1000)),
    },
    {
      userId,
      type: 'income',
      category: 'Contract Payment',
      amount: 120000,
      description: 'Annual contract - Invoice #INV9004',
      clientId: Array.from(clientMap.values())[3],
      clientName: Array.from(clientMap.keys())[3],
      status: 'pending',
      dueDate: admin.firestore.Timestamp.fromDate(new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000)), // Due in 5 days
      createdAt: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000)),
    },
    {
      userId,
      type: 'income',
      category: 'Sales Revenue',
      amount: 85000,
      description: 'Bulk order - Invoice #INV9005',
      clientId: Array.from(clientMap.values())[4],
      clientName: Array.from(clientMap.keys())[4],
      status: 'pending',
      dueDate: admin.firestore.Timestamp.fromDate(new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000)), // Due in 15 days
      createdAt: admin.firestore.Timestamp.fromDate(new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)),
    },
  ];
  
  transactions.push(...testReceivables);
  
  // Batch write transactions
  const batch = db.batch();
  let count = 0;
  
  for (const transaction of transactions) {
    const transactionRef = db.collection('transactions').doc();
    batch.set(transactionRef, transaction);
    count++;
    
    // Firestore batch limit is 500
    if (count % 450 === 0) {
      await batch.commit();
      console.log(`Committed ${count} transactions...`);
    }
  }
  
  await batch.commit();
  console.log(`Total transactions seeded: ${transactions.length}`);
}

async function updateClientReceivables(userId: string, clientMap: Map<string, string>): Promise<void> {
  console.log('Updating client receivables totals...');
  
  for (const [clientName, clientId] of clientMap) {
    const snapshot = await db
      .collection('transactions')
      .where('userId', '==', userId)
      .where('clientId', '==', clientId)
      .where('type', '==', 'income')
      .where('status', 'in', ['pending', 'overdue'])
      .get();
    
    let totalReceivables = 0;
    let lastTransactionDate: admin.firestore.Timestamp | undefined;
    
    snapshot.forEach(doc => {
      const data = doc.data();
      totalReceivables += data.amount;
      if (!lastTransactionDate || data.createdAt.toMillis() > lastTransactionDate.toMillis()) {
        lastTransactionDate = data.createdAt;
      }
    });
    
    await db.collection('clients').doc(clientId).update({
      totalReceivables,
      lastTransactionDate: lastTransactionDate || admin.firestore.Timestamp.now(),
    });
    
    console.log(`Updated ${clientName}: ₹${totalReceivables} receivables`);
  }
}

async function printSummary(userId: string): Promise<void> {
  console.log('\n' + '='.repeat(60));
  console.log('DATA SEEDING SUMMARY');
  console.log('='.repeat(60));
  
  // Count transactions
  const allTx = await db.collection('transactions').where('userId', '==', userId).get();
  const incomeTx = allTx.docs.filter(d => d.data().type === 'income');
  const expenseTx = allTx.docs.filter(d => d.data().type === 'expense');
  
  console.log(`\nTotal Transactions: ${allTx.size}`);
  console.log(`  - Income: ${incomeTx.length}`);
  console.log(`  - Expenses: ${expenseTx.length}`);
  
  // Calculate totals
  let totalIncome = 0;
  let totalExpense = 0;
  let completedIncome = 0;
  let pendingReceivables = 0;
  let overdueReceivables = 0;
  
  allTx.forEach(doc => {
    const data = doc.data();
    if (data.type === 'income') {
      totalIncome += data.amount;
      if (data.status === 'completed') {
        completedIncome += data.amount;
      } else if (data.status === 'pending') {
        pendingReceivables += data.amount;
      } else if (data.status === 'overdue') {
        overdueReceivables += data.amount;
      }
    } else {
      totalExpense += data.amount;
    }
  });
  
  console.log(`\nFinancial Summary:`);
  console.log(`  Total Income: ₹${totalIncome.toLocaleString('en-IN')}`);
  console.log(`  Total Expenses: ₹${totalExpense.toLocaleString('en-IN')}`);
  console.log(`  Net Cashflow: ₹${(totalIncome - totalExpense).toLocaleString('en-IN')}`);
  console.log(`  Completed Income: ₹${completedIncome.toLocaleString('en-IN')}`);
  console.log(`  Pending Receivables: ₹${pendingReceivables.toLocaleString('en-IN')}`);
  console.log(`  Overdue Receivables: ₹${overdueReceivables.toLocaleString('en-IN')}`);
  
  // Count clients
  const clients = await db.collection('clients').where('userId', '==', userId).get();
  console.log(`\nTotal Clients: ${clients.size}`);
  
  console.log('\n' + '='.repeat(60));
  console.log('Test user credentials:');
  console.log('  Email: test@finweave.com');
  console.log('  Password: test123456');
  console.log('='.repeat(60) + '\n');
}

async function main() {
  try {
    console.log('Starting data seeding...\n');
    
    // Create or get test user
    const userId = await createTestUser();
    
    // Clear existing data
    console.log('\nClearing existing test data...');
    const existingTx = await db.collection('transactions').where('userId', '==', userId).get();
    const existingClients = await db.collection('clients').where('userId', '==', userId).get();
    
    const deleteBatch = db.batch();
    existingTx.forEach(doc => deleteBatch.delete(doc.ref));
    existingClients.forEach(doc => deleteBatch.delete(doc.ref));
    await deleteBatch.commit();
    console.log(`Deleted ${existingTx.size} transactions and ${existingClients.size} clients`);
    
    // Seed new data
    const clientMap = await seedClients(userId);
    await seedTransactions(userId, clientMap);
    await updateClientReceivables(userId, clientMap);
    
    // Print summary
    await printSummary(userId);
    
    console.log('✅ Data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

main();
