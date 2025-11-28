#!/usr/bin/env node
/**
 * Show client information for login
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';

initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

async function showClients() {
  try {
    console.log('\n📋 Available Clients:\n');
    
    const usersSnapshot = await db.collection('users').get();
    
    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const userId = userDoc.id;
      
      // Count reviews and transactions
      const reviewsSnapshot = await db.collection('reviews').where('businessId', '==', userId).get();
      const transactionsSnapshot = await db.collection('transactions').where('userId', '==', userId).get();
      
      console.log(`👤 ${userData.businessName || userData.displayName}`);
      console.log(`   User ID: ${userId}`);
      console.log(`   Email: ${userData.email}`);
      console.log(`   📝 Reviews: ${reviewsSnapshot.size}`);
      console.log(`   💰 Transactions: ${transactionsSnapshot.size}`);
      console.log('');
    }
    
    console.log('💡 To login as a client:');
    console.log('   1. Open DevTools → Application → Local Storage');
    console.log('   2. Set key "devUser" with value: { "uid": "client-001", "email": "..." }');
    console.log('   3. Refresh the page\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

showClients();
