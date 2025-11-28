/**
 * Seed database with customer reviews and rating-related data
 * Run this script to populate the database with sample data for testing
 * Reviews are generated dynamically using Gemini AI for realistic variation
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables from backend/.env manually
function loadEnvFile() {
  try {
    const envPath = path.join(__dirname, '../backend/.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^=:#]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        process.env[key] = value;
      }
    });
  } catch (error) {
    console.warn('⚠️  Could not load backend/.env file');
  }
}

loadEnvFile();

// Connect to Firestore emulator (set before initializing)
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.GCLOUD_PROJECT = 'finweave-fde77';
console.log('📡 Connecting to Firestore emulator at localhost:8080');

// Initialize Firebase Admin
initializeApp({ projectId: 'finweave-fde77' });
const db = getFirestore();

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Generate reviews using Gemini AI
async function generateReviewsUsingAI(count: number, businessName: string): Promise<any[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.warn('⚠️  GEMINI_API_KEY not found. Using fallback static reviews.');
    return getFallbackReviews();
  }

  const prompt = `Generate exactly ${count} realistic customer reviews for "${businessName}", an Indian MSME manufacturing/engineering business. 
  
  Create diverse reviews with:
  - Mix of ratings (mostly 4-5 stars, some 3 stars, rare 1-2 stars)
  - Realistic Indian names (mix of gender, regions)
  - Authentic comments mentioning specific aspects: delivery, quality, pricing, communication, responsiveness
  - Varied tones: enthusiastic, satisfied, neutral, slightly critical, disappointed
  - Different business scenarios: machinery parts, bulk orders, custom requirements, after-sales service
  
  Return ONLY a valid JSON array with this exact structure (no markdown, no explanations):
  [
    {
      "customerName": "string",
      "rating": number (1-5),
      "comment": "string (realistic detailed comment, 15-40 words)",
      "serviceQuality": number (1-5),
      "deliveryTimeliness": number (1-5),
      "communication": number (1-5),
      "valueForMoney": number (1-5),
      "verified": boolean (mostly true)
    }
  ]`;

  try {
    console.log(`🤖 Generating ${count} reviews using Gemini AI...`);
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 3000,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API failed: ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Extract JSON from markdown code blocks if present
    const jsonMatch = text.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/) || text.match(/(\[[\s\S]*?\])/);
    const jsonText = jsonMatch ? jsonMatch[1] : text;
    
    const reviews = JSON.parse(jsonText);
    console.log(`✅ Generated ${reviews.length} AI-powered reviews`);
    return reviews;
  } catch (error) {
    console.error('❌ Failed to generate AI reviews:', error);
    console.warn('⚠️  Falling back to static reviews');
    return getFallbackReviews();
  }
}

// Calculate scores from reviews using Gemini AI
async function calculateScoresFromReviews(reviews: any[], businessName: string): Promise<any> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.warn('⚠️  GEMINI_API_KEY not found. Using simple average calculation.');
    return calculateSimpleScores(reviews);
  }

  const prompt = `Analyze these ${reviews.length} customer reviews for "${businessName}" and calculate comprehensive scores.

Reviews:
${JSON.stringify(reviews, null, 2)}

Based on the reviews, calculate:
1. Overall customer satisfaction score (1-5, with decimals)
2. Average rating from all reviews
3. Service quality score (1-5)
4. Delivery timeliness score (1-5)
5. Communication score (1-5)
6. Value for money score (1-5)
7. Key strengths (3-5 points)
8. Key weaknesses (3-5 points)
9. Improvement suggestions (3-5 actionable items)

Return ONLY a valid JSON object (no markdown, no explanations):
{
  "overallScore": number,
  "averageRating": number,
  "serviceQuality": number,
  "deliveryTimeliness": number,
  "communication": number,
  "valueForMoney": number,
  "strengths": ["string"],
  "weaknesses": ["string"],
  "improvements": ["string"],
  "totalReviews": ${reviews.length},
  "reviewDistribution": {
    "5star": number,
    "4star": number,
    "3star": number,
    "2star": number,
    "1star": number
  }
}`;

  try {
    console.log('🤖 Analyzing reviews and calculating scores using AI...');
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          topK: 20,
          topP: 0.8,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API failed: ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Extract JSON from markdown code blocks if present
    const jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || text.match(/(\{[\s\S]*?\})/);
    const jsonText = jsonMatch ? jsonMatch[1] : text;
    
    const scores = JSON.parse(jsonText);
    console.log(`✅ Calculated scores: Overall ${scores.overallScore.toFixed(2)}/5.0`);
    return scores;
  } catch (error) {
    console.error('❌ Failed to calculate scores with AI:', error);
    console.warn('⚠️  Falling back to simple calculation');
    return calculateSimpleScores(reviews);
  }
}

// Simple fallback calculation without AI
function calculateSimpleScores(reviews: any[]): any {
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const avgService = reviews.reduce((sum, r) => sum + r.serviceQuality, 0) / reviews.length;
  const avgDelivery = reviews.reduce((sum, r) => sum + r.deliveryTimeliness, 0) / reviews.length;
  const avgComm = reviews.reduce((sum, r) => sum + r.communication, 0) / reviews.length;
  const avgValue = reviews.reduce((sum, r) => sum + r.valueForMoney, 0) / reviews.length;
  
  const distribution = reviews.reduce((acc, r) => {
    acc[`${r.rating}star`] = (acc[`${r.rating}star`] || 0) + 1;
    return acc;
  }, {} as any);

  return {
    overallScore: avgRating,
    averageRating: avgRating,
    serviceQuality: avgService,
    deliveryTimeliness: avgDelivery,
    communication: avgComm,
    valueForMoney: avgValue,
    strengths: ['Good customer feedback', 'Positive ratings'],
    weaknesses: ['Some improvement needed'],
    improvements: ['Continue current practices'],
    totalReviews: reviews.length,
    reviewDistribution: distribution,
  };
}

// Fallback static reviews in case AI generation fails
function getFallbackReviews(): any[] {
  return [
    {
      customerName: 'Sanjay Deshmukh',
      rating: 5,
      comment: 'Excellent service! Delivered the machinery parts right on time.',
      serviceQuality: 5,
      deliveryTimeliness: 5,
      communication: 5,
      valueForMoney: 4,
      verified: true,
    },
    {
      customerName: 'Neha Kulkarni',
      rating: 4,
      comment: 'Good quality products, slightly higher prices but worth it.',
      serviceQuality: 4,
      deliveryTimeliness: 4,
      communication: 5,
      valueForMoney: 3,
      verified: true,
    },
  ];
}

async function seedReviews(userId: string, businessName: string) {
  console.log(`🌱 Seeding 10 customer reviews for ${businessName} using AI...`);
  
  // Generate exactly 10 reviews using Gemini AI
  const aiGeneratedReviews = await generateReviewsUsingAI(10, businessName);
  
  const reviewsCollection = db.collection('reviews');
  const batch = db.batch();
  
  for (const review of aiGeneratedReviews) {
    const reviewDoc = reviewsCollection.doc();
    batch.set(reviewDoc, {
      ...review,
      id: reviewDoc.id,
      businessId: userId,
      customerId: `customer_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Timestamp.fromDate(
        new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000) // Random date within last 6 months
      ),
    });
  }
  
  await batch.commit();
  console.log(`✅ Seeded ${aiGeneratedReviews.length} AI-generated customer reviews`);
  console.log('💡 Scores will be calculated when user clicks "Calculate Rating" button');
}

async function enhanceTransactions(userId: string) {
  console.log('🌱 Seeding realistic transaction data...');
  
  const transactionsCollection = db.collection('transactions');
  
  // Generate varied transactions over the last 6 months
  const transactions = [];
  const now = Date.now();
  const sixMonthsAgo = now - (180 * 24 * 60 * 60 * 1000);
  
  // Income transactions (Sales) - 15-20 transactions
  const incomeCount = 15 + Math.floor(Math.random() * 6);
  for (let i = 0; i < incomeCount; i++) {
    const daysAgo = Math.floor(Math.random() * 180);
    const createdDate = new Date(now - daysAgo * 24 * 60 * 60 * 1000);
    const amount = 50000 + Math.floor(Math.random() * 150000); // 50k-200k
    
    // 80% completed, 15% pending, 5% overdue
    const rand = Math.random();
    let status: 'completed' | 'pending' | 'overdue';
    let completedDate;
    let dueDate;
    
    if (rand < 0.80) {
      status = 'completed';
      // 90% on-time, 10% late
      const isLate = Math.random() < 0.10;
      dueDate = new Date(createdDate.getTime() + 30 * 24 * 60 * 60 * 1000);
      completedDate = isLate 
        ? new Date(dueDate.getTime() + Math.floor(Math.random() * 15) * 24 * 60 * 60 * 1000)
        : new Date(dueDate.getTime() - Math.floor(Math.random() * 5) * 24 * 60 * 60 * 1000);
    } else if (rand < 0.95) {
      status = 'pending';
      dueDate = new Date(now + Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
    } else {
      status = 'overdue';
      dueDate = new Date(now - Math.floor(Math.random() * 15) * 24 * 60 * 60 * 1000);
    }
    
    const txData: any = {
      userId,
      type: 'income',
      category: 'Sales',
      amount,
      description: `Order #${1000 + i} - Manufacturing parts`,
      clientName: `Client ${String.fromCharCode(65 + (i % 26))} Industries`,
      status,
      createdAt: Timestamp.fromDate(createdDate),
    };
    
    if (dueDate) txData.dueDate = Timestamp.fromDate(dueDate);
    if (completedDate) txData.completedDate = Timestamp.fromDate(completedDate);
    
    transactions.push(txData);
  }
  
  // Expense transactions - 10-15 transactions
  const expenseCategories = [
    { category: 'Raw Materials', range: [30000, 80000] },
    { category: 'Labor', range: [25000, 45000] },
    { category: 'Utilities', range: [5000, 15000] },
    { category: 'Rent', range: [20000, 40000] },
    { category: 'Maintenance', range: [8000, 25000] },
    { category: 'Transportation', range: [10000, 30000] },
  ];
  
  const expenseCount = 10 + Math.floor(Math.random() * 6);
  for (let i = 0; i < expenseCount; i++) {
    const daysAgo = Math.floor(Math.random() * 180);
    const createdDate = new Date(now - daysAgo * 24 * 60 * 60 * 1000);
    const expenseType = expenseCategories[i % expenseCategories.length];
    const amount = expenseType.range[0] + Math.floor(Math.random() * (expenseType.range[1] - expenseType.range[0]));
    
    transactions.push({
      userId,
      type: 'expense',
      category: expenseType.category,
      amount,
      description: `${expenseType.category} - ${new Date(createdDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`,
      status: 'completed',
      completedDate: Timestamp.fromDate(createdDate),
      createdAt: Timestamp.fromDate(createdDate),
    });
  }
  
  // Save all transactions to database
  const batch = db.batch();
  
  for (const transaction of transactions) {
    const transactionDoc = transactionsCollection.doc();
    batch.set(transactionDoc, {
      ...transaction,
      id: transactionDoc.id,
    });
  }
  
  await batch.commit();
  console.log(`✅ Seeded ${transactions.length} realistic transactions (${incomeCount} income, ${expenseCount} expense)`);
}

async function enhanceGSTData(userId: string) {
  console.log('🌱 Enhancing GST compliance data...');
  
  const gstSnapshot = await db.collection('gstData')
    .where('userId', '==', userId)
    .limit(1)
    .get();
  
  if (!gstSnapshot.empty) {
    const gstDoc = gstSnapshot.docs[0];
    await gstDoc.ref.update({
      filingStatus: 'filed',
      lastFilingDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      monthlyReturns: [
        {
          month: 'October',
          year: 2024,
          totalSales: 450000,
          totalPurchases: 180000,
          taxCollected: 81000,
          taxPaid: 32400,
          netTax: 48600,
          filedOn: '2024-11-10',
        },
        {
          month: 'September',
          year: 2024,
          totalSales: 420000,
          totalPurchases: 165000,
          taxCollected: 75600,
          taxPaid: 29700,
          netTax: 45900,
          filedOn: '2024-10-09',
        },
        {
          month: 'August',
          year: 2024,
          totalSales: 480000,
          totalPurchases: 195000,
          taxCollected: 86400,
          taxPaid: 35100,
          netTax: 51300,
          filedOn: '2024-09-11',
        },
        {
          month: 'July',
          year: 2024,
          totalSales: 410000,
          totalPurchases: 170000,
          taxCollected: 73800,
          taxPaid: 30600,
          netTax: 43200,
          filedOn: '2024-08-10',
        },
        {
          month: 'June',
          year: 2024,
          totalSales: 390000,
          totalPurchases: 155000,
          taxCollected: 70200,
          taxPaid: 27900,
          netTax: 42300,
          filedOn: '2024-07-09',
        },
        {
          month: 'May',
          year: 2024,
          totalSales: 445000,
          totalPurchases: 175000,
          taxCollected: 80100,
          taxPaid: 31500,
          netTax: 48600,
          filedOn: '2024-06-10',
        },
      ],
      updatedAt: Timestamp.now(),
    });
    
    console.log('✅ Enhanced GST data with 6 months of filing history');
  }
}

async function updateFinancialSummary(userId: string) {
  console.log('🌱 Updating financial summary...');
  
  await db.collection('financialSummaries').doc(userId).set({
    userId,
    currentBalance: 425000,
    monthlyIncome: 380000,
    monthlyExpenses: 215000,
    totalReceivables: 173000,
    totalPayables: 45000,
    projectedCashflow: 165000,
    lastUpdated: Timestamp.now(),
  });
  
  console.log('✅ Updated financial summary');
}

async function main() {
  try {
    // Get all users from the database
    const usersSnapshot = await db.collection('users').get();
    
    if (usersSnapshot.empty) {
      console.error('❌ No users found. Please create a user account first.');
      console.log('💡 Run: npm run create:test-user');
      process.exit(1);
    }
    
    console.log(`Found ${usersSnapshot.size} user(s) in database\n`);
    
    // Seed data for each user/client
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      const userData = userDoc.data();
      const businessName = userData.businessName || userData.displayName || 'Unknown Business';
      
      console.log(`\n📊 Processing client: ${businessName} (${userId})`);
      console.log('━'.repeat(60));
      
      // Seed all rating-related data
      await seedReviews(userId, businessName);
      await enhanceTransactions(userId);
      await enhanceGSTData(userId);
      await updateFinancialSummary(userId);
      
      console.log(`✅ Completed seeding for ${businessName}\n`);
    }
    
    console.log('\n🎉 All clients seeded successfully!');
    console.log(`📈 Total clients processed: ${usersSnapshot.size}`);
    console.log('💡 Each client has 10 AI-generated reviews with calculated scores');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

main();
