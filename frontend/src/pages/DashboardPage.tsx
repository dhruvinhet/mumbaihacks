import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  IndianRupee, 
  TrendingUp,
  Wallet,
  Receipt,
  Users,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  Send,
  ChevronRight,
  BarChart3,
  Calendar,
  MessageSquare,
  Gift,
  RefreshCw,
  FileText
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { logout } from '../lib/auth';
import { 
  getFinancialSummary, 
  getAlerts,
  generateFinancialAnalysis,
  type FinancialSummary,
  type Alert,
} from '../lib/api';
import toast from 'react-hot-toast';
import BusinessRatingGraph from '../components/BusinessRatingGraph';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, profile, isDevMode, devLogout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [financialData, setFinancialData] = useState<FinancialSummary | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const [summary, alertsList] = await Promise.all([
        getFinancialSummary(),
        getAlerts(false),
      ]);

      setFinancialData(summary);
      setAlerts(alertsList.slice(0, 5));

      // Generate AI insight
      if (summary) {
        generateInsight(summary);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateInsight = async (data: FinancialSummary) => {
    setLoadingInsight(true);
    try {
      const insight = await generateFinancialAnalysis({
        bankBalance: data.currentBalance,
        monthlySales: data.monthlyIncome,
        receivables: data.totalReceivables,
        expenses: data.monthlyExpenses,
        sector: profile?.sector || 'Manufacturing',
      });
      setAiInsight(insight);
    } catch (error) {
      setAiInsight('Your cash flow is healthy. Current balance covers upcoming expenses with a positive outlook for the month.');
    } finally {
      setLoadingInsight(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (isDevMode) {
        devLogout();
      } else {
        await logout();
      }
      navigate('/');
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  // Financial stats from actual data
  const stats = financialData ? [
    {
      title: 'Bank Balance',
      value: financialData.currentBalance,
      change: financialData.currentBalance > 400000 ? '+12%' : '-5%',
      positive: financialData.currentBalance > 400000,
      icon: <Wallet className="w-5 h-5" />,
      color: 'bg-primary-500',
      subtitle: 'from last week'
    },
    {
      title: 'Monthly Sales',
      value: financialData.monthlyIncome,
      change: '+8%',
      positive: true,
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'bg-green-600',
      subtitle: 'from GST data'
    },
    {
      title: 'Receivables',
      value: financialData.totalReceivables,
      change: '3 pending',
      positive: false,
      icon: <Receipt className="w-5 h-5" />,
      color: 'bg-orange-500',
      subtitle: 'to collect'
    },
    {
      title: 'Upcoming Expenses',
      value: financialData.totalPayables,
      change: 'Due in 7 days',
      positive: false,
      icon: <Calendar className="w-5 h-5" />,
      color: 'bg-purple-600',
      subtitle: 'equipment bill'
    },
  ] : [];

  const quickActions = [
    { icon: <Receipt className="w-5 h-5" />, label: 'Add Transaction', href: '/transactions' },
    { icon: <Users className="w-5 h-5" />, label: 'Manage Clients', href: '/clients' },
    { icon: <Send className="w-5 h-5" />, label: 'Send Reminder', href: '/clients' },
    { icon: <BarChart3 className="w-5 h-5" />, label: 'View Reports', href: '/transactions' },
  ];

  const navItems = [
    { icon: <BarChart3 className="w-5 h-5" />, label: 'Dashboard', href: '/dashboard', active: true },
    { icon: <Receipt className="w-5 h-5" />, label: 'Transactions', href: '/transactions' },
    { icon: <Users className="w-5 h-5" />, label: 'Clients', href: '/clients' },
    { icon: <Wallet className="w-5 h-5" />, label: 'Link to Bank', href: '/bank-analysis' },
    { icon: <FileText className="w-5 h-5" />, label: 'Documents', href: '/documents' },
    { icon: <Bell className="w-5 h-5" />, label: 'Alerts', href: '/alerts', badge: alerts.filter(a => !a.isRead).length },
    { icon: <Settings className="w-5 h-5" />, label: 'Settings', href: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-50 transform transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">FinWeave</span>
            </Link>
            <button 
              className="lg:hidden p-1 hover:bg-gray-100 rounded-lg"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-primary-600 font-semibold">
                  {profile?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">
                  {profile?.displayName || user?.email?.split('@')[0]}
                </p>
                <p className="text-sm text-gray-500 truncate">
                  {profile?.businessName || 'Business'}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      item.active 
                        ? 'bg-primary-50 text-primary-600' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium">{item.label}</span>
                    {item.badge ? (
                      <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 lg:px-6 py-4">
            <div className="flex items-center gap-4">
              <button 
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Smart Financial Desk</h1>
                <p className="text-sm text-gray-500">Welcome back, {profile?.displayName || 'User'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={loadDashboardData}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700"
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <Link 
                to="/alerts"
                className="relative p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700"
              >
                <Bell className="w-5 h-5" />
                {alerts.filter(a => !a.isRead).length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </Link>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 lg:p-6 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center text-white`}>
                    {stat.icon}
                  </div>
                  <span className={`text-sm font-medium flex items-center gap-1 ${
                    stat.positive ? 'text-green-600' : 'text-orange-600'
                  }`}>
                    {stat.positive ? <ArrowUpRight className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    {stat.change}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{stat.value.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-gray-400 mt-1">{stat.subtitle}</p>
              </motion.div>
            ))}
          </div>

          {/* AI Insight Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-primary-50 rounded-2xl p-6 border border-primary-100"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center text-white flex-shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900">AI Financial Insight</h3>
                  <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">Powered by Gemini</span>
                </div>
                {loadingInsight ? (
                  <div className="flex items-center gap-2 text-gray-500">
                    <div className="w-4 h-4 border-2 border-primary-300 border-t-primary-600 rounded-full animate-spin"></div>
                    <span>Analyzing your financial data...</span>
                  </div>
                ) : (
                  <p className="text-gray-700 leading-relaxed">
                    {aiInsight || 'Cash flow trend shows a likely shortfall next month due to the bulk raw material purchase. Consider a working capital line or adjusting payment terms with suppliers.'}
                  </p>
                )}
              </div>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card"
            >
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action) => (
                  <Link
                    key={action.label}
                    to={action.href}
                    className="flex flex-col items-center gap-2 p-4 bg-gray-50 hover:bg-primary-50 rounded-xl transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-primary-100 flex items-center justify-center text-gray-600 group-hover:text-primary-600 transition-colors shadow-sm">
                      {action.icon}
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700 text-center">
                      {action.label}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Recent Alerts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card lg:col-span-2"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Recent Alerts</h3>
                <Link to="/alerts" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                  View all <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-3">
                {alerts.length > 0 ? alerts.slice(0, 3).map((alert, index) => (
                  <div 
                    key={alert.id || index}
                    className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
                      !alert.isRead ? 'bg-primary-50' : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      alert.type === 'subsidy' ? 'bg-green-100 text-green-600' :
                      alert.type === 'payment_due' ? 'bg-orange-100 text-orange-600' :
                      alert.type === 'cashflow_warning' ? 'bg-red-100 text-red-600' :
                      'bg-primary-100 text-primary-600'
                    }`}>
                      {alert.type === 'subsidy' ? <Gift className="w-4 h-4" /> :
                       alert.type === 'payment_due' ? <Clock className="w-4 h-4" /> :
                       alert.type === 'cashflow_warning' ? <AlertTriangle className="w-4 h-4" /> :
                       <Sparkles className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm">{alert.title}</p>
                      <p className="text-sm text-gray-600 line-clamp-1">{alert.message}</p>
                    </div>
                    {alert.actionRequired && (
                      <button className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-lg hover:bg-primary-200 transition-colors">
                        Action
                      </button>
                    )}
                  </div>
                )) : (
                  // Demo alerts if no real data
                  <>
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-green-50">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-green-100 text-green-600">
                        <Gift className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">Capital Subsidy Available!</p>
                        <p className="text-sm text-gray-600">Your business qualifies for CLCSS - up to ₹15 lakhs</p>
                      </div>
                      <button className="text-xs bg-green-200 text-green-700 px-2 py-1 rounded-lg">
                        Apply Now
                      </button>
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-orange-50">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-orange-100 text-orange-600">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">Payment Overdue</p>
                        <p className="text-sm text-gray-600">Client X is 15 days late on ₹10,000</p>
                      </div>
                      <button className="text-xs bg-orange-200 text-orange-700 px-2 py-1 rounded-lg">
                        Send Reminder
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>

          {/* AI-Powered Business Rating */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <BusinessRatingGraph />
          </motion.div>

          {/* WhatsApp Integration Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-green-600 rounded-2xl p-6 text-white"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-1">WhatsApp Daily Updates</h3>
                <p className="text-green-100">Get daily financial summaries and alerts right on WhatsApp</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 max-w-xs hidden md:block">
                <p className="text-sm mb-2">📊 <strong>Daily Update</strong></p>
                <p className="text-xs text-green-100">
                  You collected ₹50,000 from clients today, 10% higher than average. Cashflow is healthy. No alerts. ✅
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
