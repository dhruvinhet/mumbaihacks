const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyCmB6G1GYOg6CUfO32EQgx4x1-pXY_2O4E",
  authDomain: "finweave-fde77.firebaseapp.com",
  projectId: "finweave-fde77",
  storageBucket: "finweave-fde77.firebasestorage.app",
  messagingSenderId: "390202831772",
  appId: "1:390202831772:web:b1a9ca6d4f94be52b30e59",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkCollections() {
  const collections = [
    'users', 'businesses', 'bankAccounts', 'gstData', 
    'transactions', 'clients', 'alerts', 'financialSummaries',
    'subsidies', 'documents', 'dataConnections', 'ratings', 'reviews'
  ];

  console.log('\n=== ACTUAL FIREBASE COLLECTIONS ===\n');
  let totalDocs = 0;
  let existingCollections = 0;

  for (const collectionName of collections) {
    try {
      const snapshot = await getDocs(collection(db, collectionName));
      const size = snapshot.size;
      if (size > 0) {
        console.log(`✅ ${collectionName}: ${size} documents`);
        existingCollections++;
        totalDocs += size;
      } else {
        console.log(`⚪ ${collectionName}: empty`);
      }
    } catch (error) {
      console.log(`❌ ${collectionName}: ${error.message}`);
    }
  }
  
  console.log(`\n📊 Summary: ${existingCollections} collections with data, ${totalDocs} total documents\n`);
  process.exit(0);
}

checkCollections().catch(console.error);
