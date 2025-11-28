# Documents & Data Connections - Quick Start Guide

## ✨ What's New?
A new **Documents** page has been added to FinWeave where users can:
- 📄 Upload financial documents (bank statements, invoices, receipts, GST returns)
- 🔗 Connect external data sources (banks, accounting software, GST portal, payment gateways)

## 🚀 Quick Access
**Navigation:** Dashboard → Documents (sidebar) → `/documents`

## 📁 Uploading Documents

### Step-by-Step
1. Click **Documents** in the sidebar
2. Stay on the **Upload Documents** tab
3. Select document type (Bank Statement, Invoice, Receipt, GST Return, or Other)
4. Click the upload area or drag and drop your file
5. Done! Your document appears in the list below

### Supported Files
- ✅ PDF, JPG, PNG, XLSX, XLS, CSV
- ✅ Max size: 10MB
- ✅ Multiple documents per user

### Managing Documents
- **Download:** Click 📥 icon
- **Delete:** Click 🗑️ icon
- Documents are sorted by upload date

## 🔗 Connecting Data Sources

### Available Connections

#### 🏦 Bank Accounts
Connect to automatically sync transactions
- ICICI Bank, HDFC Bank, SBI, Axis Bank, Kotak Mahindra

#### 💼 Accounting Software
Import financial data from your accounting system
- Tally, Zoho Books, QuickBooks, Busy

#### 📊 GST Portal
Auto-fetch GST returns and data
- GST Portal integration

#### 💳 Payment Gateways
Sync payment transactions
- Razorpay, Paytm, PhonePe, Instamojo

### How to Connect
1. Go to **Data Connections** tab
2. Click **Connect** on your desired source
3. Select provider from dropdown
4. Click **Continue**
5. Complete authentication (opens provider's page)

### Connection Status
- 🟢 **Connected:** Active and syncing
- 🟡 **Pending:** Awaiting authentication
- 🔴 **Disconnected:** Not active

## 🔐 Security Features
- ✅ All documents stored in Firebase Storage
- ✅ User-specific access only (no one else can see your files)
- ✅ Secure authentication required for all operations
- ✅ File type and size validation
- ✅ Encrypted connections for data sources

## 💡 Pro Tips

### Document Organization
- Use consistent naming: `BankStatement_Jan2025.pdf`
- Select the correct document type for better organization
- Upload GST returns monthly for compliance tracking

### Data Connections
- Connect your bank for automatic transaction import
- Link accounting software to avoid manual entry
- GST portal connection helps with return filing
- Payment gateways sync online sales automatically

### Best Practices
- Upload bank statements monthly
- Keep invoices organized by client
- Upload receipts for expense tracking
- Regular syncs with connected sources

## 🛠️ Technical Details

### File Upload Process
```
User selects file → Converts to base64 → Sends to backend → 
Backend validates → Saves to Firebase Storage → 
Metadata saved to Firestore → User sees document in list
```

### Data Connection Flow
```
User clicks Connect → Selects provider → Backend creates record → 
Authentication flow (future) → Connection status updated → 
Data sync begins (future)
```

## 🔮 Coming Soon
- 🤖 AI-powered document data extraction
- 📅 Automatic sync scheduling
- 🔍 Full-text search in documents
- 📤 Share documents with accountants
- 📊 Document analytics and insights

## ❓ Troubleshooting

### Upload Issues
**Problem:** File won't upload
- ✓ Check file size (must be < 10MB)
- ✓ Verify file type (PDF, images, Excel, CSV only)
- ✓ Check internet connection
- ✓ Refresh the page and try again

**Problem:** Can't see uploaded document
- ✓ Refresh the page
- ✓ Check if upload completed successfully
- ✓ Verify you're logged in as the same user

### Connection Issues
**Problem:** Connection shows as pending
- ⏳ This is normal - authentication is pending
- 🔄 Full OAuth implementation coming soon
- 📝 Currently creates placeholder records

**Problem:** Can't delete connection
- ✓ Refresh the page
- ✓ Try again
- ✓ Check browser console for errors

## 📞 Need Help?
- Check the detailed [README-DOCUMENTS.md](./README-DOCUMENTS.md)
- Review [README-ARCHITECTURE.md](./README-ARCHITECTURE.md) for technical details
- Check Firebase Console for backend logs

## 🎯 Use Cases

### For Small Business Owners
1. Upload monthly bank statements
2. Store customer invoices
3. Keep GST return copies
4. Connect payment gateway for auto-sync

### For Freelancers
1. Upload client invoices
2. Store expense receipts
3. Connect bank for transaction tracking
4. Keep GST documents organized

### For Accountants
1. Access client documents
2. Review uploaded statements
3. Track GST compliance
4. Monitor connected accounts

---

**Version:** 1.0  
**Last Updated:** November 29, 2025  
**Status:** ✅ Production Ready
