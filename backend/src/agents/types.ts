/**
 * Shared Agent Type Definitions
 * Types for Cashflow and Receivables Agents
 */

import { Timestamp } from 'firebase-admin/firestore';

// ============================================
// CASHFLOW AGENT TYPES
// ============================================

export interface CashflowForecastPoint {
  date: string;
  predictedBalance: number;
  confidence: {
    lower: number;
    upper: number;
  };
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface CashflowAlert {
  id: string;
  type: 'shortfall' | 'surplus' | 'anomaly' | 'trend_warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  amount?: number;
  date: string;
  recommendedActions: string[];
  createdAt: Timestamp;
}

export interface CashflowAnalysis {
  currentBalance: number;
  projectedBalance30Days: number;
  projectedBalance60Days: number;
  projectedBalance90Days: number;
  averageMonthlyInflow: number;
  averageMonthlyOutflow: number;
  burnRate: number;
  runwayDays: number;
  healthScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  forecast: CashflowForecastPoint[];
  alerts: CashflowAlert[];
  insights: string[];
  analyzedAt: Timestamp;
}

export interface CashflowTrend {
  period: string;
  inflow: number;
  outflow: number;
  netCashflow: number;
  balance: number;
}

// ============================================
// RECEIVABLES AGENT TYPES
// ============================================

export interface AgingBucket {
  range: '0-30' | '31-60' | '61-90' | '90+';
  count: number;
  totalAmount: number;
  percentage: number;
  receivables: ReceivableDetail[];
}

export interface ReceivableDetail {
  id: string;
  clientId: string;
  clientName: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  daysOverdue: number;
  status: 'pending' | 'overdue' | 'critical';
  priority: 'low' | 'medium' | 'high' | 'critical';
  collectionProbability: number; // 0-100
  lastFollowUp?: string;
  followUpCount: number;
}

export interface ClientPaymentPattern {
  clientId: string;
  clientName: string;
  totalReceivables: number;
  averagePaymentDelay: number;
  paymentReliability: number; // 0-100
  lastPaymentDate?: string;
  riskScore: number; // 0-100
  recommendedAction: string;
}

export interface ReceivablesAlert {
  id: string;
  type: 'overdue' | 'approaching_due' | 'high_risk_client' | 'collection_needed';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  receivableId: string;
  clientName: string;
  amount: number;
  daysOverdue: number;
  recommendedActions: string[];
  createdAt: Timestamp;
}

export interface ReceivablesAnalysis {
  totalOutstanding: number;
  totalOverdue: number;
  overduePercentage: number;
  agingBuckets: AgingBucket[];
  highRiskClients: ClientPaymentPattern[];
  averageCollectionPeriod: number;
  dso: number; // Days Sales Outstanding
  collectionEfficiency: number; // 0-100
  alerts: ReceivablesAlert[];
  insights: string[];
  cashflowImpact: number; // How much delayed receivables affect cashflow
  analyzedAt: Timestamp;
}

// ============================================
// AGENT STATE & CONFIGURATION
// ============================================

export interface AgentThresholds {
  cashflow: {
    criticalBalanceThreshold: number;
    warningBalanceThreshold: number;
    highBurnRateMultiplier: number;
    anomalyStdDevMultiplier: number;
  };
  receivables: {
    criticalAmount: number;
    highAmount: number;
    agingWarningDays: number;
    agingCriticalDays: number;
    agingSevereDays: number;
    collectionRiskThreshold: number;
  };
}

export interface AgentState {
  lastAnalysis: {
    cashflow?: Timestamp;
    receivables?: Timestamp;
  };
  activeAlerts: {
    cashflow: string[];
    receivables: string[];
  };
  monitoringEnabled: boolean;
  analysisFrequencyMinutes: number;
}

// ============================================
// AGENT REQUEST/RESPONSE TYPES
// ============================================

export interface AnalyzeRequest {
  userId: string;
  forceRefresh?: boolean;
  includeForecast?: boolean;
  forecastDays?: number;
}

export interface CashflowAnalysisResponse {
  success: boolean;
  data?: CashflowAnalysis;
  error?: string;
}

export interface ReceivablesAnalysisResponse {
  success: boolean;
  data?: ReceivablesAnalysis;
  error?: string;
}
