/**
 * Receivables Agent Component
 * Displays aging analysis, overdue tracking, and collection recommendations
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../LoadingSpinner';
import {
  Clock,
  AlertTriangle,
  DollarSign,
  Users,
  TrendingUp,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';

interface ReceivableDetail {
  id: string;
  clientId: string;
  clientName: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  daysOverdue: number;
  status: 'pending' | 'overdue' | 'critical';
  priority: 'low' | 'medium' | 'high' | 'critical';
  collectionProbability: number;
  followUpCount: number;
}

interface AgingBucket {
  range: '0-30' | '31-60' | '61-90' | '90+';
  count: number;
  totalAmount: number;
  percentage: number;
  receivables: ReceivableDetail[];
}

interface ClientPaymentPattern {
  clientId: string;
  clientName: string;
  totalReceivables: number;
  averagePaymentDelay: number;
  paymentReliability: number;
  lastPaymentDate?: string;
  riskScore: number;
  recommendedAction: string;
}

interface ReceivablesAlert {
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
}

interface ReceivablesAnalysis {
  totalOutstanding: number;
  totalOverdue: number;
  overduePercentage: number;
  agingBuckets: AgingBucket[];
  highRiskClients: ClientPaymentPattern[];
  averageCollectionPeriod: number;
  dso: number;
  collectionEfficiency: number;
  alerts: ReceivablesAlert[];
  insights: string[];
  cashflowImpact: number;
}

const ReceivablesAgent: React.FC = () => {
  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<ReceivablesAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);

  const fetchAnalysis = async (forceRefresh = false) => {
    if (!user) return;

    try {
      setRefreshing(forceRefresh);
      setLoading(!forceRefresh);

      const token = (user && 'getIdToken' in user) ? await user.getIdToken() : 'dev-token';
      const response = await fetch(
        `${import.meta.env.VITE_FIREBASE_FUNCTIONS_URL}/analyzeReceivablesApi`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ forceRefresh }),
        }
      );

      const result = await response.json();

      if (result.success) {
        setAnalysis(result.data);
        setError(null);
      } else {
        setError(result.error || 'Failed to fetch analysis');
      }
    } catch (err) {
      console.error('Error fetching receivables analysis:', err);
      setError('Failed to load receivables analysis');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [user]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'text-red-600 bg-red-100';
      case 'high':
        return 'text-orange-600 bg-orange-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-blue-600 bg-blue-100';
    }
  };

  const getBucketColor = (range: string) => {
    switch (range) {
      case '0-30':
        return 'bg-green-50 border-green-300 text-green-900';
      case '31-60':
        return 'bg-yellow-50 border-yellow-300 text-yellow-900';
      case '61-90':
        return 'bg-orange-50 border-orange-300 text-orange-900';
      case '90+':
        return 'bg-red-50 border-red-300 text-red-900';
      default:
        return 'bg-gray-50 border-gray-300 text-gray-900';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <XCircle className="w-6 h-6 text-red-600" />
          <div>
            <h3 className="font-semibold text-red-900">Error Loading Receivables Analysis</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Receivables Agent</h2>
          <p className="text-sm text-gray-600 mt-1">
            AI-powered receivables monitoring and collection management
          </p>
        </div>
        <button
          onClick={() => fetchAnalysis(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-gray-700">Total Outstanding</h4>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(analysis.totalOutstanding)}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h4 className="font-semibold text-gray-700">Total Overdue</h4>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {formatCurrency(analysis.totalOverdue)}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {analysis.overduePercentage.toFixed(1)}% of total
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-purple-600" />
            <h4 className="font-semibold text-gray-700">DSO</h4>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {Math.round(analysis.dso)} days
          </p>
          <p className="text-sm text-gray-600 mt-1">Days Sales Outstanding</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h4 className="font-semibold text-gray-700">Collection Efficiency</h4>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {analysis.collectionEfficiency.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Aging Buckets */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Aging Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {analysis.agingBuckets.map((bucket) => (
            <div
              key={bucket.range}
              className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${getBucketColor(bucket.range)} ${
                selectedBucket === bucket.range ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedBucket(selectedBucket === bucket.range ? null : bucket.range)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{bucket.range} Days</h4>
                <span className="text-sm font-medium px-2 py-1 rounded bg-white bg-opacity-70">
                  {bucket.count}
                </span>
              </div>
              <p className="text-2xl font-bold mb-1">
                {formatCurrency(bucket.totalAmount)}
              </p>
              <p className="text-sm opacity-75">
                {bucket.percentage.toFixed(1)}% of total
              </p>
            </div>
          ))}
        </div>

        {/* Selected Bucket Details */}
        {selectedBucket && (
          <div className="mt-6 border-t pt-6">
            <h4 className="font-semibold text-gray-900 mb-4">
              {selectedBucket} Days - Details
            </h4>
            <div className="space-y-3">
              {analysis.agingBuckets
                .find((b) => b.range === selectedBucket)
                ?.receivables.slice(0, 5)
                .map((receivable) => (
                  <div
                    key={receivable.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{receivable.clientName}</p>
                      <p className="text-sm text-gray-600">
                        Invoice: {receivable.invoiceNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">
                        {formatCurrency(receivable.amount)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {receivable.daysOverdue > 0
                          ? `${receivable.daysOverdue} days overdue`
                          : 'Current'}
                      </p>
                    </div>
                    <span
                      className={`ml-3 px-2 py-1 text-xs font-medium rounded ${getPriorityColor(
                        receivable.priority
                      )}`}
                    >
                      {receivable.priority.toUpperCase()}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* High Risk Clients */}
      {analysis.highRiskClients.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-red-600" />
            High Risk Clients ({analysis.highRiskClients.length})
          </h3>
          <div className="space-y-4">
            {analysis.highRiskClients.map((client) => (
              <div
                key={client.clientId}
                className="border border-red-200 rounded-lg p-4 bg-red-50"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{client.clientName}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Risk Score: <span className="font-bold text-red-600">{client.riskScore}/100</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      {formatCurrency(client.totalReceivables)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Avg Delay: {Math.round(client.averagePaymentDelay)} days
                    </p>
                  </div>
                </div>
                <div className="bg-white bg-opacity-70 rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Recommended Action:</p>
                  <p className="text-sm text-gray-700">{client.recommendedAction}</p>
                </div>
                <div className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                  <span className="flex items-center gap-1">
                    Reliability: {client.paymentReliability.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alerts */}
      {analysis.alerts.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Active Alerts ({analysis.alerts.length})
          </h3>
          <div className="space-y-4">
            {analysis.alerts.map((alert) => (
              <div
                key={alert.id}
                className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold">{alert.title}</h4>
                  <span className="text-xs font-medium px-2 py-1 rounded bg-white bg-opacity-50">
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm mb-3">{alert.message}</p>
                {alert.recommendedActions.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold mb-2">Recommended Actions:</p>
                    <ul className="text-sm space-y-1">
                      {alert.recommendedActions.map((action, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      {analysis.insights.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Insights</h3>
          <div className="space-y-3">
            {analysis.insights.map((insight, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cashflow Impact */}
      {analysis.cashflowImpact > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-orange-900 mb-2">Cashflow Impact</h3>
          <p className="text-sm text-orange-800">
            Delayed receivables are impacting your cashflow by{' '}
            <span className="font-bold">{formatCurrency(analysis.cashflowImpact)}</span>.
            Improving collection efficiency could significantly boost available cash.
          </p>
        </div>
      )}
    </div>
  );
};

export default ReceivablesAgent;
