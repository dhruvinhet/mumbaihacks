import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChevronLeft,
  User,
  Building2,
  Bell,
  Shield,
  LogOut,
  ChevronRight,
  Phone,
  MapPin,
  FileText,
  Database,
  Loader2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { logout } from '../lib/auth';
import { updateUserProfile } from '../lib/api';
import { seedAllData } from '../lib/seedData';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile, isDevMode, devLogout } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSeedingDatabase, setIsSeedingDatabase] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    phone: profile?.phone || '',
    businessName: profile?.businessName || '',
    email: user?.email || '',
  });

  const handleSeedDatabase = async () => {
    if (!user) {
      toast.error('Please login first');
      return;
    }
    
    setIsSeedingDatabase(true);
    try {
      await seedAllData(user.uid);
      toast.success('Database seeded successfully! Refresh to see the data.');
    } catch (error) {
      console.error('Error seeding database:', error);
      toast.error('Failed to seed database. Check console for details.');
    } finally {
      setIsSeedingDatabase(false);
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

  const handleUpdateProfile = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      await updateUserProfile({
        displayName: formData.displayName,
        phone: formData.phone,
        businessName: formData.businessName,
      });
      await refreshProfile();
      toast.success('Profile updated successfully');
      setActiveSection(null);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const settingsSections = [
    {
      id: 'profile',
      icon: <User className="w-5 h-5" />,
      title: 'Profile Settings',
      description: 'Manage your personal information',
    },
    {
      id: 'business',
      icon: <Building2 className="w-5 h-5" />,
      title: 'Business Details',
      description: 'Update your business information',
    },
    {
      id: 'notifications',
      icon: <Bell className="w-5 h-5" />,
      title: 'Notifications',
      description: 'Configure alerts and WhatsApp updates',
    },
    {
      id: 'security',
      icon: <Shield className="w-5 h-5" />,
      title: 'Security',
      description: 'Password and account security',
    },
    {
      id: 'developer',
      icon: <Database className="w-5 h-5" />,
      title: 'Developer Tools',
      description: 'Database seeding and testing utilities',
    },
  ];

  const notificationSettings = [
    { id: 'whatsapp_daily', label: 'Daily WhatsApp Summary', description: 'Receive daily financial digest', enabled: true },
    { id: 'payment_alerts', label: 'Payment Alerts', description: 'Get notified about overdue payments', enabled: true },
    { id: 'subsidy_alerts', label: 'Subsidy Notifications', description: 'New government schemes matching your profile', enabled: true },
    { id: 'gst_reminders', label: 'GST Filing Reminders', description: 'Reminders before filing deadlines', enabled: true },
    { id: 'ai_insights', label: 'AI Insights', description: 'Weekly AI-powered financial insights', enabled: false },
  ];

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
              <h1 className="text-xl font-bold text-gray-900">Settings</h1>
              <p className="text-sm text-gray-500">Manage your account preferences</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
        {/* User Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-500 flex items-center justify-center text-white text-2xl font-bold">
              {profile?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900">
                {profile?.displayName || user?.email?.split('@')[0]}
              </h2>
              <p className="text-gray-500">{profile?.businessName || 'Business'}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Settings Sections */}
        <div className="space-y-3">
          {settingsSections.map((section, index) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <button
                onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                className="card w-full text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600">
                    {section.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{section.title}</h3>
                    <p className="text-sm text-gray-500">{section.description}</p>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                    activeSection === section.id ? 'rotate-90' : ''
                  }`} />
                </div>
              </button>

              {/* Expanded Section Content */}
              {activeSection === section.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 card bg-gray-50"
                >
                  {section.id === 'profile' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={formData.displayName}
                          onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          value={formData.email}
                          disabled
                          className="input-field bg-gray-100 cursor-not-allowed"
                        />
                      </div>
                      <button
                        onClick={handleUpdateProfile}
                        disabled={isLoading}
                        className="btn-primary"
                      >
                        {isLoading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}

                  {section.id === 'business' && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 p-3 bg-white rounded-xl">
                        <Building2 className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Business Name</p>
                          <p className="font-medium">{profile?.businessName || 'Not set'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white rounded-xl">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Udyam Number</p>
                          <p className="font-medium">{profile?.udyamNumber || 'Not set'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white rounded-xl">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">GSTIN</p>
                          <p className="font-medium">{profile?.gstin || 'Not set'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white rounded-xl">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Location</p>
                          <p className="font-medium">{profile?.city && profile?.state ? `${profile.city}, ${profile.state}` : 'Not set'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {section.id === 'notifications' && (
                    <div className="space-y-3">
                      {notificationSettings.map((setting) => (
                        <div key={setting.id} className="flex items-center justify-between p-3 bg-white rounded-xl">
                          <div>
                            <p className="font-medium text-gray-900">{setting.label}</p>
                            <p className="text-sm text-gray-500">{setting.description}</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              defaultChecked={setting.enabled}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.id === 'security' && (
                    <div className="space-y-3">
                      <button className="w-full flex items-center justify-between p-3 bg-white rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Shield className="w-5 h-5 text-gray-400" />
                          <span className="font-medium">Change Password</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </button>
                      <button className="w-full flex items-center justify-between p-3 bg-white rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5 text-gray-400" />
                          <span className="font-medium">Two-Factor Authentication</span>
                        </div>
                        <span className="text-sm text-gray-500">Off</span>
                      </button>
                    </div>
                  )}

                  {section.id === 'developer' && (
                    <div className="space-y-4">
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                        <p className="text-sm text-amber-800">
                          ⚠️ <strong>Warning:</strong> These tools are for development and testing purposes only.
                          Seeding the database will add sample data to your Firestore.
                        </p>
                      </div>
                      <button
                        onClick={handleSeedDatabase}
                        disabled={isSeedingDatabase}
                        className="w-full flex items-center justify-center gap-3 p-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white rounded-xl transition-colors"
                      >
                        {isSeedingDatabase ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Seeding Database...</span>
                          </>
                        ) : (
                          <>
                            <Database className="w-5 h-5" />
                            <span>Seed Sample Data</span>
                          </>
                        )}
                      </button>
                      <p className="text-xs text-gray-500 text-center">
                        This will populate your database with sample business data, transactions, clients, alerts, and subsidies.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Logout Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 py-4 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </motion.button>

        {/* App Info */}
        <div className="text-center text-sm text-gray-400 pt-4">
          <p>FinWeave v1.0.0</p>
          <p>Made with ❤️ for Indian MSMEs</p>
        </div>
      </div>
    </div>
  );
}
