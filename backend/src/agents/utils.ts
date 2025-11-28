/**
 * Agent Utilities
 * Helper functions for both Cashflow and Receivables agents
 */

import { Timestamp } from 'firebase-admin/firestore';

// ============================================
// DATE & TIME UTILITIES
// ============================================

export function getDaysFromNow(date: Date | Timestamp | string): number {
  const now = new Date();
  const targetDate = date instanceof Timestamp ? date.toDate() : new Date(date);
  const diffTime = targetDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getDaysBetween(startDate: Date | Timestamp | string, endDate: Date | Timestamp | string): number {
  const start = startDate instanceof Timestamp ? startDate.toDate() : new Date(startDate);
  const end = endDate instanceof Timestamp ? endDate.toDate() : new Date(endDate);
  const diffTime = end.getTime() - start.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function formatDate(date: Date | Timestamp | string): string {
  const d = date instanceof Timestamp ? date.toDate() : new Date(date);
  return d.toISOString().split('T')[0];
}

export function getMonthsAgo(months: number): Date {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date;
}

export function getStartOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getEndOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

// ============================================
// STATISTICAL CALCULATIONS
// ============================================

export function calculateAverage(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

export function calculateStandardDeviation(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  const avg = calculateAverage(numbers);
  const squaredDiffs = numbers.map(num => Math.pow(num - avg, 2));
  const variance = calculateAverage(squaredDiffs);
  return Math.sqrt(variance);
}

export function calculatePercentile(numbers: number[], percentile: number): number {
  if (numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const index = (percentile / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

export function calculateTrend(values: number[]): 'increasing' | 'decreasing' | 'stable' {
  if (values.length < 2) return 'stable';
  
  const recentValues = values.slice(-5); // Last 5 data points
  const avg1 = calculateAverage(recentValues.slice(0, Math.floor(recentValues.length / 2)));
  const avg2 = calculateAverage(recentValues.slice(Math.floor(recentValues.length / 2)));
  
  const changePercent = ((avg2 - avg1) / Math.abs(avg1)) * 100;
  
  if (changePercent > 5) return 'increasing';
  if (changePercent < -5) return 'decreasing';
  return 'stable';
}

// ============================================
// ALERT PRIORITY CALCULATIONS
// ============================================

export function calculateAlertSeverity(
  amount: number,
  daysOverdue: number,
  thresholds: {
    criticalAmount: number;
    highAmount: number;
    criticalDays: number;
    warningDays: number;
  }
): 'low' | 'medium' | 'high' | 'critical' {
  // Critical conditions
  if (amount >= thresholds.criticalAmount || daysOverdue >= thresholds.criticalDays) {
    return 'critical';
  }
  
  // High priority
  if (amount >= thresholds.highAmount || daysOverdue >= thresholds.warningDays) {
    return 'high';
  }
  
  // Medium priority
  if (daysOverdue > 0 || amount >= thresholds.highAmount * 0.5) {
    return 'medium';
  }
  
  return 'low';
}

export function calculateHealthScore(metrics: {
  currentBalance: number;
  avgInflow: number;
  avgOutflow: number;
  runwayDays: number;
  overduePercentage?: number;
}): number {
  let score = 100;
  
  // Deduct for negative balance
  if (metrics.currentBalance < 0) {
    score -= 30;
  } else if (metrics.currentBalance < metrics.avgOutflow) {
    score -= 20;
  }
  
  // Deduct for burn rate issues
  const burnRate = metrics.avgOutflow / metrics.avgInflow;
  if (burnRate > 1.2) {
    score -= 25;
  } else if (burnRate > 1) {
    score -= 15;
  }
  
  // Deduct for short runway
  if (metrics.runwayDays < 30) {
    score -= 25;
  } else if (metrics.runwayDays < 60) {
    score -= 15;
  }
  
  // Deduct for overdue receivables
  if (metrics.overduePercentage) {
    if (metrics.overduePercentage > 40) {
      score -= 20;
    } else if (metrics.overduePercentage > 20) {
      score -= 10;
    }
  }
  
  return Math.max(0, Math.min(100, score));
}

export function calculateRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 75) return 'low';
  if (score >= 50) return 'medium';
  if (score >= 25) return 'high';
  return 'critical';
}

// ============================================
// FINANCIAL CALCULATIONS
// ============================================

export function calculateDSO(
  totalReceivables: number,
  totalRevenue: number,
  periodDays: number = 90
): number {
  if (totalRevenue === 0) return 0;
  return (totalReceivables / totalRevenue) * periodDays;
}

export function calculateBurnRate(monthlyOutflows: number[]): number {
  if (monthlyOutflows.length === 0) return 0;
  return calculateAverage(monthlyOutflows);
}

export function calculateRunwayDays(currentBalance: number, avgMonthlyBurn: number): number {
  if (avgMonthlyBurn <= 0) return Infinity;
  const months = currentBalance / avgMonthlyBurn;
  return Math.floor(months * 30);
}

export function calculateCollectionProbability(daysOverdue: number): number {
  // Collection probability decreases with overdue days
  if (daysOverdue <= 0) return 95;
  if (daysOverdue <= 30) return 85;
  if (daysOverdue <= 60) return 60;
  if (daysOverdue <= 90) return 35;
  return 15; // 90+ days
}

// ============================================
// FORMATTING UTILITIES
// ============================================

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

// ============================================
// DATA GROUPING
// ============================================

export function groupByMonth(
  items: Array<{ date: Date | Timestamp | string; amount: number }>
): Record<string, number> {
  const grouped: Record<string, number> = {};
  
  for (const item of items) {
    const date = item.date instanceof Timestamp ? item.date.toDate() : new Date(item.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    grouped[monthKey] = (grouped[monthKey] || 0) + item.amount;
  }
  
  return grouped;
}

export function groupByWeek(
  items: Array<{ date: Date | Timestamp | string; amount: number }>
): Record<string, number> {
  const grouped: Record<string, number> = {};
  
  for (const item of items) {
    const date = item.date instanceof Timestamp ? item.date.toDate() : new Date(item.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekKey = formatDate(weekStart);
    grouped[weekKey] = (grouped[weekKey] || 0) + item.amount;
  }
  
  return grouped;
}

// ============================================
// ID GENERATION
// ============================================

export function generateAlertId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
