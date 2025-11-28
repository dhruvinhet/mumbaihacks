# Documents & Data Connections Feature

## Overview
The Documents & Data Connections feature allows users to:
1. **Upload financial documents** (bank statements, invoices, receipts, GST returns, etc.)
2. **Connect external data sources** (banks, accounting software, GST portal, payment gateways)

This feature follows FinWeave's secure backend/frontend architecture where all operations are authenticated through Firebase Cloud Functions.

## Features

### Document Upload
- **Supported Document Types:**
  - Bank Statements
  - Invoices
  - Receipts
  - GST Returns
  - Other financial documents

- **Supported File Formats:**
  - PDF (.pdf)
  - Images (.jpg, .jpeg, .png)
  - Excel (.xlsx, .xls)
  - CSV (.csv)

- **File Size Limit:** 10MB per file

- **Storage:** Files are stored in Firebase Storage with user-specific paths for security

### Data Connections
Users can connect the following data sources:

1. **Bank Accounts**
   - Supported: ICICI Bank, HDFC Bank, State Bank of India, Axis Bank, Kotak Mahindra
   - Auto-sync transactions (pending implementation)

2. **Accounting Software**
   - Supported: Tally, Zoho Books, QuickBooks, Busy
   - Import financial data automatically

3. **GST Portal**
   - Direct GST portal connection
   - Auto-fetch GST returns and data

4. **Payment Gateways**
   - Supported: Razorpay, Paytm, PhonePe, Instamojo
   - Sync payment transactions

## Architecture

### Frontend (`/frontend/src/pages/DocumentsPage.tsx`)
- Two tabs: Upload Documents and Data Connections
- Document type selector with visual icons
- Drag-and-drop file upload interface
- Document list with download and delete options
- Data source cards with connection status
- Connection modal for adding new integrations

### Backend (`/backend/src/`)

#### API Endpoints (`index.ts`)
- `uploadDocumentApi` - Upload a document
- `getDocumentsApi` - Get user's documents
- `deleteDocumentApi` - Delete a document
- `getDataConnectionsApi` - Get user's data connections
- `createDataConnectionApi` - Create a new connection
- `deleteDataConnectionApi` - Remove a connection

#### Database Service (`services/database.ts`)
- `saveDocument()` - Save document metadata to Firestore
- `getDocuments()` - Retrieve user's documents
- `deleteDocument()` - Remove document and storage file
- `createDataConnection()` - Create connection record
- `getDataConnections()` - Get user's connections
- `deleteDataConnection()` - Remove connection

### API Client (`/frontend/src/lib/api.ts`)
- `uploadDocument()` - Upload file (converts to base64)
- `getDocuments()` - Fetch documents list
- `deleteDocument()` - Delete a document
- `createDataConnection()` - Connect data source
- `getDataConnections()` - Get connections list
- `deleteDataConnection()` - Disconnect source

### Security

#### Firebase Storage Rules (`storage.rules`)
```
- Users can only access their own documents
- Path: /documents/{userId}/{documentId}
- File size limit: 10MB
- Allowed types: PDF, images, Excel, CSV
```

#### Firestore Security Rules (`firestore.rules`)
```
- documents collection: users can only read/write their own documents
- dataConnections collection: users can only read/write their own connections
```

## Usage

### Accessing the Feature
1. Navigate to **Dashboard**
2. Click on **Documents** in the sidebar navigation
3. Or visit: `/documents`

### Uploading Documents
1. Go to **Upload Documents** tab
2. Select document type (Bank Statement, Invoice, etc.)
3. Click the upload area or drag and drop a file
4. File will be uploaded and appear in the list below

### Managing Documents
- **Download:** Click the download icon next to any document
- **Delete:** Click the trash icon to remove a document
- Documents are sorted by upload date (newest first)

### Connecting Data Sources
1. Go to **Data Connections** tab
2. Browse available data sources
3. Click **Connect** on desired source
4. Select provider from dropdown
5. Click **Continue** to initiate authentication
6. Complete the OAuth/API authentication flow (pending implementation)

### Viewing Active Connections
- Active connections show in the bottom section
- Status indicators: Connected, Pending, Disconnected
- Last sync timestamp displayed
- Options to view details or disconnect

## Database Schema

### Documents Collection
```typescript
{
  id: string;
  userId: string;
  name: string;
  type: 'bank_statement' | 'invoice' | 'receipt' | 'gst_return' | 'other';
  size: number;
  uploadedAt: Timestamp;
  url: string;
  storagePath: string;
}
```

### Data Connections Collection
```typescript
{
  id: string;
  userId: string;
  type: 'bank' | 'accounting' | 'gst' | 'payment_gateway';
  name: string;
  provider: string;
  status: 'connected' | 'disconnected' | 'pending';
  connectedAt?: Timestamp;
  lastSync?: Timestamp;
  credentials?: Record<string, unknown>;
}
```

## Future Enhancements

### Document Processing
- [ ] OCR for extracting data from scanned documents
- [ ] AI-powered document classification
- [ ] Automatic transaction extraction from bank statements
- [ ] Invoice data extraction and client matching

### Data Connections
- [ ] OAuth implementation for bank connections
- [ ] API integrations for accounting software
- [ ] GST portal scraping/API integration
- [ ] Payment gateway webhooks
- [ ] Automatic data sync scheduling
- [ ] Conflict resolution for duplicate transactions

### Additional Features
- [ ] Document tagging and categorization
- [ ] Full-text search across documents
- [ ] Document sharing with accountants
- [ ] Bulk upload functionality
- [ ] Document templates and generation
- [ ] Expense tracking from receipts
- [ ] Document expiry reminders

## Testing

### Manual Testing Checklist
- [ ] Upload different document types
- [ ] Upload files of various sizes (including >10MB to test limit)
- [ ] Upload invalid file types (should reject)
- [ ] Download uploaded documents
- [ ] Delete documents
- [ ] Create data connections for each type
- [ ] View connection status
- [ ] Delete connections
- [ ] Test with multiple users (ensure isolation)

### Security Testing
- [ ] Verify users cannot access other users' documents
- [ ] Test Firebase Storage rules
- [ ] Test Firestore security rules
- [ ] Verify authentication required for all operations

## Development

### Running Locally
```bash
# Start frontend
npm run dev

# Start backend (in separate terminal)
cd backend
npm run serve
```

### Deploying
```bash
# Deploy everything
npm run deploy

# Or deploy separately
npm run functions:deploy  # Backend only
firebase deploy --only hosting  # Frontend only
firebase deploy --only storage  # Storage rules only
```

## Notes

### Current Limitations
1. **File Upload:** Currently uses base64 encoding. For production, consider:
   - Direct Firebase Storage upload from frontend with signed URLs
   - Resumable uploads for large files
   - Upload progress indicators

2. **Data Connections:** OAuth/API integrations are placeholders. Actual implementation requires:
   - OAuth flow implementation
   - Provider-specific API integrations
   - Secure credential storage (encrypted)
   - Data sync workers/scheduled functions

3. **Storage:** Documents are stored in Firebase Storage. Consider:
   - CDN for faster access
   - Compression for images
   - Virus scanning before storage

## Support

For issues or questions about this feature:
1. Check the backend logs in Firebase Console
2. Verify Firebase Storage and Firestore rules are deployed
3. Ensure backend functions are deployed with latest code
4. Check browser console for frontend errors
