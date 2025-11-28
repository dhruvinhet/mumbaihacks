const admin = require('firebase-admin');

// Initialize without service account key (uses default credentials)
admin.initializeApp();

const db = admin.firestore();

async function showAllData() {
  const collections = [
    'users', 'businesses', 'bankAccounts', 'gstData', 
    'transactions', 'clients', 'alerts', 'financialSummaries',
    'subsidies', 'documents', 'dataConnections', 'ratings', 'reviews'
  ];

  console.log('\n=== FIREBASE DATABASE CONTENTS ===\n');

  for (const collectionName of collections) {
    try {
      const snapshot = await db.collection(collectionName).limit(100).get();
      console.log(`\n📁 ${collectionName.toUpperCase()} (${snapshot.size} documents)`);
      console.log('─'.repeat(80));
      
      if (snapshot.empty) {
        console.log('  (empty)');
      } else {
        let count = 0;
        snapshot.forEach((doc) => {
          count++;
          const data = doc.data();
          console.log(`\n  [${count}] Document ID: ${doc.id}`);
          
          // Show a condensed view
          const keys = Object.keys(data);
          if (keys.length > 10) {
            console.log(`  Fields (${keys.length}): ${keys.slice(0, 10).join(', ')}...`);
          } else {
            console.log(`  Fields: ${keys.join(', ')}`);
          }
          
          // Show some key data
          if (data.userId) console.log(`  userId: ${data.userId}`);
          if (data.businessName) console.log(`  businessName: ${data.businessName}`);
          if (data.bankName) console.log(`  bankName: ${data.bankName}`);
          if (data.type) console.log(`  type: ${data.type}`);
          if (data.amount) console.log(`  amount: ${data.amount}`);
          if (data.category) console.log(`  category: ${data.category}`);
          if (data.status) console.log(`  status: ${data.status}`);
          if (data.name) console.log(`  name: ${data.name}`);
        });
      }
    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
    }
  }
  
  console.log('\n\n=== END OF DATABASE ===\n');
  process.exit(0);
}

showAllData().catch(console.error);
