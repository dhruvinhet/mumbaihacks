#!/usr/bin/env node
/**
 * Check ratings collection in Firestore emulator
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';

initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

async function checkRatings() {
  try {
    console.log('📊 Checking ratings collection...\n');
    
    const ratingsSnapshot = await db.collection('ratings').get();
    
    if (ratingsSnapshot.empty) {
      console.log('✅ No ratings found - database is clean!');
      console.log('💡 Ratings will be created when users click "Calculate Rating" button');
    } else {
      console.log(`⚠️  Found ${ratingsSnapshot.size} existing rating(s):\n`);
      ratingsSnapshot.docs.forEach(doc => {
        const data = doc.data();
        console.log(`📈 User ID: ${doc.id}`);
        console.log(`   Overall Score: ${data.overallScore?.toFixed(2) || 'N/A'}`);
        console.log(`   Last Calculated: ${data.lastCalculated?.toDate().toLocaleString() || 'N/A'}`);
        console.log('');
      });
    }
    
    // Check reviews
    const reviewsSnapshot = await db.collection('reviews').get();
    console.log(`\n📝 Reviews: ${reviewsSnapshot.size} total`);
    
    // Check transactions
    const transactionsSnapshot = await db.collection('transactions').get();
    console.log(`💰 Transactions: ${transactionsSnapshot.size} total`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkRatings();
