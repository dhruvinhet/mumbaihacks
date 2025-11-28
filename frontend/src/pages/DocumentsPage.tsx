import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Upload,
  File,
  FileText,
  Receipt,
  Building2,
  Download,
  Trash2,
  Plus,
  Check,
  X,
  ExternalLink,
  Link2,
  Database,
  Loader2,
  Calendar,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { 
  uploadDocument, 
  getDocuments, 
  deleteDocument,
  getDataConnections,
  createDataConnection,
  deleteDataConnection
} from '../lib/api';
import toast from 'react-hot-toast';

interface Document {
  id: string;
  name: string;
  type: 'bank_statement' | 'invoice' | 'receipt' | 'gst_return' | 'other';
  size: number;
  uploadedAt: Date;
  url: string;
}

interface DataConnection {
  id: string;
  type: 'bank' | 'accounting' | 'gst' | 'payment_gateway';
  name: string;
  status: 'connected' | 'disconnected' | 'pending';
  connectedAt?: Date;
  lastSync?: Date;
}

const DOCUMENT_TYPES = [
  { value: 'bank_statement', label: 'Bank Statement', icon: Building2 },
  { value: 'invoice', label: 'Invoice', icon: FileText },
  { value: 'receipt', label: 'Receipt', icon: Receipt },
  { value: 'gst_return', label: 'GST Return', icon: FileSpreadsheet },
  { value: 'other', label: 'Other', icon: File },
];

const DATA_SOURCES = [
  { 
    type: 'bank', 
    name: 'Bank Account', 
    description: 'Connect your bank account for automatic transaction sync',
    icon: Building2,
    providers: ['ICICI Bank', 'HDFC Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra']
  },
  { 
    type: 'accounting', 
    name: 'Accounting Software', 
    description: 'Import data from your accounting software',
    icon: Database,
    providers: ['Tally', 'Zoho Books', 'QuickBooks', 'Busy']
  },
  { 
    type: 'gst', 
    name: 'GST Portal', 
    description: 'Automatically fetch GST returns and data',
    icon: FileSpreadsheet,
    providers: ['GST Portal']
  },
  { 
    type: 'payment_gateway', 
    name: 'Payment Gateway', 
    description: 'Sync payment data from your payment gateway',
    icon: Link2,
    providers: ['Razorpay', 'Paytm', 'PhonePe', 'Instamojo']
  },
];

export default function DocumentsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'upload' | 'connections'>('upload');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [connections, setConnections] = useState<DataConnection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('bank_statement');
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [selectedSource, setSelectedSource] = useState<typeof DATA_SOURCES[0] | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string>('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      if (activeTab === 'upload') {
        const docs = await getDocuments();
        setDocuments(docs);
      } else {
        const conns = await getDataConnections();
        setConnections(conns);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setIsUploading(true);
    try {
      await uploadDocument(file, selectedType as Document['type']);
      toast.success('Document uploaded successfully');
      loadData();
      // Reset file input
      event.target.value = '';
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await deleteDocument(docId);
      toast.success('Document deleted');
      loadData();
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
    }
  };

  const handleConnectSource = () => {
    if (!selectedSource || !selectedProvider) {
      toast.error('Please select a provider');
      return;
    }

    // For now, just create a pending connection
    // In production, this would initiate OAuth or API key flow
    handleCreateConnection(selectedSource.type as DataConnection['type'], selectedProvider);
  };

  const handleCreateConnection = async (type: DataConnection['type'], provider: string) => {
    try {
      await createDataConnection(type, provider);
      toast.success('Connection created! Please complete the authentication.');
      setShowConnectionModal(false);
      setSelectedSource(null);
      setSelectedProvider('');
      loadData();
    } catch (error) {
      console.error('Error creating connection:', error);
      toast.error('Failed to create connection');
    }
  };

  const handleDeleteConnection = async (connId: string) => {
    if (!confirm('Are you sure you want to disconnect this source?')) return;

    try {
      await deleteDataConnection(connId);
      toast.success('Connection removed');
      loadData();
    } catch (error) {
      console.error('Error deleting connection:', error);
      toast.error('Failed to delete connection');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
                <h1 className="text-2xl font-bold text-gray-900">Documents & Connections</h1>
                <p className="text-sm text-gray-600">Upload financial documents or connect data sources</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'upload'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload Documents
            </div>
          </button>
          <button
            onClick={() => setActiveTab('connections')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'connections'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              Data Connections
            </div>
          </button>
        </div>

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="space-y-6">
            {/* Upload Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-8"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Upload Financial Documents</h2>
              
              <div className="space-y-4">
                {/* Document Type Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document Type
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {DOCUMENT_TYPES.map((type) => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={type.value}
                          onClick={() => setSelectedType(type.value)}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            selectedType === type.value
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Icon className={`w-6 h-6 mx-auto mb-2 ${
                            selectedType === type.value ? 'text-primary-600' : 'text-gray-400'
                          }`} />
                          <p className={`text-sm font-medium ${
                            selectedType === type.value ? 'text-primary-700' : 'text-gray-700'
                          }`}>
                            {type.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* File Upload */}
                <div className="mt-6">
                  <label
                    htmlFor="file-upload"
                    className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                      isUploading
                        ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
                        : 'border-gray-300 hover:border-primary-400 hover:bg-primary-50'
                    }`}
                  >
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv"
                    />
                    {isUploading ? (
                      <>
                        <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
                        <p className="text-lg font-medium text-gray-900">Uploading...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-12 h-12 text-gray-400 mb-4" />
                        <p className="text-lg font-medium text-gray-900 mb-2">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-sm text-gray-500">
                          PDF, JPG, PNG, Excel files up to 10MB
                        </p>
                      </>
                    )}
                  </label>
                </div>
              </div>
            </motion.div>

            {/* Documents List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Uploaded Documents</h3>
              
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-12">
                  <File className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No documents uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => {
                    const typeInfo = DOCUMENT_TYPES.find(t => t.value === doc.type);
                    const Icon = typeInfo?.icon || File;
                    
                    return (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className="p-3 bg-white rounded-lg">
                            <Icon className="w-6 h-6 text-primary-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                              <span>{typeInfo?.label}</span>
                              <span>•</span>
                              <span>{formatFileSize(doc.size)}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(doc.uploadedAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
                            title="Download"
                          >
                            <Download className="w-5 h-5" />
                          </a>
                          <button
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Connections Tab */}
        {activeTab === 'connections' && (
          <div className="space-y-6">
            {/* Available Data Sources */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Available Data Sources</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DATA_SOURCES.map((source) => {
                  const Icon = source.icon;
                  const isConnected = connections.some(c => c.type === source.type && c.status === 'connected');
                  
                  return (
                    <div
                      key={source.type}
                      className="p-6 border-2 border-gray-200 rounded-xl hover:border-primary-300 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-primary-50 rounded-lg">
                          <Icon className="w-6 h-6 text-primary-600" />
                        </div>
                        {isConnected && (
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full flex items-center gap-1">
                            <Check className="w-4 h-4" />
                            Connected
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{source.name}</h3>
                      <p className="text-sm text-gray-600 mb-4">{source.description}</p>
                      <button
                        onClick={() => {
                          setSelectedSource(source);
                          setShowConnectionModal(true);
                        }}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Connect
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Active Connections */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Connections</h3>
              
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
                </div>
              ) : connections.length === 0 ? (
                <div className="text-center py-12">
                  <Link2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No active connections</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {connections.map((conn) => {
                    const source = DATA_SOURCES.find(s => s.type === conn.type);
                    const Icon = source?.icon || Database;
                    
                    return (
                      <div
                        key={conn.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className="p-3 bg-white rounded-lg">
                            <Icon className="w-6 h-6 text-primary-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{conn.name}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                              <span className={`flex items-center gap-1 ${
                                conn.status === 'connected' ? 'text-green-600' :
                                conn.status === 'pending' ? 'text-yellow-600' :
                                'text-red-600'
                              }`}>
                                {conn.status === 'connected' && <Check className="w-4 h-4" />}
                                {conn.status === 'pending' && <Loader2 className="w-4 h-4 animate-spin" />}
                                {conn.status === 'disconnected' && <X className="w-4 h-4" />}
                                {conn.status.charAt(0).toUpperCase() + conn.status.slice(1)}
                              </span>
                              {conn.lastSync && (
                                <>
                                  <span>•</span>
                                  <span>Last synced: {formatDate(conn.lastSync)}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
                            title="View Details"
                          >
                            <ExternalLink className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteConnection(conn.id)}
                            className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                            title="Disconnect"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </main>

      {/* Connection Modal */}
      {showConnectionModal && selectedSource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Connect {selectedSource.name}
              </h3>
              <button
                onClick={() => {
                  setShowConnectionModal(false);
                  setSelectedSource(null);
                  setSelectedProvider('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Provider
                </label>
                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Choose a provider...</option>
                  {selectedSource.providers.map((provider) => (
                    <option key={provider} value={provider}>
                      {provider}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> You'll be redirected to {selectedProvider || 'the provider'}'s 
                  authentication page to complete the connection securely.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowConnectionModal(false);
                    setSelectedSource(null);
                    setSelectedProvider('');
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConnectSource}
                  disabled={!selectedProvider}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
