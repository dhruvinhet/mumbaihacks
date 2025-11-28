import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChevronLeft,
  Bell,
  Gift,
  Clock,
  AlertTriangle,
  Sparkles,
  CheckCircle,
  ExternalLink,
  FileText
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getAlerts, markAlertAsRead, type Alert } from '../lib/api';
import toast from 'react-hot-toast';

export default function AlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (user) {
      loadAlerts();
    }
  }, [user, filter]);

  const loadAlerts = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getAlerts(filter === 'unread');
      setAlerts(data);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (alertId: string) => {
    try {
      await markAlertAsRead(alertId);
      loadAlerts();
      toast.success('Marked as read');
    } catch (error) {
      toast.error('Failed to update alert');
    }
  };

  // Demo alerts if none exist
  const demoAlerts: Alert[] = [
    {
      id: '1',
      userId: '',
      type: 'subsidy',
      title: 'Capital Subsidy Available! 🎉',
      message: 'Your Manufacturing business in Maharashtra qualifies for the Credit Linked Capital Subsidy Scheme (CLCSS). You could receive up to ₹15 lakhs for technology upgradation. Apply before March 31, 2025.',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      actionType: 'apply_subsidy',
      createdAt: { toDate: () => new Date() } as any,
    },
    {
      id: '2',
      userId: '',
      type: 'payment_due',
      title: 'Payment Overdue - Gupta Steel Industries',
      message: 'Payment of ₹85,000 from Gupta Steel Industries is 15 days overdue. Would you like to send a WhatsApp reminder?',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      actionType: 'send_reminder',
      createdAt: { toDate: () => new Date(Date.now() - 86400000) } as any,
    },
    {
      id: '3',
      userId: '',
      type: 'cashflow_warning',
      title: 'Cash Flow Alert',
      message: 'Based on your upcoming expenses and current receivables, there might be a cash flow shortfall next month. Consider following up on pending payments or exploring working capital options.',
      priority: 'medium',
      isRead: false,
      actionRequired: false,
      createdAt: { toDate: () => new Date(Date.now() - 172800000) } as any,
    },
    {
      id: '4',
      userId: '',
      type: 'gst_reminder',
      title: 'GST Filing Reminder',
      message: 'GSTR-3B for November 2025 is due on December 20th. Ensure all invoices are recorded before filing.',
      priority: 'medium',
      isRead: true,
      actionRequired: true,
      actionType: 'file_gst',
      createdAt: { toDate: () => new Date(Date.now() - 259200000) } as any,
    },
    {
      id: '5',
      userId: '',
      type: 'insight',
      title: 'Weekly Financial Summary',
      message: 'Your collections this week were ₹2,45,000, 18% higher than last week. Top client: DEF Industries. Keep up the good work!',
      priority: 'low',
      isRead: true,
      actionRequired: false,
      createdAt: { toDate: () => new Date(Date.now() - 604800000) } as any,
    },
  ];

  const displayAlerts = alerts.length > 0 ? alerts : demoAlerts;
  const filteredAlerts = filter === 'unread' 
    ? displayAlerts.filter(a => !a.isRead)
    : displayAlerts;

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'subsidy':
        return <Gift className="w-5 h-5" />;
      case 'payment_due':
        return <Clock className="w-5 h-5" />;
      case 'cashflow_warning':
        return <AlertTriangle className="w-5 h-5" />;
      case 'gst_reminder':
        return <FileText className="w-5 h-5" />;
      case 'insight':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getAlertColor = (type: Alert['type']) => {
    switch (type) {
      case 'subsidy':
        return 'bg-green-100 text-green-600';
      case 'payment_due':
        return 'bg-orange-100 text-orange-600';
      case 'cashflow_warning':
        return 'bg-red-100 text-red-600';
      case 'gst_reminder':
        return 'bg-primary-100 text-primary-600';
      case 'insight':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getActionButton = (alert: Alert) => {
    switch (alert.actionType) {
      case 'apply_subsidy':
        return (
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
            Apply Now
            <ExternalLink className="w-4 h-4" />
          </button>
        );
      case 'send_reminder':
        return (
          <button className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium">
            Send Reminder
          </button>
        );
      case 'file_gst':
        return (
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm font-medium">
            File GST
            <ExternalLink className="w-4 h-4" />
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="flex items-center justify-between px-4 lg:px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Alerts & Notifications</h1>
              <p className="text-sm text-gray-500">Stay on top of your finances</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {displayAlerts.filter(a => !a.isRead).length} unread
            </span>
          </div>
        </div>
      </header>

      <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
        {/* Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              filter === 'all' 
                ? 'bg-primary-100 text-primary-700' 
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            All Alerts
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              filter === 'unread' 
                ? 'bg-primary-100 text-primary-700' 
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            Unread
          </button>
        </div>

        {/* Alerts List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="spinner mx-auto mb-4"></div>
              <p className="text-gray-500">Loading alerts...</p>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="text-center py-12 card">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
              <p className="text-gray-500">No {filter === 'unread' ? 'unread ' : ''}alerts at the moment.</p>
            </div>
          ) : (
            filteredAlerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`card ${!alert.isRead ? 'border-l-4 border-l-primary-500' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getAlertColor(alert.type)}`}>
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                        <p className="text-gray-600 mt-1">{alert.message}</p>
                      </div>
                      {!alert.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(alert.id)}
                          className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-sm text-gray-400">
                        {alert.createdAt?.toDate?.()?.toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) || 'Just now'}
                      </span>
                      {alert.actionRequired && getActionButton(alert)}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
