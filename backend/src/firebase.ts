import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp();
}

export const db = admin.firestore();
export const auth = admin.auth();

// Connect to emulators if running locally
if (process.env.FUNCTIONS_EMULATOR === 'true' || process.env.NODE_ENV === 'development') {
  // Firestore emulator - fixed port to match frontend
  process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8081';
  
  // Auth emulator
  process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
  
  console.log('🔥 Firebase Admin connected to emulators');
}
