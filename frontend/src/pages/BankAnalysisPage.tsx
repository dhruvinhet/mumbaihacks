import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  TrendingUp,
  CheckCircle,
  Building2,
  RefreshCw,
  Sparkles,
  BarChart3,
  Loader2,
  Plus,
  X,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  getBankAccounts,
  saveBankAccount,
  syncBankTransactions,
  analyzeTransactionPatterns
} from '../lib/api';
import TransactionChart from '../components/TransactionChart';
import toast from 'react-hot-toast';

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: 'savings' | 'current';
  isLinked: boolean;
  currentBalance: number;
  lastSynced?: Date;
}

interface TransactionAnalysis {
  creditScore: number;
  scoreChange: number;
  insights: string[];
  patterns: {
    avgTransactionSize: number;
    onTimePaymentRate: number;
    latePaymentRate: number;
    totalTransactions: number;
    avgDelayDays: number;
    spendingTrend: 'increasing' | 'decreasing' | 'stable';
    categoryBreakdown: { category: string; percentage: number }[];
  };
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
}

export default function BankAnalysisPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<TransactionAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    accountType: 'current' as 'savings' | 'current',
  });

  useEffect(() => {
    loadBankAccounts();
  }, []);

  const loadBankAccounts = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const data = await getBankAccounts();
      setAccounts(data);
      if (data.length > 0 && !selectedAccount) {
        setSelectedAccount(data[0].id);
      }
    } catch (error) {
      console.error('Error loading bank accounts:', error);
      toast.error('Failed to load bank accounts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;

    try {
      await saveBankAccount({
        ...formData,
        isLinked: true,
        currentBalance: 0,
        lastUpdated: new Date(),
      });
      toast.success('Bank account added successfully!');
      setShowAddModal(false);
      setFormData({
        bankName: '',
        accountNumber: '',
        ifscCode: '',
        accountType: 'current',
      });
      loadBankAccounts();
    } catch (error) {
      console.error('Error adding bank account:', error);
      toast.error('Failed to add bank account');
    }
  };

  const handleSyncTransactions = async () => {
    if (!selectedAccount) return;

    setIsSyncing(true);
    try {
      await syncBankTransactions(selectedAccount);
      toast.success('Transactions synced successfully!');
      loadBankAccounts();
    } catch (error) {
      console.error('Error syncing transactions:', error);
      toast.error('Failed to sync transactions');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedAccount || !user) return;

    setIsAnalyzing(true);
    try {
      const result = await analyzeTransactionPatterns(user.uid, selectedAccount);
      setAnalysis(result);
      toast.success('Analysis complete!');
    } catch (error) {
      console.error('Error analyzing transactions:', error);
      toast.error('Failed to analyze transactions');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600';
    if (score >= 650) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 750) return 'bg-green-100';
    if (score >= 650) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getRiskColor = (risk: string) => {
    if (risk === 'low') return 'text-green-600 bg-green-100';
    if (risk === 'medium') return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">
                <ChevronLeft className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Link to Bank</h1>
                <p className="text-sm text-gray-600">Transaction patterns & credit insights</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Account
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          </div>
        ) : accounts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-12 text-center"
          >
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No Bank Accounts</h2>
            <p className="text-gray-600 mb-6">Connect your bank account to start analyzing transaction patterns</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Bank Account
            </button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {/* Account Selector */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Select Bank Account</h2>
                <button
                  onClick={handleSyncTransactions}
                  disabled={isSyncing || !selectedAccount}
                  className="btn-secondary flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Syncing...' : 'Sync Transactions'}
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {accounts.map((account) => (
                  <div
                    key={account.id}
                    onClick={() => setSelectedAccount(account.id)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedAccount === account.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <Building2 className={`w-6 h-6 ${
                        selectedAccount === account.id ? 'text-primary-600' : 'text-gray-400'
                      }`} />
                      {account.isLinked && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{account.bankName}</h3>
                    <p className="text-sm text-gray-600 mb-2">****{account.accountNumber.slice(-4)}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 capitalize">{account.accountType}</span>
                      {account.lastSynced && (
                        <span className="text-xs text-gray-500">
                          Synced {new Date(account.lastSynced).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Transaction Chart */}
            {selectedAccount && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Transaction Overview</h2>
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze with AI
                      </>
                    )}
                  </button>
                </div>
                
                <TransactionChart accountId={selectedAccount} />
              </motion.div>
            )}

            {/* AI Analysis Results */}
            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                {/* Credit Score */}
                <div className="card p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <Sparkles className="w-6 h-6 text-primary-600" />
                    <h2 className="text-lg font-semibold text-gray-900">AI-Powered Credit Analysis</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Credit Score */}
                    <div className={`p-6 rounded-xl ${getScoreBgColor(analysis.creditScore)}`}>
                      <p className="text-sm font-medium text-gray-600 mb-2">Credit Score</p>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-4xl font-bold ${getScoreColor(analysis.creditScore)}`}>
                          {analysis.creditScore}
                        </span>
                        <span className="text-sm text-gray-500">/ 850</span>
                      </div>
                      {analysis.scoreChange !== 0 && (
                        <div className={`flex items-center gap-1 mt-2 ${
                          analysis.scoreChange > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {analysis.scoreChange > 0 ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4" />
                          )}
                          <span className="text-sm font-medium">
                            {Math.abs(analysis.scoreChange)} points
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Risk Level */}
                    <div className="p-6 bg-gray-50 rounded-xl">
                      <p className="text-sm font-medium text-gray-600 mb-2">Risk Level</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${
                        getRiskColor(analysis.riskLevel)
                      }`}>
                        {analysis.riskLevel}
                      </span>
                    </div>

                    {/* Payment Rate */}
                    <div className="p-6 bg-gray-50 rounded-xl">
                      <p className="text-sm font-medium text-gray-600 mb-2">On-Time Payment Rate</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold text-gray-900">
                          {analysis.patterns.onTimePaymentRate}
                        </span>
                        <span className="text-sm text-gray-500">%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Summary</h3>
                  <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
                </div>

                {/* Patterns & Insights */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Key Patterns */}
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-primary-600" />
                      Transaction Patterns
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Total Transactions</span>
                        <span className="font-semibold text-gray-900">{analysis.patterns.totalTransactions}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Avg Transaction Size</span>
                        <span className="font-semibold text-gray-900">
                          ₹{analysis.patterns.avgTransactionSize.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Late Payment Rate</span>
                        <span className="font-semibold text-red-600">{analysis.patterns.latePaymentRate}%</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Avg Delay (Days)</span>
                        <span className="font-semibold text-gray-900">{analysis.patterns.avgDelayDays}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Spending Trend</span>
                        <span className={`font-semibold capitalize ${
                          analysis.patterns.spendingTrend === 'increasing' ? 'text-red-600' :
                          analysis.patterns.spendingTrend === 'decreasing' ? 'text-green-600' :
                          'text-gray-900'
                        }`}>
                          {analysis.patterns.spendingTrend}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Insights & Recommendations */}
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary-600" />
                      AI Insights
                    </h3>
                    <div className="space-y-4">
                      {analysis.insights.map((insight, index) => (
                        <div key={index} className="flex gap-3">
                          <TrendingUp className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">{insight}</p>
                        </div>
                      ))}
                    </div>

                    <h4 className="text-md font-semibold text-gray-900 mt-6 mb-3">Recommendations</h4>
                    <div className="space-y-3">
                      {analysis.recommendations.map((rec, index) => (
                        <div key={index} className="flex gap-3">
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Category Breakdown */}
                {analysis.patterns.categoryBreakdown.length > 0 && (
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h3>
                    <div className="space-y-3">
                      {analysis.patterns.categoryBreakdown.map((cat, index) => (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                            <span className="text-sm text-gray-600">{cat.percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary-600 h-2 rounded-full transition-all"
                              style={{ width: `${cat.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}
      </main>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Add Bank Account</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                  className="input w-full"
                  placeholder="e.g., HDFC Bank"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  className="input w-full"
                  placeholder="Enter account number"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  IFSC Code
                </label>
                <input
                  type="text"
                  value={formData.ifscCode}
                  onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                  className="input w-full"
                  placeholder="e.g., HDFC0001234"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Type
                </label>
                <select
                  value={formData.accountType}
                  onChange={(e) => setFormData({ ...formData, accountType: e.target.value as 'savings' | 'current' })}
                  className="input w-full"
                >
                  <option value="current">Current Account</option>
                  <option value="savings">Savings Account</option>
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> In production, this would initiate a secure bank account linking flow.
                  For now, we'll create a placeholder account for testing.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Add Account
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
