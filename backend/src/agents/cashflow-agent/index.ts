/**
 * Cashflow Agent - Autonomous Cashflow Monitoring
 * 
 * Features:
 * - Forecasts cashflow for 30/60/90 days
 * - Detects shortfalls and anomalies proactively
 * - Analyzes burn rate and runway
 * - Provides financial health score
 * - Generates actionable alerts and insights
 */

import { db } from '../../firebase';
import { Timestamp } from 'firebase-admin/firestore';
import {
  CashflowAnalysis,
  CashflowAlert,
  CashflowForecastPoint,
  CashflowTrend,
  AnalyzeRequest,
} from '../types';
import {
  getDaysFromNow,
  getDaysBetween,
  addDays,
  formatDate,
  getMonthsAgo,
  calculateAverage,
  calculateStandardDeviation,
  calculateTrend,
  calculateHealthScore,
  calculateRiskLevel,
  calculateBurnRate,
  calculateRunwayDays,
  formatCurrency,
  groupByMonth,
  generateAlertId,
} from '../utils';
import { Transaction } from '../../services/database';

// Default thresholds
const DEFAULT_THRESHOLDS = {
  criticalBalanceThreshold: 50000, // ₹50K
  warningBalanceThreshold: 100000, // ₹1L
  highBurnRateMultiplier: 1.2,
  anomalyStdDevMultiplier: 2,
};

/**
 * Main Analysis Function
 */
export async function analyzeCashflow(userId: string, options?: {
  forecastDays?: number;
  includeTrends?: boolean;
}): Promise<CashflowAnalysis> {
  const forecastDays = options?.forecastDays || 90;
  
  // Fetch transaction history
  const transactions = await fetchTransactions(userId);
  
  if (transactions.length === 0) {
    return createEmptyAnalysis();
  }
  
  // Calculate current balance
  const currentBalance = calculateCurrentBalance(transactions);
  
  // Analyze historical cashflow
  const historicalAnalysis = analyzeHistoricalCashflow(transactions);
  
  // Generate forecast
  const forecast = generateForecast(
    transactions,
    currentBalance,
    forecastDays
  );
  
  // Detect anomalies
  const anomalies = detectAnomalies(transactions, historicalAnalysis);
  
  // Calculate financial metrics
  const metrics = calculateFinancialMetrics(
    currentBalance,
    historicalAnalysis,
    forecast
  );
  
  // Generate alerts
  const alerts = generateAlerts(
    userId,
    currentBalance,
    forecast,
    anomalies,
    metrics
  );
  
  // Generate insights
  const insights = generateInsights(
    currentBalance,
    historicalAnalysis,
    forecast,
    metrics
  );
  
  return {
    currentBalance,
    projectedBalance30Days: forecast[29]?.predictedBalance || currentBalance,
    projectedBalance60Days: forecast[59]?.predictedBalance || currentBalance,
    projectedBalance90Days: forecast[89]?.predictedBalance || currentBalance,
    averageMonthlyInflow: historicalAnalysis.avgMonthlyInflow,
    averageMonthlyOutflow: historicalAnalysis.avgMonthlyOutflow,
    burnRate: metrics.burnRate,
    runwayDays: metrics.runwayDays,
    healthScore: metrics.healthScore,
    riskLevel: metrics.riskLevel,
    forecast: forecast.filter((_, i) => i % 7 === 0), // Weekly points for response size
    alerts,
    insights,
    analyzedAt: Timestamp.now(),
  };
}

/**
 * Fetch transactions from Firestore
 */
async function fetchTransactions(userId: string): Promise<Transaction[]> {
  const snapshot = await db
    .collection('transactions')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(500)
    .get();
  
  const transactions: Transaction[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    transactions.push({
      id: doc.id,
      userId: data.userId,
      type: data.type,
      category: data.category,
      amount: data.amount,
      description: data.description,
      clientName: data.clientName,
      clientId: data.clientId,
      status: data.status,
      dueDate: data.dueDate,
      completedDate: data.completedDate,
      createdAt: data.createdAt,
    });
  });
  
  return transactions;
}

/**
 * Calculate current balance from transactions
 */
function calculateCurrentBalance(transactions: Transaction[]): number {
  return transactions.reduce((balance, tx) => {
    if (tx.status === 'completed') {
      return tx.type === 'income' ? balance + tx.amount : balance - tx.amount;
    }
    return balance;
  }, 0);
}

/**
 * Analyze historical cashflow patterns
 */
function analyzeHistoricalCashflow(transactions: Transaction[]) {
  const completedTx = transactions.filter((tx) => tx.status === 'completed');
  
  // Separate inflows and outflows
  const inflows = completedTx
    .filter((tx) => tx.type === 'income')
    .map((tx) => ({ date: tx.createdAt.toDate(), amount: tx.amount }));
  
  const outflows = completedTx
    .filter((tx) => tx.type === 'expense')
    .map((tx) => ({ date: tx.createdAt.toDate(), amount: tx.amount }));
  
  // Group by month
  const monthlyInflows = groupByMonth(inflows);
  const monthlyOutflows = groupByMonth(outflows);
  
  // Calculate averages
  const inflowValues = Object.values(monthlyInflows);
  const outflowValues = Object.values(monthlyOutflows);
  
  const avgMonthlyInflow = calculateAverage(inflowValues);
  const avgMonthlyOutflow = calculateAverage(outflowValues);
  
  // Calculate volatility
  const inflowVolatility = calculateStandardDeviation(inflowValues);
  const outflowVolatility = calculateStandardDeviation(outflowValues);
  
  // Build trends
  const trends: CashflowTrend[] = [];
  const allMonths = new Set([
    ...Object.keys(monthlyInflows),
    ...Object.keys(monthlyOutflows),
  ]);
  
  let runningBalance = 0;
  [...allMonths].sort().forEach((month) => {
    const inflow = monthlyInflows[month] || 0;
    const outflow = monthlyOutflows[month] || 0;
    const netCashflow = inflow - outflow;
    runningBalance += netCashflow;
    
    trends.push({
      period: month,
      inflow,
      outflow,
      netCashflow,
      balance: runningBalance,
    });
  });
  
  return {
    avgMonthlyInflow,
    avgMonthlyOutflow,
    inflowVolatility,
    outflowVolatility,
    trends,
    totalInflow: inflowValues.reduce((sum, val) => sum + val, 0),
    totalOutflow: outflowValues.reduce((sum, val) => sum + val, 0),
  };
}

/**
 * Generate cashflow forecast using simple moving average + trend
 */
function generateForecast(
  transactions: Transaction[],
  currentBalance: number,
  days: number
): CashflowForecastPoint[] {
  const forecast: CashflowForecastPoint[] = [];
  
  // Calculate daily averages from last 90 days
  const recentTx = transactions.filter((tx) => {
    const daysSince = getDaysBetween(tx.createdAt.toDate(), new Date());
    return daysSince <= 90 && tx.status === 'completed';
  });
  
  const dailyInflow = recentTx
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0) / 90;
  
  const dailyOutflow = recentTx
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0) / 90;
  
  const dailyNet = dailyInflow - dailyOutflow;
  
  // Calculate confidence interval based on volatility
  const amounts = recentTx.map((tx) => tx.amount);
  const stdDev = calculateStandardDeviation(amounts);
  const confidenceMargin = stdDev * 1.96; // 95% confidence
  
  // Generate daily forecast
  let balance = currentBalance;
  for (let i = 0; i < days; i++) {
    balance += dailyNet;
    
    const date = formatDate(addDays(new Date(), i + 1));
    const trend = calculateTrend([balance - dailyNet * 10, balance]);
    
    forecast.push({
      date,
      predictedBalance: Math.round(balance),
      confidence: {
        lower: Math.round(balance - confidenceMargin),
        upper: Math.round(balance + confidenceMargin),
      },
      trend,
    });
  }
  
  return forecast;
}

/**
 * Detect cashflow anomalies
 */
function detectAnomalies(transactions: Transaction[], historical: any) {
  const anomalies: Array<{ date: string; amount: number; reason: string }> = [];
  
  const recentTx = transactions.filter((tx) => {
    const daysSince = getDaysBetween(tx.createdAt.toDate(), new Date());
    return daysSince <= 30 && tx.status === 'completed';
  });
  
  // Detect unusually large transactions
  const avgTxAmount = calculateAverage(recentTx.map((tx) => tx.amount));
  const stdDev = calculateStandardDeviation(recentTx.map((tx) => tx.amount));
  const threshold = avgTxAmount + stdDev * DEFAULT_THRESHOLDS.anomalyStdDevMultiplier;
  
  for (const tx of recentTx) {
    if (tx.amount > threshold) {
      anomalies.push({
        date: formatDate(tx.createdAt.toDate()),
        amount: tx.amount,
        reason: `Unusually large ${tx.type} transaction`,
      });
    }
  }
  
  return anomalies;
}

/**
 * Calculate key financial metrics
 */
function calculateFinancialMetrics(
  currentBalance: number,
  historical: any,
  forecast: CashflowForecastPoint[]
) {
  const burnRate = calculateBurnRate([historical.avgMonthlyOutflow]);
  const runwayDays = calculateRunwayDays(currentBalance, historical.avgMonthlyOutflow);
  
  const healthScore = calculateHealthScore({
    currentBalance,
    avgInflow: historical.avgMonthlyInflow,
    avgOutflow: historical.avgMonthlyOutflow,
    runwayDays,
  });
  
  const riskLevel = calculateRiskLevel(healthScore);
  
  return {
    burnRate,
    runwayDays,
    healthScore,
    riskLevel,
  };
}

/**
 * Generate alerts based on analysis
 */
function generateAlerts(
  userId: string,
  currentBalance: number,
  forecast: CashflowForecastPoint[],
  anomalies: any[],
  metrics: any
): CashflowAlert[] {
  const alerts: CashflowAlert[] = [];
  
  // Critical low balance alert
  if (currentBalance < DEFAULT_THRESHOLDS.criticalBalanceThreshold) {
    alerts.push({
      id: generateAlertId('cashflow'),
      type: 'shortfall',
      severity: 'critical',
      title: 'Critical Low Balance',
      message: `Current balance of ${formatCurrency(currentBalance)} is below critical threshold.`,
      amount: currentBalance,
      date: formatDate(new Date()),
      recommendedActions: [
        'Review and defer non-essential expenses',
        'Follow up on pending receivables immediately',
        'Consider short-term financing options',
      ],
      createdAt: Timestamp.now(),
    });
  } else if (currentBalance < DEFAULT_THRESHOLDS.warningBalanceThreshold) {
    alerts.push({
      id: generateAlertId('cashflow'),
      type: 'shortfall',
      severity: 'high',
      title: 'Low Balance Warning',
      message: `Current balance of ${formatCurrency(currentBalance)} is approaching minimum threshold.`,
      amount: currentBalance,
      date: formatDate(new Date()),
      recommendedActions: [
        'Monitor daily expenses closely',
        'Accelerate collection of outstanding payments',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  // Projected shortfall alerts
  const day30Forecast = forecast[29];
  const day60Forecast = forecast[59];
  
  if (day30Forecast && day30Forecast.predictedBalance < DEFAULT_THRESHOLDS.criticalBalanceThreshold) {
    alerts.push({
      id: generateAlertId('cashflow'),
      type: 'shortfall',
      severity: 'high',
      title: 'Projected Shortfall in 30 Days',
      message: `Balance projected to drop to ${formatCurrency(day30Forecast.predictedBalance)} in 30 days.`,
      amount: day30Forecast.predictedBalance,
      date: day30Forecast.date,
      recommendedActions: [
        'Prepare cashflow improvement plan',
        'Negotiate extended payment terms with suppliers',
        'Increase collection efforts',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  // Short runway alert
  if (metrics.runwayDays < 30 && metrics.runwayDays > 0) {
    alerts.push({
      id: generateAlertId('cashflow'),
      type: 'trend_warning',
      severity: 'critical',
      title: 'Critical Runway Alert',
      message: `Only ${metrics.runwayDays} days of runway remaining at current burn rate.`,
      date: formatDate(new Date()),
      recommendedActions: [
        'Immediate action required to increase revenue or reduce costs',
        'Review all recurring expenses',
        'Prioritize high-margin activities',
      ],
      createdAt: Timestamp.now(),
    });
  }
  
  // Anomaly alerts
  for (const anomaly of anomalies.slice(0, 3)) {
    alerts.push({
      id: generateAlertId('cashflow'),
      type: 'anomaly',
      severity: 'medium',
      title: 'Unusual Transaction Detected',
      message: `${anomaly.reason} of ${formatCurrency(anomaly.amount)} on ${anomaly.date}.`,
      amount: anomaly.amount,
      date: anomaly.date,
      recommendedActions: ['Review transaction for accuracy', 'Update budget if this is a planned expense'],
      createdAt: Timestamp.now(),
    });
  }
  
  return alerts;
}

/**
 * Generate actionable insights
 */
function generateInsights(
  currentBalance: number,
  historical: any,
  forecast: CashflowForecastPoint[],
  metrics: any
): string[] {
  const insights: string[] = [];
  
  // Balance insights
  if (currentBalance > historical.avgMonthlyOutflow * 3) {
    insights.push(
      `You have ${Math.floor(currentBalance / historical.avgMonthlyOutflow)} months of expenses saved. Consider investing surplus cash.`
    );
  }
  
  // Cashflow trend
  const recentTrend = calculateTrend(
    historical.trends.slice(-3).map((t: CashflowTrend) => t.netCashflow)
  );
  
  if (recentTrend === 'decreasing') {
    insights.push(
      'Your net cashflow has been decreasing. Review expenses and focus on revenue generation.'
    );
  } else if (recentTrend === 'increasing') {
    insights.push('Your cashflow trend is positive. Keep up the good work!');
  }
  
  // Burn rate comparison
  if (historical.avgMonthlyOutflow > historical.avgMonthlyInflow * DEFAULT_THRESHOLDS.highBurnRateMultiplier) {
    insights.push(
      `Your expenses are ${Math.round(
        (historical.avgMonthlyOutflow / historical.avgMonthlyInflow) * 100
      )}% of income. Focus on cost optimization.`
    );
  }
  
  // Forecast insights
  const day90Forecast = forecast[89];
  if (day90Forecast) {
    const change = ((day90Forecast.predictedBalance - currentBalance) / currentBalance) * 100;
    if (change > 20) {
      insights.push(
        `Based on current trends, your balance is projected to grow by ${Math.round(change)}% in 90 days.`
      );
    } else if (change < -20) {
      insights.push(
        `Warning: Balance projected to decline by ${Math.abs(Math.round(change))}% in 90 days.`
      );
    }
  }
  
  // Volatility insights
  if (historical.inflowVolatility > historical.avgMonthlyInflow * 0.5) {
    insights.push('Your income is highly variable. Build a larger cash reserve to handle fluctuations.');
  }
  
  return insights;
}

/**
 * Create empty analysis for users with no transactions
 */
function createEmptyAnalysis(): CashflowAnalysis {
  return {
    currentBalance: 0,
    projectedBalance30Days: 0,
    projectedBalance60Days: 0,
    projectedBalance90Days: 0,
    averageMonthlyInflow: 0,
    averageMonthlyOutflow: 0,
    burnRate: 0,
    runwayDays: 0,
    healthScore: 50,
    riskLevel: 'medium',
    forecast: [],
    alerts: [],
    insights: ['Start tracking transactions to get cashflow insights.'],
    analyzedAt: Timestamp.now(),
  };
}

/**
 * Save analysis to Firestore for caching
 */
export async function saveCashflowAnalysis(
  userId: string,
  analysis: CashflowAnalysis
): Promise<void> {
  await db.collection('cashflowAnalysis').doc(userId).set({
    ...analysis,
    userId,
    updatedAt: Timestamp.now(),
  });
}

/**
 * Get cached analysis if recent
 */
export async function getCachedAnalysis(
  userId: string,
  maxAgeMinutes: number = 60
): Promise<CashflowAnalysis | null> {
  const doc = await db.collection('cashflowAnalysis').doc(userId).get();
  
  if (!doc.exists) return null;
  
  const data = doc.data();
  if (!data) return null;
  
  const ageMinutes = (Date.now() - data.analyzedAt.toMillis()) / (1000 * 60);
  if (ageMinutes > maxAgeMinutes) return null;
  
  return data as CashflowAnalysis;
}
