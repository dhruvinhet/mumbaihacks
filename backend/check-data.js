const admin = require('firebase-admin');

admin.initializeApp({
  projectId: 'finweave-fde77'
});

const db = admin.firestore();

async function checkData() {
  console.log('\n=== Checking Firebase Collections ===\n');
  
  const collections = ['users', 'businesses', 'bankAccounts', 'gstData', 'transactions', 'clients', 'alerts', 'financialSummaries', 'subsidies', 'documents', 'dataConnections'];
  
  for (const name of collections) {
    try {
      const snap = await db.collection(name).count().get();
      const count = snap.data().count;
      console.log(`${count > 0 ? '✓' : '○'} ${name}: ${count} document(s)`);
    } catch (err) {
      console.log(`✗ ${name}: ${err.message}`);
    }
  }
  
  console.log('\n');
  process.exit(0);
}

checkData();
