/**
 * Receivables Agent - Autonomous Accounts Receivable Monitoring
 * 
 * Features:
 * - Monitors all receivables continuously
 * - Analyzes aging buckets (0-30, 31-60, 61-90, 90+ days)
 * - Detects overdue payments proactively
 * - Tracks customer payment patterns
 * - Calculates DSO and collection efficiency
 * - Generates collection recommendations
 * - Analyzes cashflow impact
 */

import { db } from '../../firebase';
import { Timestamp } from 'firebase-admin/firestore';
import {
  ReceivablesAnalysis,
  ReceivablesAlert,
  AgingBucket,
  ReceivableDetail,
  ClientPaymentPattern,
} from '../types';
import {
  getDaysFromNow,
  getDaysBetween,
  formatDate,
  calculateAverage,
  calculateAlertSeverity,
  calculateHealthScore,
  calculateDSO,
  calculateCollectionProbability,
  formatCurrency,
  generateAlertId,
} from '../utils';
import { Transaction, Client } from '../../services/database';

// Default thresholds
const DEFAULT_THRESHOLDS = {
  criticalAmount: 100000, // ₹1L+
  highAmount: 50000, // ₹50K+
  agingWarningDays: 15,
  agingCriticalDays: 30,
  agingSevereDays: 60,
  collectionRiskThreshold: 70,
};

/**
 * Main Analysis Function
 */
export async function analyzeReceivables(userId: string): Promise<ReceivablesAnalysis> {
  // Fetch pending/overdue income transactions (these are receivables)
  const receivables = await fetchReceivables(userId);
  
  if (receivables.length === 0) {
    return createEmptyAnalysis();
  }
  
  // Fetch client data for payment pattern analysis
  const clients = await fetchClients(userId);
  const clientMap = new Map(clients.map((c) => [c.id, c]));
  
  // Analyze aging
  const agingBuckets = analyzeAging(receivables);
  
  // Calculate totals
  const totalOutstanding = receivables.reduce((sum, r) => sum + r.amount, 0);
  const totalOverdue = receivables
    .filter((r) => r.daysOverdue > 0)
    .reduce((sum, r) => sum + r.amount, 0);
  
  // Analyze client payment patterns
  const clientPatterns = analyzeClientPatterns(receivables, clients);
  
  // Calculate metrics
  const metrics = await calculateReceivablesMetrics(
    receivables,
    clientPatterns,
    totalOutstanding,
    userId
  );
  
  // Generate alerts
  const alerts = generateAlerts(userId, receivables, clientPatterns, agingBuckets);
  
  // Generate insights
  const insights = generateInsights(
    receivables,
    agingBuckets,
    clientPatterns,
    metrics
  );
  
  return {
    totalOutstanding,
    totalOverdue,
    overduePercentage: totalOutstanding > 0 ? (totalOverdue / totalOverdue) * 100 : 0,
    agingBuckets,
    highRiskClients: clientPatterns.filter((c) => c.riskScore > DEFAULT_THRESHOLDS.collectionRiskThreshold),
    averageCollectionPeriod: metrics.avgCollectionDays,
    dso: metrics.dso,
    collectionEfficiency: metrics.collectionEfficiency,
    alerts,
    insights,
    cashflowImpact: totalOverdue,
    analyzedAt: Timestamp.now(),
  };
}

/**
 * Fetch receivables (pending/overdue income transactions)
 */
async function fetchReceivables(userId: string): Promise<ReceivableDetail[]> {
  const snapshot = await db
    .collection('transactions')
    .where('userId', '==', userId)
    .where('type', '==', 'income')
    .where('status', 'in', ['pending', 'overdue'])
    .orderBy('dueDate', 'asc')
    .get();
  
  const receivables: ReceivableDetail[] = [];
  
  snapshot.forEach((doc) => {
    const data = doc.data();
    const dueDate = data.dueDate ? data.dueDate.toDate() : new Date();
    const daysOverdue = Math.max(0, getDaysBetween(dueDate, new Date()));
    
    const status: 'pending' | 'overdue' | 'critical' =
      daysOverdue >= DEFAULT_THRESHOLDS.agingSevereDays ? 'critical' :
      daysOverdue > 0 ? 'overdue' : 'pending';
    
    const priority = calculateAlertSeverity(
      data.amount,
      daysOverdue,
      {
        criticalAmount: DEFAULT_THRESHOLDS.criticalAmount,
        highAmount: DEFAULT_THRESHOLDS.highAmount,
        criticalDays: DEFAULT_THRESHOLDS.agingSevereDays,
        warningDays: DEFAULT_THRESHOLDS.agingWarningDays,
      }
    );
    
    receivables.push({
      id: doc.id,
      clientId: data.clientId || 'unknown',
      clientName: data.clientName || 'Unknown Client',
      invoiceNumber: data.description || doc.id.substring(0, 8),
      amount: data.amount,
      dueDate: formatDate(dueDate),
      daysOverdue,
      status,
      priority,
      collectionProbability: calculateCollectionProbability(daysOverdue),
      followUpCount: 0, // Would track this in a separate collection
    });
  });
  
  return receivables;
}

/**
 * Fetch clients
 */
async function fetchClients(userId: string): Promise<Client[]> {
  const snapshot = await db
    .collection('clients')
    .where('userId', '==', userId)
    .get();
  
  const clients: Client[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    clients.push({
      id: doc.id,
      userId: data.userId,
      name: data.name,
      phone: data.phone,
      email: data.email,
      address: data.address,
      totalReceivables: data.totalReceivables || 0,
      lastTransactionDate: data.lastTransactionDate,
      createdAt: data.createdAt,
    });
  });
  
  return clients;
}

/**
 * Analyze aging buckets
 */
function analyzeAging(receivables: ReceivableDetail[]): AgingBucket[] {
  const buckets: Record<'0-30' | '31-60' | '61-90' | '90+', ReceivableDetail[]> = {
    '0-30': [],
    '31-60': [],
    '61-90': [],
    '90+': [],
  };
  
  for (const receivable of receivables) {
    const days = receivable.daysOverdue;
    
    if (days <= 30) {
      buckets['0-30'].push(receivable);
    } else if (days <= 60) {
      buckets['31-60'].push(receivable);
    } else if (days <= 90) {
      buckets['61-90'].push(receivable);
    } else {
      buckets['90+'].push(receivable);
    }
  }
  
  const totalAmount = receivables.reduce((sum, r) => sum + r.amount, 0);
  
  return Object.entries(buckets).map(([range, items]) => {
    const bucketTotal = items.reduce((sum, r) => sum + r.amount, 0);
    return {
      range: range as '0-30' | '31-60' | '61-90' | '90+',
      count: items.length,
      totalAmount: bucketTotal,
      percentage: totalAmount > 0 ? (bucketTotal / totalAmount) * 100 : 0,
      receivables: items,
    };
  });
}

/**
 * Analyze client payment patterns
 */
function analyzeClientPatterns(
  receivables: ReceivableDetail[],
  clients: Client[]
): ClientPaymentPattern[] {
  const clientGroups = new Map<string, ReceivableDetail[]>();
  
  // Group receivables by client
  for (const receivable of receivables) {
    const existing = clientGroups.get(receivable.clientId) || [];
    existing.push(receivable);
    clientGroups.set(receivable.clientId, existing);
  }
  
  const patterns: ClientPaymentPattern[] = [];
  
  for (const [clientId, clientReceivables] of clientGroups) {
    const client = clients.find((c) => c.id === clientId);
    const totalAmount = clientReceivables.reduce((sum, r) => sum + r.amount, 0);
    const avgDelay = calculateAverage(clientReceivables.map((r) => r.daysOverdue));
    
    // Calculate risk score (0-100, higher = riskier)
    let riskScore = 0;
    const maxOverdue = Math.max(...clientReceivables.map((r) => r.daysOverdue));
    
    if (maxOverdue > 90) riskScore += 40;
    else if (maxOverdue > 60) riskScore += 30;
    else if (maxOverdue > 30) riskScore += 20;
    
    if (totalAmount > DEFAULT_THRESHOLDS.criticalAmount) riskScore += 30;
    else if (totalAmount > DEFAULT_THRESHOLDS.highAmount) riskScore += 20;
    
    if (avgDelay > 30) riskScore += 20;
    else if (avgDelay > 15) riskScore += 10;
    
    riskScore = Math.min(100, riskScore);
    
    // Payment reliability (inverse of risk)
    const paymentReliability = 100 - riskScore;
    
    // Recommended action
    let recommendedAction = 'Monitor regularly';
    if (riskScore > 70) {
      recommendedAction = 'Immediate collection action required';
    } else if (riskScore > 50) {
      recommendedAction = 'Schedule collection call';
    } else if (riskScore > 30) {
      recommendedAction = 'Send payment reminder';
    }
    
    patterns.push({
      clientId,
      clientName: client?.name || clientReceivables[0].clientName,
      totalReceivables: totalAmount,
      averagePaymentDelay: avgDelay,
      paymentReliability,
      lastPaymentDate: client?.lastTransactionDate?.toDate().toISOString(),
      riskScore,
      recommendedAction,
    });
  }
  
  // Sort by risk score (highest first)
  return patterns.sort((a, b) => b.riskScore - a.riskScore);
}

/**
 * Calculate receivables metrics
 */
async function calculateReceivablesMetrics(
  receivables: ReceivableDetail[],
  clientPatterns: ClientPaymentPattern[],
  totalOutstanding: number,
  userId: string
) {
  // Calculate average collection period
  const avgCollectionDays = calculateAverage(
    receivables.map((r) => r.daysOverdue)
  );
  
  // Calculate DSO (Days Sales Outstanding)
  // Get last 90 days revenue for DSO calculation
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  
  const revenueSnapshot = await db
    .collection('transactions')
    .where('userId', '==', userId)
    .where('type', '==', 'income')
    .where('status', '==', 'completed')
    .where('createdAt', '>=', Timestamp.fromDate(ninetyDaysAgo))
    .get();
  
  let totalRevenue = 0;
  revenueSnapshot.forEach((doc) => {
    totalRevenue += doc.data().amount;
  });
  
  const dso = calculateDSO(totalOutstanding, totalRevenue, 90);
  
  // Collection efficiency (lower overdue = better)
  const overdueAmount = receivables
    .filter((r) => r.daysOverdue > 0)
    .reduce((sum, r) => sum + r.amount, 0);
  
  const collectionEfficiency = totalOutstanding > 0 
    ? ((totalOutstanding - overdueAmount) / totalOutstanding) * 100 
    : 100;
  
  return {
    avgCollectionDays,
    dso,
    collectionEfficiency,
  };
}

/**
 * Generate alerts
 */
function generateAlerts(
  userId: string,
  receivables: ReceivableDetail[],
  clientPatterns: ClientPaymentPattern[],
  agingBuckets: AgingBucket[]
): ReceivablesAlert[] {
  const alerts: ReceivablesAlert[] = [];
  
  // Critical overdue alerts
  const criticalReceivables = receivables.filter(
    (r) => r.priority === 'critical' || r.daysOverdue >= DEFAULT_THRESHOLDS.agingSevereDays
  );
  
  for (const receivable of criticalReceivables.slice(0, 5)) {
    alerts.push({
      id: generateAlertId('receivable'),
      type: 'overdue',
      severity: 'critical',
      title: `Critical Overdue: ${receivable.clientName}`,
      message: `Payment of ${formatCurrency(receivable.amount)} is ${receivable.daysOverdue} days overdue.`,
      receivableId: receivable.id,
      clientName: receivable.clientName,
      amount: receivable.amount,
      daysOverdue: receivable.daysOverdue,
      recommendedActions: [
        'Make immediate collection call',
        'Send formal notice',
        'Consider legal action if unresponsive',
        'Review credit terms for this client',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  // High-risk client alerts
  const highRiskClients = clientPatterns.filter(
    (c) => c.riskScore > DEFAULT_THRESHOLDS.collectionRiskThreshold
  );
  
  for (const client of highRiskClients.slice(0, 3)) {
    alerts.push({
      id: generateAlertId('receivable'),
      type: 'high_risk_client',
      severity: 'high',
      title: `High Risk Client: ${client.clientName}`,
      message: `${client.clientName} has ${formatCurrency(client.totalReceivables)} outstanding with risk score of ${client.riskScore}/100.`,
      receivableId: client.clientId,
      clientName: client.clientName,
      amount: client.totalReceivables,
      daysOverdue: Math.round(client.averagePaymentDelay),
      recommendedActions: [
        client.recommendedAction,
        'Review credit limit for this client',
        'Consider requiring advance payment for new orders',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  // Approaching due date alerts
  const approachingDue = receivables.filter((r) => {
    const daysUntilDue = getDaysFromNow(r.dueDate);
    return daysUntilDue > 0 && daysUntilDue <= 7 && r.status === 'pending';
  });
  
  for (const receivable of approachingDue.slice(0, 5)) {
    const daysUntilDue = getDaysFromNow(receivable.dueDate);
    alerts.push({
      id: generateAlertId('receivable'),
      type: 'approaching_due',
      severity: 'medium',
      title: `Payment Due Soon: ${receivable.clientName}`,
      message: `Payment of ${formatCurrency(receivable.amount)} due in ${daysUntilDue} days.`,
      receivableId: receivable.id,
      clientName: receivable.clientName,
      amount: receivable.amount,
      daysOverdue: 0,
      recommendedActions: [
        'Send payment reminder',
        'Confirm payment schedule with client',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  // High aging concentration alert
  const severe90Plus = agingBuckets.find((b) => b.range === '90+');
  if (severe90Plus && severe90Plus.percentage > 25) {
    alerts.push({
      id: generateAlertId('receivable'),
      type: 'collection_needed',
      severity: 'high',
      title: 'High Aging Concentration',
      message: `${severe90Plus.percentage.toFixed(1)}% of receivables (${formatCurrency(severe90Plus.totalAmount)}) are 90+ days old.`,
      receivableId: 'aging-90plus',
      clientName: 'Multiple Clients',
      amount: severe90Plus.totalAmount,
      daysOverdue: 90,
      recommendedActions: [
        'Implement aggressive collection strategy',
        'Consider write-offs for uncollectible amounts',
        'Review and tighten credit policies',
        'Hire collection agency if needed',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  return alerts;
}

/**
 * Generate insights
 */
function generateInsights(
  receivables: ReceivableDetail[],
  agingBuckets: AgingBucket[],
  clientPatterns: ClientPaymentPattern[],
  metrics: any
): string[] {
  const insights: string[] = [];
  
  // DSO insights
  if (metrics.dso > 60) {
    insights.push(
      `Your DSO of ${Math.round(metrics.dso)} days is high. Industry average is 30-45 days. Focus on faster collection.`
    );
  } else if (metrics.dso <= 30) {
    insights.push(
      `Excellent! Your DSO of ${Math.round(metrics.dso)} days shows efficient collection.`
    );
  }
  
  // Collection efficiency
  if (metrics.collectionEfficiency < 70) {
    insights.push(
      `Collection efficiency is ${metrics.collectionEfficiency.toFixed(1)}%. Implement stricter follow-up processes.`
    );
  } else if (metrics.collectionEfficiency >= 90) {
    insights.push(
      `Outstanding collection efficiency of ${metrics.collectionEfficiency.toFixed(1)}%!`
    );
  }
  
  // Aging concentration
  const bucket0_30 = agingBuckets.find((b) => b.range === '0-30');
  if (bucket0_30 && bucket0_30.percentage > 70) {
    insights.push(
      `${bucket0_30.percentage.toFixed(1)}% of receivables are current. Your collection process is working well.`
    );
  }
  
  const bucket90Plus = agingBuckets.find((b) => b.range === '90+');
  if (bucket90Plus && bucket90Plus.count > 0) {
    insights.push(
      `You have ${bucket90Plus.count} receivables over 90 days old (${formatCurrency(bucket90Plus.totalAmount)}). Recovery probability is low - consider provisions.`
    );
  }
  
  // Client concentration risk
  if (clientPatterns.length > 0) {
    const topClient = clientPatterns[0];
    const totalOutstanding = receivables.reduce((sum, r) => sum + r.amount, 0);
    const concentration = (topClient.totalReceivables / totalOutstanding) * 100;
    
    if (concentration > 50) {
      insights.push(
        `${topClient.clientName} represents ${concentration.toFixed(1)}% of receivables. High concentration risk detected.`
      );
    }
  }
  
  // Average collection period
  if (metrics.avgCollectionDays > 45) {
    insights.push(
      `Average collection period is ${Math.round(metrics.avgCollectionDays)} days. Consider offering early payment discounts.`
    );
  }
  
  // Risk distribution
  const highRiskCount = clientPatterns.filter(
    (c) => c.riskScore > DEFAULT_THRESHOLDS.collectionRiskThreshold
  ).length;
  
  if (highRiskCount > 0) {
    insights.push(
      `${highRiskCount} client${highRiskCount > 1 ? 's' : ''} flagged as high risk. Review credit policies for these accounts.`
    );
  }
  
  return insights;
}

/**
 * Create empty analysis
 */
function createEmptyAnalysis(): ReceivablesAnalysis {
  return {
    totalOutstanding: 0,
    totalOverdue: 0,
    overduePercentage: 0,
    agingBuckets: [
      { range: '0-30', count: 0, totalAmount: 0, percentage: 0, receivables: [] },
      { range: '31-60', count: 0, totalAmount: 0, percentage: 0, receivables: [] },
      { range: '61-90', count: 0, totalAmount: 0, percentage: 0, receivables: [] },
      { range: '90+', count: 0, totalAmount: 0, percentage: 0, receivables: [] },
    ],
    highRiskClients: [],
    averageCollectionPeriod: 0,
    dso: 0,
    collectionEfficiency: 100,
    alerts: [],
    insights: ['No pending receivables at the moment.'],
    cashflowImpact: 0,
    analyzedAt: Timestamp.now(),
  };
}

/**
 * Save analysis to Firestore
 */
export async function saveReceivablesAnalysis(
  userId: string,
  analysis: ReceivablesAnalysis
): Promise<void> {
  await db.collection('receivablesAnalysis').doc(userId).set({
    ...analysis,
    userId,
    updatedAt: Timestamp.now(),
  });
}

/**
 * Get cached analysis
 */
export async function getCachedAnalysis(
  userId: string,
  maxAgeMinutes: number = 60
): Promise<ReceivablesAnalysis | null> {
  const doc = await db.collection('receivablesAnalysis').doc(userId).get();
  
  if (!doc.exists) return null;
  
  const data = doc.data();
  if (!data) return null;
  
  const ageMinutes = (Date.now() - data.analyzedAt.toMillis()) / (1000 * 60);
  if (ageMinutes > maxAgeMinutes) return null;
  
  return data as ReceivablesAnalysis;
}
