/**
 * GST Agent API Endpoints
 * Exposes the agentic GST filing capabilities via HTTP functions
 */

import * as functions from 'firebase-functions';
import { corsMiddleware, authenticateRequest, handleError } from './middleware';
import {
  analyzeGSTAutonomously,
  autoDraftGSTReturn,
  proactiveGSTMonitoring,
} from './agents/gst-agent';

// ============================================
// GST AGENT ENDPOINTS
// ============================================

/**
 * Analyze GST for a specific month
 * GET /analyzeGSTApi?month=2025-11
 */
export const analyzeGSTApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const month = req.query.month as string || getCurrentMonth();

      const analysis = await analyzeGSTAutonomously(uid, month);
      res.json({ success: true, data: analysis });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

/**
 * Auto-draft GST return for a specific month
 * POST /autoDraftGSTApi
 * Body: { month: "2025-11" }
 */
export const autoDraftGSTApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { month } = req.body;

      if (!month) {
        res.status(400).json({ success: false, error: 'Month is required' });
        return;
      }

      const gstReturn = await autoDraftGSTReturn(uid, month);
      res.json({ success: true, data: gstReturn });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

/**
 * Get GST return draft or filed status
 * GET /getGSTReturnApi?month=2025-11
 */
export const getGSTReturnApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const month = req.query.month as string;

      if (!month) {
        res.status(400).json({ success: false, error: 'Month is required' });
        return;
      }

      const { db } = await import('./firebase');
      const doc = await db.collection('gstReturns').doc(`${uid}_${month}`).get();

      if (!doc.exists) {
        res.status(404).json({ success: false, error: 'GST return not found' });
        return;
      }

      res.json({ success: true, data: doc.data() });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

/**
 * Get GST filing history
 * GET /getGSTHistoryApi?limit=12
 */
export const getGSTHistoryApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const limit = parseInt(req.query.limit as string) || 12;

      const { db } = await import('./firebase');
      const snapshot = await db
        .collection('gstReturns')
        .where('userId', '==', uid)
        .orderBy('month', 'desc')
        .limit(limit)
        .get();

      const history = snapshot.docs.map((doc) => doc.data());
      res.json({ success: true, data: history });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

/**
 * Trigger proactive GST monitoring (typically run by scheduler)
 * POST /runGSTMonitoringApi
 */
export const runGSTMonitoringApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      await proactiveGSTMonitoring(uid);
      res.json({ success: true, message: 'GST monitoring completed' });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

/**
 * Update user GST preferences (e.g., enable auto-filing)
 * POST /updateGSTPreferencesApi
 * Body: { autoFile: true, reminderDays: [7, 3, 1] }
 */
export const updateGSTPreferencesApi = functions.https.onRequest((req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const uid = await authenticateRequest(req);
      const { autoFile, reminderDays } = req.body;

      const { db } = await import('./firebase');
      const updates: any = {};

      if (typeof autoFile === 'boolean') {
        updates['consents.AUTO_FILE_GST'] = autoFile;
      }
      if (Array.isArray(reminderDays)) {
        updates['gstPreferences.reminderDays'] = reminderDays;
      }

      await db.collection('users').doc(uid).update(updates);
      res.json({ success: true, message: 'GST preferences updated' });
    } catch (error) {
      const { status, message } = handleError(error);
      res.status(status).json({ success: false, error: message });
    }
  });
});

/**
 * Background scheduler - runs daily to monitor all users
 * Scheduled Cloud Function (runs at 9 AM IST daily)
 * 
 * TODO: Set up Cloud Scheduler to call runGSTMonitoringApi endpoint daily
 * gcloud scheduler jobs create http daily-gst-monitoring \
 *   --schedule="0 9 * * *" \
 *   --uri="https://us-central1-finweave-fde77.cloudfunctions.net/runGSTMonitoringApi" \
 *   --http-method=POST
 */

// Uncomment when setting up production scheduler
// export const scheduledGSTMonitoring = ...

// Helper
function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
