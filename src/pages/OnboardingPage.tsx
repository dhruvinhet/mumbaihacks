import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { 
  IndianRupee, 
  Building2, 
  FileText, 
  CreditCard, 
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Upload,
  Link as LinkIcon,
  MapPin,
  Briefcase,
  Shield,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { completeOnboarding } from '../lib/api';
import { saveBusinessData, saveBankAccount, saveGSTData, updateFinancialSummary, createAlert } from '../lib/api';

const businessSchema = z.object({
  businessName: z.string().min(2, 'Business name is required'),
  udyamNumber: z.string().regex(/^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/, 'Enter valid Udyam number (e.g., UDYAM-MH-01-1234567)'),
  businessType: z.string().min(1, 'Select business type'),
  sector: z.string().min(1, 'Select sector'),
  state: z.string().min(1, 'Select state'),
  city: z.string().min(2, 'City is required'),
});

const bankSchema = z.object({
  bankName: z.string().min(1, 'Select bank'),
  accountNumber: z.string().min(9, 'Enter valid account number').max(18),
  confirmAccountNumber: z.string(),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter valid IFSC code'),
  accountType: z.string().min(1, 'Select account type'),
}).refine((data) => data.accountNumber === data.confirmAccountNumber, {
  message: "Account numbers don't match",
  path: ["confirmAccountNumber"],
});

const gstSchema = z.object({
  gstin: z.string().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/, 'Enter valid GSTIN').optional().or(z.literal('')),
  hasGST: z.boolean(),
});

type BusinessFormData = z.infer<typeof businessSchema>;
type BankFormData = z.infer<typeof bankSchema>;
type GSTFormData = z.infer<typeof gstSchema>;

const steps = [
  { id: 1, title: 'Business Details', icon: Building2 },
  { id: 2, title: 'Link Bank Account', icon: CreditCard },
  { id: 3, title: 'GST Information', icon: FileText },
  { id: 4, title: 'Complete', icon: CheckCircle },
];

const sectors = [
  'Manufacturing',
  'Food Processing',
  'Textiles',
  'Engineering',
  'Electronics',
  'Chemicals',
  'Handicrafts',
  'Services',
  'Trading',
  'Other',
];

const businessTypes = [
  'Sole Proprietorship',
  'Partnership',
  'Private Limited',
  'LLP',
  'One Person Company',
];

const states = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh',
];

const banks = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC First Bank',
  'Federal Bank',
  'RBL Bank',
  'Other',
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [businessData, setBusinessData] = useState<BusinessFormData | null>(null);
  const [bankData, setBankData] = useState<BankFormData | null>(null);
  const [gstFile, setGstFile] = useState<File | null>(null);

  const businessForm = useForm<BusinessFormData>({
    resolver: zodResolver(businessSchema),
  });

  const bankForm = useForm<BankFormData>({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      accountType: 'current',
    },
  });

  const gstForm = useForm<GSTFormData>({
    resolver: zodResolver(gstSchema),
    defaultValues: {
      hasGST: true,
    },
  });

  const hasGST = gstForm.watch('hasGST');

  const handleBusinessSubmit = (data: BusinessFormData) => {
    setBusinessData(data);
    setCurrentStep(2);
  };

  const handleBankSubmit = (data: BankFormData) => {
    setBankData(data);
    setCurrentStep(3);
  };

  const handleGSTSubmit = async (data: GSTFormData) => {
    if (!user || !businessData || !bankData) return;
    
    setIsLoading(true);
    try {
      // Save business data
      await saveBusinessData({
        udyamNumber: businessData.udyamNumber,
        businessName: businessData.businessName,
        businessType: businessData.businessType,
        sector: businessData.sector,
        registrationDate: new Date().toISOString().split('T')[0],
        address: {
          street: '',
          city: businessData.city,
          state: businessData.state,
          pincode: '',
        },
      });

      // Save bank account
      await saveBankAccount({
        bankName: bankData.bankName,
        accountNumber: bankData.accountNumber,
        ifscCode: bankData.ifscCode,
        accountType: bankData.accountType as 'savings' | 'current',
        isLinked: true,
        currentBalance: 485000, // Demo balance
        lastUpdated: null as unknown,
      });

      // Save GST data if provided
      if (data.hasGST && data.gstin) {
        await saveGSTData({
          gstin: data.gstin,
          legalName: businessData.businessName,
          tradeName: businessData.businessName,
          registrationDate: '2023-01-01',
          lastFilingDate: '2025-10-20',
          filingStatus: 'filed',
          monthlyReturns: [
            {
              month: 'October',
              year: 2025,
              totalSales: 1245000,
              totalPurchases: 850000,
              taxCollected: 224100,
              taxPaid: 153000,
              netTax: 71100,
              filedOn: '2025-10-20',
            },
            {
              month: 'September',
              year: 2025,
              totalSales: 1180000,
              totalPurchases: 780000,
              taxCollected: 212400,
              taxPaid: 140400,
              netTax: 72000,
              filedOn: '2025-09-18',
            },
          ],
        });
      }

      // Initialize financial summary
      await updateFinancialSummary({
        currentBalance: 485000,
        monthlyIncome: 1245000,
        monthlyExpenses: 950000,
        totalReceivables: 230000,
        totalPayables: 150000,
        projectedCashflow: 145000,
      });

      // Create welcome alert with subsidy notification
      await createAlert({
        type: 'subsidy',
        title: 'Capital Subsidy Available!',
        message: `Great news! Your ${businessData.sector} business in ${businessData.state} qualifies for the Credit Linked Capital Subsidy Scheme. You could receive up to ₹15 lakhs for technology upgradation.`,
        priority: 'high',
        isRead: false,
        actionRequired: true,
        actionType: 'apply_subsidy',
      });

      // Complete onboarding
      await completeOnboarding({
        businessName: businessData.businessName,
        udyamNumber: businessData.udyamNumber,
        gstin: data.gstin || '',
        sector: businessData.sector,
        state: businessData.state,
        city: businessData.city,
      });

      await refreshProfile();
      setCurrentStep(4);
      toast.success('Onboarding completed successfully!');
    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error('Failed to complete onboarding. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="absolute inset-0 pattern-dots opacity-30"></div>
      
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">FinWeave</span>
            </div>
            
            {/* Progress Steps */}
            <div className="hidden md:flex items-center gap-2">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${
                    currentStep >= step.id 
                      ? 'bg-primary-100 text-primary-700' 
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    <step.icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{step.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-8 h-0.5 mx-1 ${
                      currentStep > step.id ? 'bg-primary-300' : 'bg-gray-200'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Progress */}
      <div className="md:hidden px-4 py-4">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">Step {currentStep} of 4</span>
          <span className="text-sm text-gray-500">{steps[currentStep - 1]?.title}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full gradient-bg"
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / 4) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {/* Step 1: Business Details */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Business Details</h2>
                  <p className="text-gray-600">Tell us about your MSME</p>
                </div>
              </div>

              <form onSubmit={businessForm.handleSubmit(handleBusinessSubmit)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Business Name
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      {...businessForm.register('businessName')}
                      className="input-field pl-12"
                      placeholder="Sharma Manufacturing Pvt Ltd"
                    />
                  </div>
                  {businessForm.formState.errors.businessName && (
                    <p className="text-red-500 text-sm mt-1">{businessForm.formState.errors.businessName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Udyam Registration Number
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      {...businessForm.register('udyamNumber')}
                      className="input-field pl-12 uppercase"
                      placeholder="UDYAM-MH-01-1234567"
                    />
                  </div>
                  {businessForm.formState.errors.udyamNumber && (
                    <p className="text-red-500 text-sm mt-1">{businessForm.formState.errors.udyamNumber.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Business Type
                    </label>
                    <select {...businessForm.register('businessType')} className="input-field">
                      <option value="">Select type</option>
                      {businessTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    {businessForm.formState.errors.businessType && (
                      <p className="text-red-500 text-sm mt-1">{businessForm.formState.errors.businessType.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Sector
                    </label>
                    <select {...businessForm.register('sector')} className="input-field">
                      <option value="">Select sector</option>
                      {sectors.map(sector => (
                        <option key={sector} value={sector}>{sector}</option>
                      ))}
                    </select>
                    {businessForm.formState.errors.sector && (
                      <p className="text-red-500 text-sm mt-1">{businessForm.formState.errors.sector.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      State
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select {...businessForm.register('state')} className="input-field pl-12">
                        <option value="">Select state</option>
                        {states.map(state => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                    {businessForm.formState.errors.state && (
                      <p className="text-red-500 text-sm mt-1">{businessForm.formState.errors.state.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      {...businessForm.register('city')}
                      className="input-field"
                      placeholder="Mumbai"
                    />
                    {businessForm.formState.errors.city && (
                      <p className="text-red-500 text-sm mt-1">{businessForm.formState.errors.city.message}</p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  Continue
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            </motion.div>
          )}

          {/* Step 2: Bank Account Linking */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Link Bank Account</h2>
                  <p className="text-gray-600">Connect via Account Aggregator</p>
                </div>
              </div>

              {/* Security Badge */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-start gap-3">
                <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">RBI Regulated & Secure</p>
                  <p className="text-sm text-green-700">Your data is protected through the Account Aggregator framework. We never store your bank credentials.</p>
                </div>
              </div>

              <form onSubmit={bankForm.handleSubmit(handleBankSubmit)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Bank Name
                  </label>
                  <select {...bankForm.register('bankName')} className="input-field">
                    <option value="">Select your bank</option>
                    {banks.map(bank => (
                      <option key={bank} value={bank}>{bank}</option>
                    ))}
                  </select>
                  {bankForm.formState.errors.bankName && (
                    <p className="text-red-500 text-sm mt-1">{bankForm.formState.errors.bankName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Account Number
                  </label>
                  <input
                    type="text"
                    {...bankForm.register('accountNumber')}
                    className="input-field"
                    placeholder="Enter account number"
                  />
                  {bankForm.formState.errors.accountNumber && (
                    <p className="text-red-500 text-sm mt-1">{bankForm.formState.errors.accountNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Confirm Account Number
                  </label>
                  <input
                    type="text"
                    {...bankForm.register('confirmAccountNumber')}
                    className="input-field"
                    placeholder="Re-enter account number"
                  />
                  {bankForm.formState.errors.confirmAccountNumber && (
                    <p className="text-red-500 text-sm mt-1">{bankForm.formState.errors.confirmAccountNumber.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      {...bankForm.register('ifscCode')}
                      className="input-field uppercase"
                      placeholder="HDFC0001234"
                    />
                    {bankForm.formState.errors.ifscCode && (
                      <p className="text-red-500 text-sm mt-1">{bankForm.formState.errors.ifscCode.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Account Type
                    </label>
                    <select {...bankForm.register('accountType')} className="input-field">
                      <option value="current">Current Account</option>
                      <option value="savings">Savings Account</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={goBack}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Back
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    <LinkIcon className="w-5 h-5" />
                    Link Account
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Step 3: GST Information */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">GST Information</h2>
                  <p className="text-gray-600">Link your GST data for insights</p>
                </div>
              </div>

              <form onSubmit={gstForm.handleSubmit(handleGSTSubmit)} className="space-y-5">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <input
                    type="checkbox"
                    id="hasGST"
                    {...gstForm.register('hasGST')}
                    className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="hasGST" className="text-gray-700">
                    My business is GST registered
                  </label>
                </div>

                {hasGST && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        GSTIN Number
                      </label>
                      <input
                        type="text"
                        {...gstForm.register('gstin')}
                        className="input-field uppercase"
                        placeholder="27AADCS1234A1Z5"
                      />
                      {gstForm.formState.errors.gstin && (
                        <p className="text-red-500 text-sm mt-1">{gstForm.formState.errors.gstin.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Upload GST Return (Optional)
                      </label>
                      <div 
                        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
                          gstFile ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-primary-300 hover:bg-primary-50'
                        }`}
                        onClick={() => document.getElementById('gst-file')?.click()}
                      >
                        <input
                          type="file"
                          id="gst-file"
                          accept=".pdf"
                          onChange={(e) => setGstFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        {gstFile ? (
                          <div className="flex items-center justify-center gap-2 text-green-700">
                            <CheckCircle className="w-5 h-5" />
                            <span>{gstFile.name}</span>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-600">Click to upload GSTR-3B PDF</p>
                            <p className="text-sm text-gray-400">or drag and drop</p>
                          </>
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={goBack}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        Complete Setup
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Step 4: Complete */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle className="w-12 h-12 text-green-600" />
              </motion.div>

              <h2 className="text-3xl font-bold text-gray-900 mb-2">You're All Set!</h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Your Smart Financial Desk is ready. We've analyzed your data and found some insights for you.
              </p>

              <div className="bg-primary-50 rounded-xl p-6 mb-8 text-left">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-6 h-6 text-primary-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">AI Insight Ready</p>
                    <p className="text-gray-700">
                      Based on your profile, we've identified a ₹15 lakh capital subsidy you may be eligible for. 
                      Check your alerts for more details!
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate('/dashboard')}
                className="btn-primary px-8 py-4 text-lg flex items-center gap-2 mx-auto"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
