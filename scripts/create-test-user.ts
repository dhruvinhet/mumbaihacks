#!/usr/bin/env node
/**
 * Create a test user in Firestore emulator
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';

initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

async function createTestUser() {
  try {
    const userId = 'test-user-123';
    
    await db.collection('users').doc(userId).set({
      uid: userId,
      email: 'amit.joshi@finweave.com',
      displayName: 'Amit Joshi',
      businessName: 'Joshi Manufacturing Co.',
      sector: 'Manufacturing',
      state: 'Maharashtra',
      city: 'Pune',
      onboardingComplete: true,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    
    console.log('✅ Test user created!');
    console.log('User ID:', userId);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createTestUser();
