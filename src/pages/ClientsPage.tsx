import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus,
  Search,
  Phone,
  Mail,
  ChevronLeft,
  IndianRupee,
  Clock,
  CheckCircle,
  MoreVertical,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getClients, createClient, generatePaymentReminder, type Client } from '../lib/api';
import toast from 'react-hot-toast';

export default function ClientsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newClient, setNewClient] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  useEffect(() => {
    if (user) {
      loadClients();
    }
  }, [user]);

  const loadClients = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddClient = async () => {
    if (!user || !newClient.name || !newClient.phone) {
      toast.error('Name and phone are required');
      return;
    }

    try {
      await createClient({
        name: newClient.name,
        phone: newClient.phone,
        email: newClient.email || undefined,
        address: newClient.address || undefined,
        totalReceivables: 0,
      });
      toast.success('Client added successfully');
      setShowAddModal(false);
      setNewClient({ name: '', phone: '', email: '', address: '' });
      loadClients();
    } catch (error) {
      toast.error('Failed to add client');
    }
  };

  const sendReminder = async (client: Client) => {
    try {
      const message = await generatePaymentReminder(client.name, client.totalReceivables, 15);
      toast.success('Reminder generated! Check WhatsApp to send.');
      console.log('Generated reminder:', message);
      // In production, this would integrate with WhatsApp API
    } catch (error) {
      toast.error('Failed to generate reminder');
    }
  };

  // Demo clients if none exist
  const demoClients: Client[] = [
    { id: '1', userId: '', name: 'ABC Corporation', phone: '9876543210', email: 'abc@corp.com', totalReceivables: 85000, createdAt: {} as any },
    { id: '2', userId: '', name: 'XYZ Limited', phone: '9876543211', email: 'xyz@ltd.com', totalReceivables: 45000, createdAt: {} as any },
    { id: '3', userId: '', name: 'DEF Industries', phone: '9876543212', email: 'def@ind.com', totalReceivables: 0, createdAt: {} as any },
    { id: '4', userId: '', name: 'PQR Traders', phone: '9876543213', email: 'pqr@trade.com', totalReceivables: 100000, createdAt: {} as any },
  ];

  const displayClients = clients.length > 0 ? clients : demoClients;
  const filteredClients = displayClients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const totalReceivables = displayClients.reduce((sum, c) => sum + c.totalReceivables, 0);
  const clientsWithDues = displayClients.filter(c => c.totalReceivables > 0).length;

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
              <h1 className="text-xl font-bold text-gray-900">Clients</h1>
              <p className="text-sm text-gray-500">Manage your clients & receivables</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Client
          </button>
        </div>
      </header>

      <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Receivables</p>
                <p className="text-2xl font-bold text-primary-600">₹{totalReceivables.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Clients with Dues</p>
                <p className="text-2xl font-bold text-orange-600">{clientsWithDues}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Clients</p>
                <p className="text-2xl font-bold text-green-600">{displayClients.length}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-primary-100 focus:border-primary-400 outline-none"
          />
        </div>

        {/* Clients List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid md:grid-cols-2 gap-4"
        >
          {isLoading ? (
            <div className="col-span-2 text-center py-12">
              <div className="spinner mx-auto mb-4"></div>
              <p className="text-gray-500">Loading clients...</p>
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="col-span-2 text-center py-12">
              <p className="text-gray-500">No clients found</p>
            </div>
          ) : (
            filteredClients.map((client, index) => (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-lg">
                      {client.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{client.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Phone className="w-3 h-3" />
                        {client.phone}
                      </div>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-gray-100 rounded-lg">
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                {client.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <Mail className="w-4 h-4" />
                    {client.email}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">Outstanding</p>
                    <p className={`font-semibold ${client.totalReceivables > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                      ₹{client.totalReceivables.toLocaleString('en-IN')}
                    </p>
                  </div>
                  {client.totalReceivables > 0 && (
                    <button
                      onClick={() => sendReminder(client)}
                      className="flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Send Reminder
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Client</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  className="input-field"
                  placeholder="ABC Corporation"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  className="input-field"
                  placeholder="9876543210"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newClient.email}
                  onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  className="input-field"
                  placeholder="contact@company.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  className="input-field"
                  rows={2}
                  placeholder="Business address"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleAddClient}
                className="btn-primary flex-1"
              >
                Add Client
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
