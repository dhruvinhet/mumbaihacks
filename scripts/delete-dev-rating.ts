import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';

initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

async function deleteDevRating() {
  await db.collection('ratings').doc('dev-user-id').delete();
  console.log('✅ Deleted dev-user-id rating');
  process.exit(0);
}

deleteDevRating();
