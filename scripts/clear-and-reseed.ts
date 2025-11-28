import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';

initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

async function clearData() {
  console.log('🗑️  Clearing old data...');
  
  const collections = ['reviews', 'ratings', 'transactions', 'gstData', 'financialSummary'];
  
  for (const collectionName of collections) {
    const snapshot = await db.collection(collectionName).get();
    const batch = db.batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    console.log(`✅ Cleared ${snapshot.size} documents from ${collectionName}`);
  }
}

clearData().then(() => {
  console.log('\n✅ Data cleared! Now run: npm run seed:ratings');
  process.exit(0);
}).catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
