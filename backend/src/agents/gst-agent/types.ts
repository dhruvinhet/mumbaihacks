/**
 * Type definitions for GST Agent
 */

import { Timestamp } from 'firebase-admin/firestore';

export interface GSTReturn {
  userId: string;
  month: string;
  totalSales: number;
  totalPurchases: number;
  gstCollected: number;
  inputTaxCredit: number;
  netLiability: number;
  status: 'draft' | 'filed' | 'error';
  filedAt?: Timestamp;
  arn?: string;
  redFlags: string[];
  optimizations: string[];
  agentActions: AgentAction[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AgentAction {
  action: string;
  reasoning: string;
  executed: boolean;
  result?: any;
  timestamp: Timestamp;
}

export interface GSTAnalysis {
  gstPayable: number;
  inputCredit: number;
  netLiability: number;
  redFlags: string[];
  optimizations: string[];
  errors: string[];
  confidence: number;
  breakdown: {
    salesByCategory: Record<string, number>;
    purchasesByCategory: Record<string, number>;
    gstRates: Record<string, { sales: number; tax: number }>;
  };
}

export interface GSTNotification {
  type: 'GST_DRAFT_READY' | 'GST_URGENT_REMINDER' | 'GST_AUTO_FILED' | 'GST_FINAL_REMINDER' | 'GST_ERROR';
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionUrl?: string;
}
