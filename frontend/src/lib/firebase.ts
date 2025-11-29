import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCmB6G1GYOg6CUfO32EQgx4x1-pXY_2O4E",
  authDomain: "finweave-fde77.firebaseapp.com",
  projectId: "finweave-fde77",
  storageBucket: "finweave-fde77.firebasestorage.app",
  messagingSenderId: "390202831772",
  appId: "1:390202831772:web:b1a9ca6d4f94be52b30e59",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Connect to emulators in development
if (import.meta.env.DEV) {
  // Connect to Auth emulator
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  
  // Connect to Firestore emulator
  connectFirestoreEmulator(db, 'localhost', 8081);
  
  // Connect to Storage emulator
  connectStorageEmulator(storage, 'localhost', 9199);
  
  console.log('🔥 Connected to Firebase Emulators');
}

// Analytics is optional - enable when needed by adding measurementId to config
export const analytics = null;

export default app;
