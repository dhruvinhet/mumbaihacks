/**
 * Database Seeding Script for FinWeave
 * This script populates Firestore with sample data for testing and development
 * 
 * Run with: npx ts-node scripts/seed-database.ts
 * Or: npx tsx scripts/seed-database.ts
 */

import { initializeApp, cert, ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore';

// Initialize Firebase Admin with service account
// For now, we'll use application default credentials
initializeApp({
  projectId: 'finweave-fde77',
});

const db = getFirestore();

// Sample user ID (you can replace this with an actual user ID after authentication)
const DEMO_USER_ID = 'demo-user-001';

interface SeedData {
  businesses: any[];
  bankAccounts: any[];
  gstData: any[];
  transactions: any[];
  clients: any[];
  alerts: any[];
  subsidies: any[];
  financialSummary: any;
}

const seedData: SeedData = {
  // Business Data
  businesses: [
    {
      userId: DEMO_USER_ID,
      udyamNumber: 'UDYAM-MH-01-0012345',
      businessName: 'Precision Engineering Works',
      businessType: 'Micro',
      sector: 'Manufacturing',
      registrationDate: '2020-05-15',
      address: {
        street: '42, Industrial Area, MIDC',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411019',
      },
    },
  ],

  // Bank Accounts
  bankAccounts: [
    {
      userId: DEMO_USER_ID,
      bankName: 'State Bank of India',
      accountNumber: 'XXXX1234',
      ifscCode: 'SBIN0001234',
      accountType: 'current',
      isLinked: true,
      currentBalance: 485000,
    },
    {
      userId: DEMO_USER_ID,
      bankName: 'HDFC Bank',
      accountNumber: 'XXXX5678',
      ifscCode: 'HDFC0001234',
      accountType: 'savings',
      isLinked: true,
      currentBalance: 125000,
    },
  ],

  // GST Data
  gstData: [
    {
      userId: DEMO_USER_ID,
      gstin: '27AABCP1234E1ZP',
      legalName: 'Precision Engineering Works',
      tradeName: 'PEW Industries',
      registrationDate: '2017-07-01',
      lastFilingDate: '2025-10-20',
      filingStatus: 'filed',
      monthlyReturns: [
        {
          month: 'October',
          year: 2025,
          totalSales: 850000,
          totalPurchases: 320000,
          taxCollected: 153000,
          taxPaid: 57600,
          netTax: 95400,
          filedOn: '2025-10-20',
        },
        {
          month: 'September',
          year: 2025,
          totalSales: 780000,
          totalPurchases: 290000,
          taxCollected: 140400,
          taxPaid: 52200,
          netTax: 88200,
          filedOn: '2025-09-18',
        },
        {
          month: 'August',
          year: 2025,
          totalSales: 920000,
          totalPurchases: 350000,
          taxCollected: 165600,
          taxPaid: 63000,
          netTax: 102600,
          filedOn: '2025-08-19',
        },
      ],
    },
  ],

  // Transactions
  transactions: [
    // Income transactions
    {
      userId: DEMO_USER_ID,
      type: 'income',
      category: 'Sales',
      amount: 250000,
      description: 'Invoice #INV-2025-1201 - Machine Parts Supply',
      clientName: 'ABC Corporation',
      clientId: 'client-001',
      status: 'completed',
      createdAt: new Date('2025-11-28'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'income',
      category: 'Sales',
      amount: 185000,
      description: 'Invoice #INV-2025-1200 - Custom Fabrication Work',
      clientName: 'XYZ Limited',
      clientId: 'client-002',
      status: 'pending',
      dueDate: new Date('2025-12-15'),
      createdAt: new Date('2025-11-27'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'income',
      category: 'Sales',
      amount: 320000,
      description: 'Invoice #INV-2025-1195 - Industrial Equipment',
      clientName: 'DEF Industries',
      clientId: 'client-003',
      status: 'completed',
      createdAt: new Date('2025-11-25'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'income',
      category: 'Sales',
      amount: 95000,
      description: 'Invoice #INV-2025-1190 - Spare Parts Order',
      clientName: 'PQR Traders',
      clientId: 'client-004',
      status: 'overdue',
      dueDate: new Date('2025-11-20'),
      createdAt: new Date('2025-11-15'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'income',
      category: 'Sales',
      amount: 175000,
      description: 'Invoice #INV-2025-1185 - Manufacturing Services',
      clientName: 'GHI Enterprises',
      clientId: 'client-005',
      status: 'pending',
      dueDate: new Date('2025-12-10'),
      createdAt: new Date('2025-11-20'),
    },
    // Expense transactions
    {
      userId: DEMO_USER_ID,
      type: 'expense',
      category: 'Raw Materials',
      amount: 125000,
      description: 'Steel and Iron Materials - Tata Steel',
      status: 'completed',
      createdAt: new Date('2025-11-26'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'expense',
      category: 'Utilities',
      amount: 28500,
      description: 'Electricity Bill - November 2025',
      status: 'completed',
      createdAt: new Date('2025-11-25'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'expense',
      category: 'Salaries',
      amount: 180000,
      description: 'Employee Salaries - November 2025',
      status: 'completed',
      createdAt: new Date('2025-11-30'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'expense',
      category: 'Equipment',
      amount: 75000,
      description: 'CNC Machine Maintenance',
      status: 'completed',
      createdAt: new Date('2025-11-22'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'expense',
      category: 'Transport',
      amount: 18000,
      description: 'Logistics & Transportation',
      status: 'completed',
      createdAt: new Date('2025-11-24'),
    },
    {
      userId: DEMO_USER_ID,
      type: 'expense',
      category: 'Raw Materials',
      amount: 45000,
      description: 'Aluminum Sheets - Metal World',
      status: 'pending',
      dueDate: new Date('2025-12-05'),
      createdAt: new Date('2025-11-28'),
    },
  ],

  // Clients
  clients: [
    {
      userId: DEMO_USER_ID,
      name: 'ABC Corporation',
      phone: '9876543210',
      email: 'accounts@abccorp.com',
      address: '123 Business Park, Andheri East, Mumbai 400069',
      totalReceivables: 0,
    },
    {
      userId: DEMO_USER_ID,
      name: 'XYZ Limited',
      phone: '9876543211',
      email: 'finance@xyzltd.com',
      address: '45 Industrial Estate, Thane 400601',
      totalReceivables: 185000,
    },
    {
      userId: DEMO_USER_ID,
      name: 'DEF Industries',
      phone: '9876543212',
      email: 'procurement@defindustries.in',
      address: '78 MIDC, Nashik 422010',
      totalReceivables: 0,
    },
    {
      userId: DEMO_USER_ID,
      name: 'PQR Traders',
      phone: '9876543213',
      email: 'info@pqrtraders.com',
      address: '12 Market Yard, Pune 411001',
      totalReceivables: 95000,
    },
    {
      userId: DEMO_USER_ID,
      name: 'GHI Enterprises',
      phone: '9876543214',
      email: 'accounts@ghient.com',
      address: '56 Commerce Centre, Nagpur 440001',
      totalReceivables: 175000,
    },
    {
      userId: DEMO_USER_ID,
      name: 'JKL Manufacturing',
      phone: '9876543215',
      email: 'orders@jklmfg.in',
      address: '89 Factory Lane, Aurangabad 431001',
      totalReceivables: 0,
    },
  ],

  // Alerts
  alerts: [
    {
      userId: DEMO_USER_ID,
      type: 'subsidy',
      title: 'Capital Subsidy Available! 🎉',
      message: 'Your Manufacturing business in Maharashtra qualifies for the Credit Linked Capital Subsidy Scheme (CLCSS). You could receive up to ₹15 lakhs for technology upgradation. Apply before March 31, 2025.',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      actionType: 'apply_subsidy',
    },
    {
      userId: DEMO_USER_ID,
      type: 'payment_due',
      title: 'Payment Overdue - PQR Traders',
      message: 'Payment of ₹95,000 from PQR Traders is 8 days overdue. Would you like to send a WhatsApp reminder?',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      actionType: 'send_reminder',
      relatedEntityId: 'client-004',
    },
    {
      userId: DEMO_USER_ID,
      type: 'cashflow_warning',
      title: 'Cash Flow Alert',
      message: 'Based on your upcoming expenses (₹4,26,500) and pending receivables (₹4,55,000), your cash position next week might be tight. Consider following up on pending payments.',
      priority: 'medium',
      isRead: false,
      actionRequired: false,
    },
    {
      userId: DEMO_USER_ID,
      type: 'gst_reminder',
      title: 'GST Filing Reminder',
      message: 'GSTR-3B for November 2025 is due on December 20th. Your estimated tax liability is ₹98,000. Ensure all invoices are recorded before filing.',
      priority: 'medium',
      isRead: false,
      actionRequired: true,
      actionType: 'file_gst',
    },
    {
      userId: DEMO_USER_ID,
      type: 'insight',
      title: 'Revenue Insight 📊',
      message: 'Your November revenue is up 12% compared to October! Top performing category: Industrial Equipment (₹3,20,000). Keep up the good work!',
      priority: 'low',
      isRead: true,
      actionRequired: false,
    },
    {
      userId: DEMO_USER_ID,
      type: 'payment_due',
      title: 'Payment Reminder - XYZ Limited',
      message: 'Payment of ₹1,85,000 from XYZ Limited is due in 17 days. Mark your calendar for December 15th.',
      priority: 'low',
      isRead: true,
      actionRequired: false,
    },
    {
      userId: DEMO_USER_ID,
      type: 'subsidy',
      title: 'New Scheme: PMEGP Benefits',
      message: 'The PMEGP scheme offers margin money subsidy up to ₹25 lakhs for manufacturing units. Your business may qualify. Check eligibility.',
      priority: 'medium',
      isRead: false,
      actionRequired: true,
      actionType: 'apply_subsidy',
    },
  ],

  // Subsidies (global data, not user-specific)
  subsidies: [
    {
      name: 'Credit Linked Capital Subsidy Scheme (CLCSS)',
      description: 'Capital subsidy of 15% for technology upgradation in MSMEs. Maximum subsidy ceiling is ₹15 lakhs for plant & machinery.',
      eligibleSectors: ['Manufacturing', 'Food Processing', 'Textiles', 'Engineering', 'Electronics'],
      eligibleStates: ['All India'],
      maxAmount: 1500000,
      applicationDeadline: '2025-03-31',
      documentRequired: ['Udyam Registration Certificate', 'GST Certificate', 'Bank Statement (6 months)', 'Project Report', 'Quotations for machinery'],
      applicationLink: 'https://msme.gov.in/clcss',
      isActive: true,
    },
    {
      name: 'Maharashtra State MSME Subsidy',
      description: 'Capital investment subsidy ranging from 10-25% for plant and machinery in priority sectors. Additional incentives for women entrepreneurs.',
      eligibleSectors: ['Manufacturing', 'Engineering', 'Electronics', 'IT', 'Biotechnology'],
      eligibleStates: ['Maharashtra'],
      maxAmount: 2500000,
      applicationDeadline: '2025-06-30',
      documentRequired: ['Udyam Registration Certificate', 'GST Certificate', 'Land Documents', 'Incorporation Certificate', 'Environmental Clearance'],
      applicationLink: 'https://mahaindustry.gov.in',
      isActive: true,
    },
    {
      name: 'PMEGP Loan Subsidy',
      description: 'Prime Minister Employment Generation Programme offers margin money subsidy for new manufacturing enterprises. General category gets 15-25% subsidy on project cost.',
      eligibleSectors: ['Manufacturing', 'Services', 'Food Processing', 'Handicrafts', 'Agro-based'],
      eligibleStates: ['All India'],
      maxAmount: 2500000,
      applicationDeadline: '2025-12-31',
      documentRequired: ['Aadhar Card', 'Bank Account', 'Project Proposal', 'Educational Certificates', 'Caste Certificate (if applicable)'],
      applicationLink: 'https://www.kviconline.gov.in/pmegpeportal',
      isActive: true,
    },
    {
      name: 'Emergency Credit Line Guarantee Scheme (ECLGS)',
      description: 'Provides 100% guarantee coverage to banks/FIs for collateral-free automatic additional credit to eligible MSMEs.',
      eligibleSectors: ['Manufacturing', 'Services', 'Trading', 'Retail'],
      eligibleStates: ['All India'],
      maxAmount: 5000000,
      applicationDeadline: '2025-03-31',
      documentRequired: ['Existing Loan Account', 'GST Returns', 'KYC Documents', 'Business Proof'],
      applicationLink: 'https://www.sidbiudyamimitra.in',
      isActive: true,
    },
    {
      name: 'TReDS Platform Interest Subvention',
      description: 'Interest subvention of 2% on invoice discounting through TReDS platform for MSMEs registered on GeM portal.',
      eligibleSectors: ['Manufacturing', 'Services', 'Trading'],
      eligibleStates: ['All India'],
      maxAmount: 1000000,
      applicationDeadline: '2025-09-30',
      documentRequired: ['Udyam Registration', 'GeM Registration', 'GST Certificate', 'Bank Account Details'],
      applicationLink: 'https://gem.gov.in',
      isActive: true,
    },
  ],

  // Financial Summary
  financialSummary: {
    userId: DEMO_USER_ID,
    currentBalance: 610000,
    monthlyIncome: 1025000,
    monthlyExpenses: 471500,
    totalReceivables: 455000,
    totalPayables: 45000,
    projectedCashflow: 508500,
  },
};

async function seedDatabase() {
  console.log('🌱 Starting database seed...\n');

  try {
    // Seed Businesses
    console.log('📦 Seeding businesses...');
    for (const business of seedData.businesses) {
      const docRef = db.collection('businesses').doc();
      await docRef.set({
        ...business,
        id: docRef.id,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      console.log(`   ✓ Created business: ${business.businessName}`);
    }

    // Seed Bank Accounts
    console.log('\n🏦 Seeding bank accounts...');
    for (const account of seedData.bankAccounts) {
      const docRef = db.collection('bankAccounts').doc();
      await docRef.set({
        ...account,
        id: docRef.id,
        lastUpdated: FieldValue.serverTimestamp(),
        createdAt: FieldValue.serverTimestamp(),
      });
      console.log(`   ✓ Created bank account: ${account.bankName} (${account.accountNumber})`);
    }

    // Seed GST Data
    console.log('\n📋 Seeding GST data...');
    for (const gst of seedData.gstData) {
      const docRef = db.collection('gstData').doc();
      await docRef.set({
        ...gst,
        id: docRef.id,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      console.log(`   ✓ Created GST record: ${gst.gstin}`);
    }

    // Seed Transactions
    console.log('\n💰 Seeding transactions...');
    for (const transaction of seedData.transactions) {
      const docRef = db.collection('transactions').doc();
      await docRef.set({
        ...transaction,
        id: docRef.id,
        createdAt: Timestamp.fromDate(transaction.createdAt),
        dueDate: transaction.dueDate ? Timestamp.fromDate(transaction.dueDate) : null,
      });
      console.log(`   ✓ Created transaction: ${transaction.description.substring(0, 40)}...`);
    }

    // Seed Clients
    console.log('\n👥 Seeding clients...');
    for (const client of seedData.clients) {
      const docRef = db.collection('clients').doc();
      await docRef.set({
        ...client,
        id: docRef.id,
        createdAt: FieldValue.serverTimestamp(),
      });
      console.log(`   ✓ Created client: ${client.name}`);
    }

    // Seed Alerts
    console.log('\n🔔 Seeding alerts...');
    for (const alert of seedData.alerts) {
      const docRef = db.collection('alerts').doc();
      await docRef.set({
        ...alert,
        id: docRef.id,
        createdAt: FieldValue.serverTimestamp(),
      });
      console.log(`   ✓ Created alert: ${alert.title.substring(0, 40)}...`);
    }

    // Seed Subsidies
    console.log('\n🎁 Seeding subsidies...');
    for (const subsidy of seedData.subsidies) {
      const docRef = db.collection('subsidies').doc();
      await docRef.set({
        ...subsidy,
        id: docRef.id,
      });
      console.log(`   ✓ Created subsidy: ${subsidy.name}`);
    }

    // Seed Financial Summary
    console.log('\n📊 Seeding financial summary...');
    await db.collection('financialSummaries').doc(DEMO_USER_ID).set({
      ...seedData.financialSummary,
      lastUpdated: FieldValue.serverTimestamp(),
    });
    console.log(`   ✓ Created financial summary for user: ${DEMO_USER_ID}`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📝 Summary:');
    console.log(`   - ${seedData.businesses.length} business(es)`);
    console.log(`   - ${seedData.bankAccounts.length} bank account(s)`);
    console.log(`   - ${seedData.gstData.length} GST record(s)`);
    console.log(`   - ${seedData.transactions.length} transaction(s)`);
    console.log(`   - ${seedData.clients.length} client(s)`);
    console.log(`   - ${seedData.alerts.length} alert(s)`);
    console.log(`   - ${seedData.subsidies.length} subsidy(ies)`);
    console.log(`   - 1 financial summary`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run the seeding
seedDatabase()
  .then(() => {
    console.log('\n🎉 All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Seeding failed:', error);
    process.exit(1);
  });
