import { useEffect, useState } from 'react';
import type { Transaction } from '../lib/api';
import { getTransactions } from '../lib/api';
import { Loader2 } from 'lucide-react';

interface TransactionChartProps {
  accountId: string;
}

export default function TransactionChart({ accountId }: TransactionChartProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, [accountId]);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No transactions found for this account</p>
      </div>
    );
  }

  // Group transactions by month
  const monthlyData = transactions.reduce((acc, transaction) => {
    const createdDate = transaction.createdAt ? new Date(transaction.createdAt as string) : new Date();
    const month = createdDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    if (!acc[month]) {
      acc[month] = { income: 0, expense: 0, count: 0 };
    }
    if (transaction.type === 'income') {
      acc[month].income += transaction.amount;
    } else {
      acc[month].expense += transaction.amount;
    }
    acc[month].count += 1;
    return acc;
  }, {} as Record<string, { income: number; expense: number; count: number }>);

  const months = Object.keys(monthlyData).slice(-6); // Last 6 months
  const maxValue = Math.max(
    ...months.map(month => Math.max(monthlyData[month].income, monthlyData[month].expense))
  );

  // Calculate payment delays
  const delayedTransactions = transactions.filter(t => {
    if (t.status === 'overdue') return true;
    if (t.completedDate && t.dueDate) {
      const completedDate = new Date(t.completedDate as string);
      const dueDate = new Date(t.dueDate as string);
      return completedDate > dueDate;
    }
    return false;
  });

  const onTimeRate = transactions.length > 0 
    ? Math.round(((transactions.length - delayedTransactions.length) / transactions.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-4">Monthly Transaction Volume</h3>
        <div className="flex items-end justify-between h-64 gap-4">
          {months.map((month) => {
            const data = monthlyData[month];
            const incomeHeight = (data.income / maxValue) * 100;
            const expenseHeight = (data.expense / maxValue) * 100;

            return (
              <div key={month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center justify-end h-full gap-1">
                  <div className="w-full flex gap-1 items-end justify-center h-full">
                    {/* Income Bar */}
                    <div className="relative flex-1 flex flex-col justify-end">
                      <div
                        className="bg-green-500 rounded-t transition-all hover:bg-green-600 group relative"
                        style={{ height: `${incomeHeight}%`, minHeight: data.income > 0 ? '8px' : '0' }}
                      >
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          Income: ₹{data.income.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    {/* Expense Bar */}
                    <div className="relative flex-1 flex flex-col justify-end">
                      <div
                        className="bg-red-500 rounded-t transition-all hover:bg-red-600 group relative"
                        style={{ height: `${expenseHeight}%`, minHeight: data.expense > 0 ? '8px' : '0' }}
                      >
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          Expense: ₹{data.expense.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-gray-600 text-center">{month}</span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600">Income</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">Expense</span>
          </div>
        </div>
      </div>

      {/* Payment Timeline */}
      <div className="border-t pt-6">
        <h3 className="text-sm font-medium text-gray-700 mb-4">Recent Transactions Timeline</h3>
        <div className="space-y-3">
          {transactions.slice(0, 10).map((transaction) => {
            let isLate = false;
            let daysLate = 0;
            
            if (transaction.completedDate && transaction.dueDate) {
              const completedDate = new Date(transaction.completedDate as string);
              const dueDate = new Date(transaction.dueDate as string);
              isLate = completedDate > dueDate;
              if (isLate) {
                daysLate = Math.ceil((completedDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
              }
            }

            return (
              <div key={transaction.id} className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                  transaction.status === 'completed' ? 'bg-green-500' :
                  transaction.status === 'pending' ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {transaction.description}
                    </p>
                    <span className={`text-sm font-semibold ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">
                      {transaction.createdAt ? new Date(transaction.createdAt as string).toLocaleDateString() : 'N/A'}
                    </span>
                    {transaction.dueDate ? (
                      <span className="text-xs text-gray-500">
                        Due: {new Date(transaction.dueDate as string).toLocaleDateString()}
                      </span>
                    ) : null}
                    {isLate ? (
                      <span className="text-xs text-red-600 font-medium">
                        ({daysLate} {daysLate === 1 ? 'day' : 'days'} late)
                      </span>
                    ) : null}
                    {transaction.status === 'pending' && (
                      <span className="text-xs text-yellow-600 font-medium">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Stats */}
      <div className="border-t pt-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
            <p className="text-sm text-gray-600">Total Transactions</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{onTimeRate}%</p>
            <p className="text-sm text-gray-600">On-Time Rate</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{delayedTransactions.length}</p>
            <p className="text-sm text-gray-600">Delayed Payments</p>
          </div>
        </div>
      </div>
    </div>
  );
}
