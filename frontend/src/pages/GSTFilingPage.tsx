import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  Calendar,
  TrendingDown,
  Loader,
  RefreshCw,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import * as api from '../lib/api';
import type { GSTReturn, GSTAgentAction } from '../lib/api';

export default function GSTFilingPage() {
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [gstReturn, setGstReturn] = useState<GSTReturn | null>(null);

  const handleAnalyzeGST = async () => {
    setAnalyzing(true);
    try {
      const analysis = await api.analyzeGST(selectedMonth);
      toast.success(`GST Analysis Complete! Found ${analysis.redFlags.length} issues and ${analysis.optimizations.length} optimizations`);
      // Fetch the draft return
      await handleGetGSTReturn();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to analyze GST');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAutoDraft = async () => {
    setLoading(true);
    try {
      const draft = await api.autoDraftGST(selectedMonth);
      setGstReturn(draft);
      toast.success('GST Return Auto-Drafted!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to draft GST return');
    } finally {
      setLoading(false);
    }
  };

  const handleGetGSTReturn = async () => {
    setLoading(true);
    try {
      const data = await api.getGSTReturn(selectedMonth);
      setGstReturn(data);
    } catch (error) {
      console.error('No GST return found for this month:', error);
      setGstReturn(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary-600" />
            Agentic GST Filing
          </h1>
          <p className="text-gray-600 mt-2">
            AI-powered autonomous GST return preparation with error detection and optimization
          </p>
        </div>

        {/* Month Selector */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4">
            <Calendar className="w-5 h-5 text-gray-600" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Filing Month
              </label>
              <input
                type="month"
                aria-label="Select GST filing month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleGetGSTReturn}
              disabled={loading}
              className="ml-auto px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Load Return
            </button>
            <button
              onClick={handleAnalyzeGST}
              disabled={analyzing}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              {analyzing ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {analyzing ? 'Analyzing...' : 'Analyze GST'}
            </button>
            <button
              onClick={handleAutoDraft}
              disabled={loading}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
            >
              {loading ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              {loading ? 'Drafting...' : 'Auto-Draft Return'}
            </button>
          </div>
        </div>

        {/* GST Return Display */}
        {gstReturn && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <div className="text-sm text-gray-600 mb-1">Total Sales</div>
                <div className="text-2xl font-bold text-gray-900">
                  ₹{gstReturn.totalSales?.toLocaleString('en-IN')}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <div className="text-sm text-gray-600 mb-1">GST Collected</div>
                <div className="text-2xl font-bold text-blue-600">
                  ₹{gstReturn.gstCollected?.toLocaleString('en-IN')}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <div className="text-sm text-gray-600 mb-1">Input Credit</div>
                <div className="text-2xl font-bold text-green-600">
                  ₹{gstReturn.inputTaxCredit?.toLocaleString('en-IN')}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <div className="text-sm text-gray-600 mb-1">Net Payable</div>
                <div className="text-2xl font-bold text-primary-600">
                  ₹{gstReturn.netLiability?.toLocaleString('en-IN')}
                </div>
              </motion.div>
            </div>

            {/* Status Badge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {gstReturn.status === 'filed' ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : gstReturn.status === 'error' ? (
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  ) : (
                    <FileText className="w-6 h-6 text-gray-600" />
                  )}
                  <div>
                    <div className="font-semibold text-gray-900">
                      Status:{' '}
                      <span
                        className={`${
                          gstReturn.status === 'filed'
                            ? 'text-green-600'
                            : gstReturn.status === 'error'
                            ? 'text-red-600'
                            : 'text-gray-600'
                        }`}
                      >
                        {gstReturn.status?.toUpperCase()}
                      </span>
                    </div>
                    {gstReturn.arn && (
                      <div className="text-sm text-gray-600">ARN: {gstReturn.arn}</div>
                    )}
                  </div>
                </div>
                {gstReturn.filedAt && (
                  <div className="text-sm text-gray-600">
                    Filed: {new Date(gstReturn.filedAt._seconds * 1000).toLocaleDateString()}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Red Flags */}
            {gstReturn.redFlags && gstReturn.redFlags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-xl p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <h3 className="font-semibold text-red-900">Red Flags Detected</h3>
                </div>
                <ul className="space-y-2">
                  {gstReturn.redFlags.map((flag: string, idx: number) => (
                    <li key={idx} className="text-red-800 flex items-start gap-2">
                      <span className="mt-1">•</span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Optimizations */}
            {gstReturn.optimizations && gstReturn.optimizations.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-yellow-50 border border-yellow-200 rounded-xl p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-yellow-600" />
                  <h3 className="font-semibold text-yellow-900">Tax Optimization Suggestions</h3>
                </div>
                <ul className="space-y-2">
                  {gstReturn.optimizations.map((opt: string, idx: number) => (
                    <li key={idx} className="text-yellow-800 flex items-start gap-2">
                      <span className="mt-1">💡</span>
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Agent Actions Log */}
            {gstReturn.agentActions && gstReturn.agentActions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingDown className="w-5 h-5 text-primary-600" />
                  <h3 className="font-semibold text-gray-900">Agent Actions</h3>
                </div>
                <div className="space-y-3">
                  {gstReturn.agentActions.map((action: GSTAgentAction, idx: number) => (
                    <div key={idx} className="border-l-4 border-primary-400 pl-4 py-2">
                      <div className="font-medium text-gray-900">{action.action}</div>
                      <div className="text-sm text-gray-600 mt-1">{action.reasoning}</div>
                      <div className="flex items-center gap-2 mt-2">
                        {action.executed ? (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            ✓ Executed
                          </span>
                        ) : (
                          <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                            Pending
                          </span>
                        )}
                        {action.timestamp && (
                          <span className="text-xs text-gray-500">
                            {new Date(action.timestamp._seconds * 1000).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!loading && !gstReturn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-xl shadow-sm p-12 text-center"
          >
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No GST Return Found</h3>
            <p className="text-gray-600 mb-6">
              Click "Analyze GST" or "Auto-Draft Return" to prepare your GST filing for {selectedMonth}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
