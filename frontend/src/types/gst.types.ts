/**
 * Type definitions for GST Filing Agent
 */

export interface FirebaseTimestamp {
  _seconds: number;
  _nanoseconds: number;
}

export interface GSTReturn {
  userId: string;
  month: string;
  totalSales: number;
  totalPurchases: number;
  gstCollected: number;
  inputTaxCredit: number;
  netLiability: number;
  status: 'draft' | 'filed' | 'error';
  filedAt?: FirebaseTimestamp;
  arn?: string;
  redFlags: string[];
  optimizations: string[];
  agentActions: AgentAction[];
  createdAt: FirebaseTimestamp;
  updatedAt: FirebaseTimestamp;
}

export interface AgentAction {
  action: string;
  reasoning: string;
  executed: boolean;
  result?: unknown;
  timestamp: FirebaseTimestamp;
}

export interface GSTAnalysis {
  gstPayable: number;
  inputCredit: number;
  netLiability: number;
  redFlags: string[];
  optimizations: string[];
  errors: string[];
  confidence: number;
  readyToFile: boolean;
}

export interface GSTHistoryItem {
  month: string;
  totalSales: number;
  gstCollected: number;
  netLiability: number;
  status: 'draft' | 'filed' | 'error';
  filedAt?: FirebaseTimestamp;
}

export interface ProactiveGSTCheck {
  isDue: boolean;
  daysUntilDue: number;
  month: string;
  hasDraft: boolean;
  recommendation: string;
}
