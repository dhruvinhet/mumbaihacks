#!/usr/bin/env node
/**
 * Create multiple test clients in Firestore emulator
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';

initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

const TEST_CLIENTS = [
  {
    userId: 'client-001',
    email: 'rajesh.kumar@finweave.com',
    displayName: 'Rajesh Kumar Verma',
    businessName: 'Verma Precision Engineering Pvt Ltd',
    sector: 'Manufacturing',
    state: 'Maharashtra',
    city: 'Pune',
  },
  {
    userId: 'client-002',
    email: 'priya.patel@finweave.com',
    displayName: 'Priya Patel',
    businessName: 'Patel Industries & Fabrication',
    sector: 'Manufacturing',
    state: 'Gujarat',
    city: 'Ahmedabad',
  },
  {
    userId: 'client-003',
    email: 'suresh.raman@finweave.com',
    displayName: 'Suresh Raman',
    businessName: 'Raman Auto Components Pvt Ltd',
    sector: 'Automotive',
    state: 'Tamil Nadu',
    city: 'Chennai',
  },
  {
    userId: 'client-004',
    email: 'lakshmi.reddy@finweave.com',
    displayName: 'Lakshmi Devi Reddy',
    businessName: 'Reddy Textiles & Garments',
    sector: 'Textile',
    state: 'Telangana',
    city: 'Hyderabad',
  },
  {
    userId: 'client-005',
    email: 'vijay.mehta@finweave.com',
    displayName: 'Vijay Mehta',
    businessName: 'Mehta Steel & Fabrication Works',
    sector: 'Manufacturing',
    state: 'Karnataka',
    city: 'Bangalore',
  },
];

async function createClients() {
  try {
    console.log(`Creating ${TEST_CLIENTS.length} test clients...\n`);
    
    const batch = db.batch();
    
    for (const client of TEST_CLIENTS) {
      const userRef = db.collection('users').doc(client.userId);
      batch.set(userRef, {
        ...client,
        onboardingComplete: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      console.log(`✅ ${client.businessName} (${client.userId})`);
    }
    
    await batch.commit();
    
    console.log(`\n🎉 Successfully created ${TEST_CLIENTS.length} clients!`);
    console.log('💡 Run: npm run seed:ratings to generate reviews for all clients');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createClients();
