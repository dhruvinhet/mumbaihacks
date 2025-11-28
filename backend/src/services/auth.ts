/**
 * Auth Service - Server-side authentication operations
 */

import { db, auth } from '../firebase';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

export interface UserProfile {
  uid: string;
  email?: string;
  phone?: string;
  displayName?: string;
  businessName?: string;
  udyamNumber?: string;
  gstin?: string;
  sector?: string;
  state?: string;
  city?: string;
  onboardingComplete: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// User Profile Management
export async function createUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  const profile: Omit<UserProfile, 'createdAt' | 'updatedAt'> & { createdAt: FieldValue; updatedAt: FieldValue } = {
    uid,
    email: data.email || '',
    phone: data.phone || '',
    displayName: data.displayName || '',
    businessName: '',
    udyamNumber: '',
    gstin: '',
    sector: '',
    state: '',
    city: '',
    onboardingComplete: false,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  
  await db.collection('users').doc(uid).set(profile);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userDoc = await db.collection('users').doc(uid).get();
  if (userDoc.exists) {
    return userDoc.data() as UserProfile;
  }
  return null;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  await db.collection('users').doc(uid).update({
    ...data,
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function completeOnboarding(uid: string, data: {
  businessName: string;
  udyamNumber: string;
  gstin?: string;
  sector: string;
  state: string;
  city: string;
}): Promise<void> {
  await db.collection('users').doc(uid).update({
    ...data,
    onboardingComplete: true,
    updatedAt: FieldValue.serverTimestamp(),
  });
}

// Verify Firebase ID token
export async function verifyIdToken(idToken: string): Promise<string> {
  // Check for dev-token (works in both emulator and production)
  if (idToken === 'dev-token') {
    console.log('🔧 Dev mode authentication detected');
    return 'dev-user-id';
  }
  
  const decodedToken = await auth.verifyIdToken(idToken);
  return decodedToken.uid;
}
