import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Brain,
  Sparkles,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface CashflowForecast {
  date: string;
  predicted: number;
  actual?: number;
  trend: 'up' | 'down' | 'stable';
  confidence: number;
}

interface CashflowAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  impact: number;
  recommendation: string;
  createdAt: string;
}

interface CashflowAnalysis {
  currentBalance: number;
  projectedBalance30Days: number;
  projectedBalance60Days: number;
  projectedBalance90Days: number;
  shortfallRisk: number;
  alerts: CashflowAlert[];
  forecasts: CashflowForecast[];
  insights: {
    totalInflow: number;
    totalOutflow: number;
    netCashflow: number;
    burnRate: number;
    runway: number;
    healthScore: number;
  };
  aiReasoning: string;
}

interface CashflowAgentProps {
  userId: string;
}

export default function CashflowAgent({ userId }: CashflowAgentProps) {
  const [analysis, setAnalysis] = useState<CashflowAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const analyzeCashflow = async () => {
    if (!userId) return;

    setIsAnalyzing(true);
    setError('');

    try {
      // Call backend API to get cashflow analysis
      // This would integrate with your backend agent service
      const response = await fetch(`/api/agents/cashflow/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze cashflow');
      }

      const data = await response.json();
      setAnalysis(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Cashflow analysis error:', err);
      setError('Unable to analyze cashflow. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    analyzeCashflow();

    // Auto-refresh every 5 minutes if enabled
    if (autoRefresh) {
      const interval = setInterval(analyzeCashflow, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [userId, autoRefresh]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500';
      case 'warning':
        return 'bg-orange-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <CheckCircle className="w-5 h-5" />;
    }
  };

  if (!analysis && !isAnalyzing) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              Cashflow AI Agent
              {isAnalyzing && (
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
              )}
            </h2>
            <p className="text-sm text-gray-600">
              {lastUpdated
                ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                : 'Analyzing...'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Auto-refresh
          </label>
          <button
            onClick={analyzeCashflow}
            disabled={isAnalyzing}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800">
          {error}
        </div>
      )}

      {analysis && (
        <>
          {/* Health Score */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Cashflow Health Score
              </h3>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {analysis.insights.healthScore}/100
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div
                className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all"
                style={{ width: `${analysis.insights.healthScore}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Net Cashflow</p>
                <p className={`text-lg font-bold ${analysis.insights.netCashflow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{Math.abs(analysis.insights.netCashflow).toLocaleString()}
                  {analysis.insights.netCashflow >= 0 ? (
                    <ArrowUpRight className="w-4 h-4 inline ml-1" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 inline ml-1" />
                  )}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Burn Rate</p>
                <p className="text-lg font-bold text-gray-900">
                  ₹{analysis.insights.burnRate.toLocaleString()}/mo
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Runway</p>
                <p className="text-lg font-bold text-gray-900">
                  {analysis.insights.runway} months
                </p>
              </div>
            </div>
          </div>

          {/* Active Alerts */}
          {analysis.alerts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Active Alerts ({analysis.alerts.length})
              </h3>
              <AnimatePresence>
                {analysis.alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`bg-white rounded-xl border-l-4 ${
                      alert.severity === 'critical'
                        ? 'border-red-500'
                        : alert.severity === 'warning'
                        ? 'border-orange-500'
                        : 'border-blue-500'
                    } p-4 shadow-sm`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)} bg-opacity-10`}>
                        {getSeverityIcon(alert.severity)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {alert.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {alert.message}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            Impact: ₹{alert.impact.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(alert.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-900">
                            <span className="font-semibold">💡 Recommendation: </span>
                            {alert.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Forecasts */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              90-Day Cashflow Forecast
            </h3>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">30 Days</p>
                <p className={`text-xl font-bold ${analysis.projectedBalance30Days >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{Math.abs(analysis.projectedBalance30Days).toLocaleString()}
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">60 Days</p>
                <p className={`text-xl font-bold ${analysis.projectedBalance60Days >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{Math.abs(analysis.projectedBalance60Days).toLocaleString()}
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">90 Days</p>
                <p className={`text-xl font-bold ${analysis.projectedBalance90Days >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{Math.abs(analysis.projectedBalance90Days).toLocaleString()}
                </p>
              </div>
            </div>
            {analysis.shortfallRisk > 50 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-800">
                  <AlertTriangle className="w-4 h-4 inline mr-2" />
                  <span className="font-semibold">High Shortfall Risk: </span>
                  {analysis.shortfallRisk}% probability of cashflow issues in the next 90 days
                </p>
              </div>
            )}
          </div>

          {/* AI Reasoning */}
          {analysis.aiReasoning && (
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border border-purple-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  AI Analysis & Insights
                </h3>
              </div>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {analysis.aiReasoning}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
