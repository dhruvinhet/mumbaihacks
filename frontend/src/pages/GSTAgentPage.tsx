import { useState, useEffect, useCallback } from 'react';
import { FileText, Calendar, TrendingUp, AlertTriangle, CheckCircle, Bot, Zap, DollarSign } from 'lucide-react';
import type { User } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import type { GSTReturn } from '../lib/api';

export default function GSTAgentPage() {
  const { user } = useAuth();
  const [currentReturn, setCurrentReturn] = useState<GSTReturn | null>(null);
  const [gstHistory, setGSTHistory] = useState<GSTReturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafting, setDrafting] = useState(false);
  const [autoFileEnabled, setAutoFileEnabled] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const loadGSTData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/getGSTReturnApi?month=${selectedMonth}`,
        {
          headers: {
            Authorization: `Bearer ${await (user as User).getIdToken()}`,
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setCurrentReturn(data.data);
      } else {
        setCurrentReturn(null);
      }
    } catch (error) {
      console.error('Error loading GST data:', error);
      setCurrentReturn(null);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, user]);

  const loadGSTHistory = useCallback(async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/getGSTHistoryApi?limit=12`,
        {
          headers: {
            Authorization: `Bearer ${await (user as User).getIdToken()}`,
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setGSTHistory(data.data);
      }
    } catch (error) {
      console.error('Error loading GST history:', error);
    }
  }, [user]);

  const loadPreferences = useCallback(async () => {
    // TODO: Load from user profile
    setAutoFileEnabled(false);
  }, []);

  useEffect(() => {
    if (user) {
      loadGSTData();
      loadGSTHistory();
      loadPreferences();
    }
  }, [user, selectedMonth, loadGSTData, loadGSTHistory, loadPreferences]);

  const handleAutoDraft = async () => {
    try {
      setDrafting(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/autoDraftGSTApi`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${await (user as User).getIdToken()}`,
          },
          body: JSON.stringify({ month: selectedMonth }),
        }
      );
      const data = await response.json();
      if (data.success) {
        setCurrentReturn(data.data);
      }
    } catch (error) {
      console.error('Error drafting GST:', error);
    } finally {
      setDrafting(false);
    }
  };

  const handleToggleAutoFile = async () => {
    try {
      const newValue = !autoFileEnabled;
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/updateGSTPreferencesApi`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${await (user as User).getIdToken()}`,
          },
          body: JSON.stringify({ autoFile: newValue }),
        }
      );
      const data = await response.json();
      if (data.success) {
        setAutoFileEnabled(newValue);
      }
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  };

  const getDueDate = (month: string) => {
    const [year, monthNum] = month.split('-').map(Number);
    return new Date(year, monthNum, 20).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDaysUntilDue = (month: string) => {
    const [year, monthNum] = month.split('-').map(Number);
    const dueDate = new Date(year, monthNum, 20);
    const today = new Date();
    const diff = dueDate.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading GST data...</p>
        </div>
      </div>
    );
  }

  const daysUntilDue = getDaysUntilDue(selectedMonth);
  const isOverdue = daysUntilDue < 0;
  const isUrgent = daysUntilDue >= 0 && daysUntilDue <= 3;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bot className="w-8 h-8 text-primary-500" />
            Agentic GST Filing
          </h1>
          <p className="text-gray-600 mt-1">
            Autonomous GST preparation, optimization, and filing
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoFileEnabled}
              onChange={handleToggleAutoFile}
              className="w-4 h-4 text-primary-500 rounded focus:ring-primary-500"
            />
            <span className="text-sm text-gray-700">
              <Zap className="w-4 h-4 inline mr-1" />
              Auto-File GST
            </span>
          </label>
          
          <select
            aria-label="Select GST filing month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {generateMonthOptions().map((month) => (
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filing Status Banner */}
      {currentReturn && (
        <div
          className={`p-4 rounded-lg border-l-4 ${
            currentReturn.status === 'filed'
              ? 'bg-green-50 border-green-500'
              : isOverdue
              ? 'bg-red-50 border-red-500'
              : isUrgent
              ? 'bg-amber-50 border-amber-500'
              : 'bg-blue-50 border-blue-500'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {currentReturn.status === 'filed' ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : isOverdue ? (
                <AlertTriangle className="w-6 h-6 text-red-600" />
              ) : (
                <Calendar className="w-6 h-6 text-blue-600" />
              )}
              
              <div>
                <h3 className="font-semibold text-gray-900">
                  {currentReturn.status === 'filed'
                    ? `GST Filed Successfully`
                    : isOverdue
                    ? `GST Filing Overdue!`
                    : `GST Due: ${getDueDate(selectedMonth)}`}
                </h3>
                <p className="text-sm text-gray-600">
                  {currentReturn.status === 'filed'
                    ? `ARN: ${currentReturn.arn} • Filed on ${new Date(
                        (currentReturn.filedAt?._seconds || 0) * 1000
                      ).toLocaleDateString()}`
                    : isOverdue
                    ? `${Math.abs(daysUntilDue)} days overdue • Penalty: ₹${Math.abs(daysUntilDue) * 200}/day`
                    : `${daysUntilDue} days remaining`}
                </p>
              </div>
            </div>

            {currentReturn.status === 'draft' && (
              <button
                onClick={handleAutoDraft}
                disabled={drafting}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50"
              >
                {drafting ? 'Filing...' : 'File Now'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* No Data - Generate Draft */}
      {!currentReturn && (
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-8 text-center">
          <Bot className="w-16 h-16 text-primary-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No GST Return for {formatMonth(selectedMonth)}
          </h3>
          <p className="text-gray-600 mb-6">
            Let the AI agent automatically prepare your GST return from your transactions
          </p>
          <button
            onClick={handleAutoDraft}
            disabled={drafting}
            className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Zap className="w-5 h-5" />
            {drafting ? 'Preparing...' : 'Auto-Generate GST Return'}
          </button>
        </div>
      )}

      {/* Main Content */}
      {currentReturn && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* GST Summary */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-500" />
              GST Summary
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Total Sales</span>
                <span className="font-semibold">
                  ₹{currentReturn.totalSales.toLocaleString('en-IN')}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Total Purchases</span>
                <span className="font-semibold">
                  ₹{currentReturn.totalPurchases.toLocaleString('en-IN')}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">GST Collected</span>
                <span className="font-semibold text-green-600">
                  +₹{currentReturn.gstCollected.toLocaleString('en-IN')}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Input Tax Credit</span>
                <span className="font-semibold text-blue-600">
                  -₹{currentReturn.inputTaxCredit.toLocaleString('en-IN')}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-3 bg-primary-50 rounded-lg px-4 mt-4">
                <span className="font-semibold text-gray-900">Net GST Payable</span>
                <span className="text-xl font-bold text-primary-600">
                  ₹{currentReturn.netLiability.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Agent Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary-500" />
              Agent Actions
            </h3>
            
            <div className="space-y-3">
              {currentReturn.agentActions.length === 0 ? (
                <p className="text-gray-500 text-sm">No actions taken yet</p>
              ) : (
                currentReturn.agentActions.map((action, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border ${
                      action.executed
                        ? 'bg-green-50 border-green-200'
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {action.executed ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-sm text-gray-900">
                          {formatActionType(action.action)}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">{action.reasoning}</p>
                        {action.executed && (
                          <p className="text-xs text-green-700 mt-1">
                            ✓ Action completed successfully
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Optimizations */}
          {currentReturn.optimizations.length > 0 && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-sm p-6 border border-green-200">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Tax Savings Found
              </h3>
              
              <ul className="space-y-2">
                {currentReturn.optimizations.map((opt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <DollarSign className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{opt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Red Flags */}
          {currentReturn.redFlags.length > 0 && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl shadow-sm p-6 border border-amber-200">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Attention Required
              </h3>
              
              <ul className="space-y-2">
                {currentReturn.redFlags.map((flag, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* GST History */}
      {gstHistory.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Filing History</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 text-sm font-semibold text-gray-700">Month</th>
                  <th className="text-right py-2 px-4 text-sm font-semibold text-gray-700">Sales</th>
                  <th className="text-right py-2 px-4 text-sm font-semibold text-gray-700">Net Liability</th>
                  <th className="text-center py-2 px-4 text-sm font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {gstHistory.map((item) => (
                  <tr key={item.month} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm">{formatMonth(item.month)}</td>
                    <td className="py-3 px-4 text-sm text-right">
                      ₹{item.totalSales.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-sm text-right font-semibold">
                      ₹{item.netLiability.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === 'filed'
                            ? 'bg-green-100 text-green-700'
                            : item.status === 'draft'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper functions
function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function generateMonthOptions(): string[] {
  const options: string[] = [];
  const now = new Date();
  
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    options.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }
  
  return options;
}

function formatMonth(month: string): string {
  const [year, monthNum] = month.split('-');
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function formatActionType(action: string): string {
  return action.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
}
