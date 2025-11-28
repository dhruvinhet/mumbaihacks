/**
 * Database Seeding Utilities for FinWeave
 * This can be called from the browser console or from a component
 */

import { 
  collection, 
  doc, 
  setDoc, 
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export interface SeedOptions {
  userId: string;
  clearExisting?: boolean;
}

export async function seedAllData(userId: string) {
  console.log('🌱 Starting database seed for user:', userId);
  
  try {
    await seedBusinessData(userId);
    await seedBankAccounts(userId);
    await seedGSTData(userId);
    await seedTransactions(userId);
    await seedClients(userId);
    await seedAlerts(userId);
    await seedSubsidies();
    await seedFinancialSummary(userId);
    
    console.log('✅ Database seeding completed successfully!');
    return { success: true, message: 'All data seeded successfully!' };
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

export async function seedBusinessData(userId: string) {
  const businessData = {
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
  };

  const docRef = doc(collection(db, 'businesses'));
  await setDoc(docRef, {
    ...businessData,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  console.log('📦 Seeded business data');
}

export async function seedBankAccounts(userId: string) {
  const accounts = [
    {
      bankName: 'State Bank of India',
      accountNumber: 'XXXX1234',
      ifscCode: 'SBIN0001234',
      accountType: 'current' as const,
      isLinked: true,
      currentBalance: 485000,
    },
    {
      bankName: 'HDFC Bank',
      accountNumber: 'XXXX5678',
      ifscCode: 'HDFC0001234',
      accountType: 'savings' as const,
      isLinked: true,
      currentBalance: 125000,
    },
  ];

  for (const account of accounts) {
    const docRef = doc(collection(db, 'bankAccounts'));
    await setDoc(docRef, {
      ...account,
      id: docRef.id,
      userId,
      lastUpdated: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  }
  console.log('🏦 Seeded bank accounts');
}

export async function seedGSTData(userId: string) {
  const gstData = {
    gstin: '27AABCP1234E1ZP',
    legalName: 'Precision Engineering Works',
    tradeName: 'PEW Industries',
    registrationDate: '2017-07-01',
    lastFilingDate: '2025-10-20',
    filingStatus: 'filed' as const,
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
  };

  const docRef = doc(collection(db, 'gstData'));
  await setDoc(docRef, {
    ...gstData,
    id: docRef.id,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  console.log('📋 Seeded GST data');
}

export async function seedTransactions(userId: string) {
  const transactions = [
    // ===== OCTOBER 2025 TRANSACTIONS =====
    // Income - On time payments
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 280000,
      description: 'Invoice #INV-2025-1150 - Industrial Parts',
      clientName: 'ABC Corporation',
      clientId: 'client-001',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-10-20')),
      completedDate: Timestamp.fromDate(new Date('2025-10-18')),
      createdAt: Timestamp.fromDate(new Date('2025-10-05')),
    },
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 195000,
      description: 'Invoice #INV-2025-1151 - Custom Manufacturing',
      clientName: 'XYZ Limited',
      clientId: 'client-002',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-10-25')),
      completedDate: Timestamp.fromDate(new Date('2025-10-24')),
      createdAt: Timestamp.fromDate(new Date('2025-10-08')),
    },
    // Income - Late payment (2 days)
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 150000,
      description: 'Invoice #INV-2025-1152 - Equipment Supply',
      clientName: 'DEF Industries',
      clientId: 'client-003',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-10-15')),
      completedDate: Timestamp.fromDate(new Date('2025-10-17')),
      createdAt: Timestamp.fromDate(new Date('2025-10-01')),
    },
    // Expenses - On time
    {
      type: 'expense' as const,
      category: 'Raw Materials',
      amount: 120000,
      description: 'Steel Purchase - Tata Steel',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-10-10')),
      completedDate: Timestamp.fromDate(new Date('2025-10-09')),
      createdAt: Timestamp.fromDate(new Date('2025-10-03')),
    },
    {
      type: 'expense' as const,
      category: 'Utilities',
      amount: 25000,
      description: 'Electricity Bill - October 2025',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-10-30')),
      completedDate: Timestamp.fromDate(new Date('2025-10-28')),
      createdAt: Timestamp.fromDate(new Date('2025-10-20')),
    },
    {
      type: 'expense' as const,
      category: 'Salaries',
      amount: 175000,
      description: 'Employee Salaries - October 2025',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-10-31')),
      completedDate: Timestamp.fromDate(new Date('2025-10-30')),
      createdAt: Timestamp.fromDate(new Date('2025-10-25')),
    },

    // ===== NOVEMBER 2025 TRANSACTIONS =====
    // Income - Mixed payment patterns
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 250000,
      description: 'Invoice #INV-2025-1201 - Machine Parts Supply',
      clientName: 'ABC Corporation',
      clientId: 'client-001',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-20')),
      completedDate: Timestamp.fromDate(new Date('2025-11-19')),
      createdAt: Timestamp.fromDate(new Date('2025-11-05')),
    },
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 185000,
      description: 'Invoice #INV-2025-1200 - Custom Fabrication Work',
      clientName: 'XYZ Limited',
      clientId: 'client-002',
      status: 'pending' as const,
      dueDate: Timestamp.fromDate(new Date('2025-12-15')),
      createdAt: Timestamp.fromDate(new Date('2025-11-27')),
    },
    // Income - Late payment (5 days)
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 320000,
      description: 'Invoice #INV-2025-1195 - Industrial Equipment',
      clientName: 'DEF Industries',
      clientId: 'client-003',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-20')),
      completedDate: Timestamp.fromDate(new Date('2025-11-25')),
      createdAt: Timestamp.fromDate(new Date('2025-11-05')),
    },
    // Income - Overdue (9 days late)
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 95000,
      description: 'Invoice #INV-2025-1190 - Spare Parts Order',
      clientName: 'PQR Traders',
      clientId: 'client-004',
      status: 'overdue' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-20')),
      createdAt: Timestamp.fromDate(new Date('2025-11-15')),
    },
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 175000,
      description: 'Invoice #INV-2025-1185 - Manufacturing Services',
      clientName: 'GHI Enterprises',
      clientId: 'client-005',
      status: 'pending' as const,
      dueDate: Timestamp.fromDate(new Date('2025-12-10')),
      createdAt: Timestamp.fromDate(new Date('2025-11-20')),
    },
    // Expenses - On time
    {
      type: 'expense' as const,
      category: 'Raw Materials',
      amount: 125000,
      description: 'Steel and Iron Materials - Tata Steel',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-28')),
      completedDate: Timestamp.fromDate(new Date('2025-11-26')),
      createdAt: Timestamp.fromDate(new Date('2025-11-20')),
    },
    {
      type: 'expense' as const,
      category: 'Utilities',
      amount: 28500,
      description: 'Electricity Bill - November 2025',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-30')),
      completedDate: Timestamp.fromDate(new Date('2025-11-25')),
      createdAt: Timestamp.fromDate(new Date('2025-11-22')),
    },
    // Expense - Late payment (3 days)
    {
      type: 'expense' as const,
      category: 'Salaries',
      amount: 180000,
      description: 'Employee Salaries - November 2025',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-30')),
      completedDate: Timestamp.fromDate(new Date('2025-12-03')),
      createdAt: Timestamp.fromDate(new Date('2025-11-25')),
    },
    {
      type: 'expense' as const,
      category: 'Equipment',
      amount: 75000,
      description: 'CNC Machine Maintenance',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-25')),
      completedDate: Timestamp.fromDate(new Date('2025-11-22')),
      createdAt: Timestamp.fromDate(new Date('2025-11-18')),
    },
    {
      type: 'expense' as const,
      category: 'Transport',
      amount: 18000,
      description: 'Logistics & Transportation',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-11-26')),
      completedDate: Timestamp.fromDate(new Date('2025-11-24')),
      createdAt: Timestamp.fromDate(new Date('2025-11-20')),
    },
    {
      type: 'expense' as const,
      category: 'Raw Materials',
      amount: 45000,
      description: 'Aluminum Sheets - Metal World',
      status: 'pending' as const,
      dueDate: Timestamp.fromDate(new Date('2025-12-05')),
      createdAt: Timestamp.fromDate(new Date('2025-11-28')),
    },

    // ===== SEPTEMBER 2025 TRANSACTIONS (for historical data) =====
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 230000,
      description: 'Invoice #INV-2025-1145 - Precision Parts',
      clientName: 'ABC Corporation',
      clientId: 'client-001',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-09-25')),
      completedDate: Timestamp.fromDate(new Date('2025-09-23')),
      createdAt: Timestamp.fromDate(new Date('2025-09-10')),
    },
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 165000,
      description: 'Invoice #INV-2025-1140 - Welding Services',
      clientName: 'XYZ Limited',
      clientId: 'client-002',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-09-20')),
      completedDate: Timestamp.fromDate(new Date('2025-09-28')), // 8 days late
      createdAt: Timestamp.fromDate(new Date('2025-09-05')),
    },
    {
      type: 'expense' as const,
      category: 'Raw Materials',
      amount: 110000,
      description: 'Metal Sheets Purchase',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-09-15')),
      completedDate: Timestamp.fromDate(new Date('2025-09-14')),
      createdAt: Timestamp.fromDate(new Date('2025-09-08')),
    },
    {
      type: 'expense' as const,
      category: 'Salaries',
      amount: 175000,
      description: 'Employee Salaries - September 2025',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-09-30')),
      completedDate: Timestamp.fromDate(new Date('2025-09-29')),
      createdAt: Timestamp.fromDate(new Date('2025-09-25')),
    },

    // ===== AUGUST 2025 TRANSACTIONS =====
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 290000,
      description: 'Invoice #INV-2025-1120 - Large Order',
      clientName: 'DEF Industries',
      clientId: 'client-003',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-08-30')),
      completedDate: Timestamp.fromDate(new Date('2025-08-28')),
      createdAt: Timestamp.fromDate(new Date('2025-08-15')),
    },
    {
      type: 'income' as const,
      category: 'Sales',
      amount: 125000,
      description: 'Invoice #INV-2025-1115 - Maintenance Contract',
      clientName: 'PQR Traders',
      clientId: 'client-004',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-08-25')),
      completedDate: Timestamp.fromDate(new Date('2025-09-01')), // 7 days late
      createdAt: Timestamp.fromDate(new Date('2025-08-10')),
    },
    {
      type: 'expense' as const,
      category: 'Raw Materials',
      amount: 135000,
      description: 'Copper and Brass Materials',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-08-20')),
      completedDate: Timestamp.fromDate(new Date('2025-08-19')),
      createdAt: Timestamp.fromDate(new Date('2025-08-12')),
    },
    {
      type: 'expense' as const,
      category: 'Equipment',
      amount: 85000,
      description: 'Tool Purchase and Calibration',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-08-28')),
      completedDate: Timestamp.fromDate(new Date('2025-08-27')),
      createdAt: Timestamp.fromDate(new Date('2025-08-20')),
    },
    {
      type: 'expense' as const,
      category: 'Salaries',
      amount: 170000,
      description: 'Employee Salaries - August 2025',
      status: 'completed' as const,
      dueDate: Timestamp.fromDate(new Date('2025-08-31')),
      completedDate: Timestamp.fromDate(new Date('2025-08-30')),
      createdAt: Timestamp.fromDate(new Date('2025-08-25')),
    },
  ];

  for (const transaction of transactions) {
    const docRef = doc(collection(db, 'transactions'));
    await setDoc(docRef, {
      ...transaction,
      id: docRef.id,
      userId,
    });
  }
  console.log('💰 Seeded transactions');
}

export async function seedClients(userId: string) {
  const clients = [
    {
      name: 'ABC Corporation',
      phone: '9876543210',
      email: 'accounts@abccorp.com',
      address: '123 Business Park, Andheri East, Mumbai 400069',
      totalReceivables: 0,
    },
    {
      name: 'XYZ Limited',
      phone: '9876543211',
      email: 'finance@xyzltd.com',
      address: '45 Industrial Estate, Thane 400601',
      totalReceivables: 185000,
    },
    {
      name: 'DEF Industries',
      phone: '9876543212',
      email: 'procurement@defindustries.in',
      address: '78 MIDC, Nashik 422010',
      totalReceivables: 0,
    },
    {
      name: 'PQR Traders',
      phone: '9876543213',
      email: 'info@pqrtraders.com',
      address: '12 Market Yard, Pune 411001',
      totalReceivables: 95000,
    },
    {
      name: 'GHI Enterprises',
      phone: '9876543214',
      email: 'accounts@ghient.com',
      address: '56 Commerce Centre, Nagpur 440001',
      totalReceivables: 175000,
    },
    {
      name: 'JKL Manufacturing',
      phone: '9876543215',
      email: 'orders@jklmfg.in',
      address: '89 Factory Lane, Aurangabad 431001',
      totalReceivables: 0,
    },
  ];

  for (const client of clients) {
    const docRef = doc(collection(db, 'clients'));
    await setDoc(docRef, {
      ...client,
      id: docRef.id,
      userId,
      createdAt: serverTimestamp(),
    });
  }
  console.log('👥 Seeded clients');
}

export async function seedAlerts(userId: string) {
  const alerts = [
    {
      type: 'subsidy' as const,
      title: 'Capital Subsidy Available! 🎉',
      message: 'Your Manufacturing business in Maharashtra qualifies for the Credit Linked Capital Subsidy Scheme (CLCSS). You could receive up to ₹15 lakhs for technology upgradation. Apply before March 31, 2025.',
      priority: 'high' as const,
      isRead: false,
      actionRequired: true,
      actionType: 'apply_subsidy' as const,
    },
    {
      type: 'payment_due' as const,
      title: 'Payment Overdue - PQR Traders',
      message: 'Payment of ₹95,000 from PQR Traders is 8 days overdue. Would you like to send a WhatsApp reminder?',
      priority: 'high' as const,
      isRead: false,
      actionRequired: true,
      actionType: 'send_reminder' as const,
      relatedEntityId: 'client-004',
    },
    {
      type: 'cashflow_warning' as const,
      title: 'Cash Flow Alert',
      message: 'Based on your upcoming expenses (₹4,26,500) and pending receivables (₹4,55,000), your cash position next week might be tight. Consider following up on pending payments.',
      priority: 'medium' as const,
      isRead: false,
      actionRequired: false,
    },
    {
      type: 'gst_reminder' as const,
      title: 'GST Filing Reminder',
      message: 'GSTR-3B for November 2025 is due on December 20th. Your estimated tax liability is ₹98,000. Ensure all invoices are recorded before filing.',
      priority: 'medium' as const,
      isRead: false,
      actionRequired: true,
      actionType: 'file_gst' as const,
    },
    {
      type: 'insight' as const,
      title: 'Revenue Insight 📊',
      message: 'Your November revenue is up 12% compared to October! Top performing category: Industrial Equipment (₹3,20,000). Keep up the good work!',
      priority: 'low' as const,
      isRead: true,
      actionRequired: false,
    },
    {
      type: 'payment_due' as const,
      title: 'Payment Reminder - XYZ Limited',
      message: 'Payment of ₹1,85,000 from XYZ Limited is due in 17 days. Mark your calendar for December 15th.',
      priority: 'low' as const,
      isRead: true,
      actionRequired: false,
    },
    {
      type: 'subsidy' as const,
      title: 'New Scheme: PMEGP Benefits',
      message: 'The PMEGP scheme offers margin money subsidy up to ₹25 lakhs for manufacturing units. Your business may qualify. Check eligibility.',
      priority: 'medium' as const,
      isRead: false,
      actionRequired: true,
      actionType: 'apply_subsidy' as const,
    },
  ];

  for (const alert of alerts) {
    const docRef = doc(collection(db, 'alerts'));
    await setDoc(docRef, {
      ...alert,
      id: docRef.id,
      userId,
      createdAt: serverTimestamp(),
    });
  }
  console.log('🔔 Seeded alerts');
}

export async function seedSubsidies() {
  const subsidies = [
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
  ];

  for (const subsidy of subsidies) {
    const docRef = doc(collection(db, 'subsidies'));
    await setDoc(docRef, {
      ...subsidy,
      id: docRef.id,
    });
  }
  console.log('🎁 Seeded subsidies');
}

export async function seedFinancialSummary(userId: string) {
  const summary = {
    userId,
    currentBalance: 610000,
    monthlyIncome: 1025000,
    monthlyExpenses: 471500,
    totalReceivables: 455000,
    totalPayables: 45000,
    projectedCashflow: 508500,
    lastUpdated: serverTimestamp(),
  };

  await setDoc(doc(db, 'financialSummaries', userId), summary);
  console.log('📊 Seeded financial summary');
}
