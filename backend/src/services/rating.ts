/**
 * Business Rating Service - Calculate and manage business health ratings
 * Rates businesses on a scale of 1-5 based on multiple metrics
 */

import { db } from '../firebase';
import { Timestamp } from 'firebase-admin/firestore';
import * as gemini from './gemini';

// Rating interfaces
export interface BusinessRating {
  id: string;
  userId: string;
  overallScore: number; // 1-5
  metrics: RatingMetrics;
  history: RatingHistory[];
  aiInsights?: AIInsights; // AI-generated insights
  lastCalculated: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AIInsights {
  reviewAnalysis?: string;
  healthReport?: string;
  improvementSuggestions?: string;
  reviewThemes?: string;
  generatedAt: Timestamp;
}

export interface RatingMetrics {
  customerReviews: MetricScore; // Based on customer reviews/ratings
  financialHealth: MetricScore; // Cash flow, profitability
  complianceScore: MetricScore; // GST filing, tax compliance
  transactionConsistency: MetricScore; // Regular income patterns
  businessStability: MetricScore; // Age, growth metrics
}

export interface MetricScore {
  score: number; // 1-5
  weight: number; // Percentage weight in overall score
  details: string;
  rawData?: any;
}

export interface RatingHistory {
  date: Timestamp;
  score: number;
  changedMetrics: string[];
}

export interface CustomerReview {
  id: string;
  businessId: string;
  customerId: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  serviceQuality: number; // 1-5
  deliveryTimeliness: number; // 1-5
  communication: number; // 1-5
  valueForMoney: number; // 1-5
  createdAt: Timestamp;
  verified: boolean;
}

// Rating calculation weights (must sum to 100)
const RATING_WEIGHTS = {
  customerReviews: 30, // 30%
  financialHealth: 25, // 25%
  complianceScore: 20, // 20%
  transactionConsistency: 15, // 15%
  businessStability: 10, // 10%
};

/**
 * Calculate overall business rating score
 */
export async function calculateBusinessRating(userId: string): Promise<BusinessRating> {
  try {
    // Fetch all necessary data
    const [reviews, transactions, gstData, businessData, financialSummary] = await Promise.all([
      getCustomerReviews(userId),
      getTransactionMetrics(userId),
      getGSTCompliance(userId),
      getBusinessAge(userId),
      getFinancialSummary(userId),
    ]);

    // Calculate individual metric scores
    const metrics: RatingMetrics = {
      customerReviews: calculateReviewScore(reviews),
      financialHealth: calculateFinancialHealthScore(financialSummary, transactions),
      complianceScore: calculateComplianceScore(gstData),
      transactionConsistency: calculateTransactionConsistencyScore(transactions),
      businessStability: calculateBusinessStabilityScore(businessData, transactions),
    };

    // Calculate weighted overall score
    const overallScore = calculateWeightedScore(metrics);

    // Get existing rating or create new
    const existingRating = await getBusinessRating(userId);
    const history = existingRating?.history || [];

    // Add to history if score changed
    if (!existingRating || existingRating.overallScore !== overallScore) {
      const changedMetrics = existingRating 
        ? Object.keys(metrics).filter(key => 
            Math.abs(metrics[key as keyof RatingMetrics].score - 
                     existingRating.metrics[key as keyof RatingMetrics].score) > 0.1
          )
        : Object.keys(metrics);

      history.push({
        date: Timestamp.now(),
        score: overallScore,
        changedMetrics,
      });
    }

    // Generate AI insights
    const aiInsights = await generateAIInsights(reviews, metrics, overallScore, existingRating?.overallScore);

    const rating: BusinessRating = {
      id: existingRating?.id || db.collection('ratings').doc().id,
      userId,
      overallScore,
      metrics,
      history: history.slice(-30), // Keep last 30 history entries
      aiInsights,
      lastCalculated: Timestamp.now(),
      createdAt: existingRating?.createdAt || Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // Save to database
    await saveBusinessRating(rating);

    return rating;
  } catch (error) {
    console.error('Error calculating business rating:', error);
    throw error;
  }
}

/**
 * Calculate customer review score (1-5)
 */
function calculateReviewScore(reviews: CustomerReview[]): MetricScore {
  if (!reviews || reviews.length === 0) {
    return {
      score: 3.0, // Neutral score if no reviews
      weight: RATING_WEIGHTS.customerReviews,
      details: 'No customer reviews available',
    };
  }

  // Calculate average of all rating components
  const totalRatings = reviews.reduce((sum, review) => {
    return sum + (
      review.rating +
      review.serviceQuality +
      review.deliveryTimeliness +
      review.communication +
      review.valueForMoney
    ) / 5;
  }, 0);

  const avgRating = totalRatings / reviews.length;

  // Bonus for verified reviews
  const verifiedPercentage = reviews.filter(r => r.verified).length / reviews.length;
  const verifiedBonus = verifiedPercentage * 0.2; // Up to 0.2 bonus

  // Bonus for volume of reviews
  const volumeBonus = Math.min(reviews.length / 50, 0.3); // Up to 0.3 bonus at 50+ reviews

  let finalScore = avgRating + verifiedBonus + volumeBonus;
  finalScore = Math.max(1, Math.min(5, finalScore)); // Clamp between 1-5

  return {
    score: Math.round(finalScore * 10) / 10,
    weight: RATING_WEIGHTS.customerReviews,
    details: `${reviews.length} reviews, ${avgRating.toFixed(1)} avg rating, ${(verifiedPercentage * 100).toFixed(0)}% verified`,
    rawData: { avgRating, reviewCount: reviews.length, verifiedPercentage },
  };
}

/**
 * Calculate financial health score (1-5)
 */
function calculateFinancialHealthScore(
  financialSummary: any,
  transactions: any
): MetricScore {
  if (!financialSummary) {
    return {
      score: 3.0,
      weight: RATING_WEIGHTS.financialHealth,
      details: 'Insufficient financial data',
    };
  }

  let score = 3.0; // Start with neutral

  // Positive cash flow
  if (financialSummary.projectedCashflow > 0) {
    score += 0.5;
  } else if (financialSummary.projectedCashflow < -50000) {
    score -= 1.0;
  }

  // Healthy balance
  const balanceRatio = financialSummary.currentBalance / (financialSummary.monthlyExpenses || 1);
  if (balanceRatio > 3) score += 1.0; // 3+ months runway
  else if (balanceRatio > 1.5) score += 0.5;
  else if (balanceRatio < 0.5) score -= 1.0;

  // Income vs expenses
  const profitMargin = (financialSummary.monthlyIncome - financialSummary.monthlyExpenses) / 
                       (financialSummary.monthlyIncome || 1);
  if (profitMargin > 0.3) score += 0.5;
  else if (profitMargin < 0) score -= 0.5;

  // Receivables management
  const receivablesRatio = financialSummary.totalReceivables / (financialSummary.monthlyIncome || 1);
  if (receivablesRatio < 1) score += 0.3;
  else if (receivablesRatio > 3) score -= 0.5;

  score = Math.max(1, Math.min(5, score));

  return {
    score: Math.round(score * 10) / 10,
    weight: RATING_WEIGHTS.financialHealth,
    details: `₹${financialSummary.currentBalance.toLocaleString()} balance, ${(profitMargin * 100).toFixed(0)}% margin`,
    rawData: { balanceRatio, profitMargin, receivablesRatio },
  };
}

/**
 * Calculate GST compliance score (1-5)
 */
function calculateComplianceScore(gstData: any): MetricScore {
  if (!gstData) {
    return {
      score: 3.0,
      weight: RATING_WEIGHTS.complianceScore,
      details: 'GST data not available',
    };
  }

  let score = 5.0; // Start with perfect score

  // Check filing status
  if (gstData.filingStatus === 'overdue') {
    score -= 2.0;
  } else if (gstData.filingStatus === 'pending') {
    score -= 0.5;
  }

  // Check filing history
  const monthsSinceLastFiling = gstData.lastFilingDate 
    ? Math.floor((Date.now() - new Date(gstData.lastFilingDate).getTime()) / (1000 * 60 * 60 * 24 * 30))
    : 12;
  
  if (monthsSinceLastFiling > 3) score -= 1.0;
  else if (monthsSinceLastFiling > 1.5) score -= 0.5;

  // Check return consistency
  if (gstData.monthlyReturns && gstData.monthlyReturns.length > 0) {
    const regularFiling = gstData.monthlyReturns.length >= 6; // At least 6 months of data
    if (regularFiling) score += 0.5;
  }

  score = Math.max(1, Math.min(5, score));

  return {
    score: Math.round(score * 10) / 10,
    weight: RATING_WEIGHTS.complianceScore,
    details: `${gstData.filingStatus} status, last filed ${monthsSinceLastFiling} months ago`,
    rawData: { filingStatus: gstData.filingStatus, monthsSinceLastFiling },
  };
}

/**
 * Calculate transaction consistency score (1-5)
 */
function calculateTransactionConsistencyScore(transactions: any): MetricScore {
  if (!transactions || transactions.length === 0) {
    return {
      score: 2.0,
      weight: RATING_WEIGHTS.transactionConsistency,
      details: 'No transaction history',
    };
  }

  let score = 3.0;

  // Check transaction volume
  const recentTransactions = transactions.filter((t: any) => {
    const monthsAgo = (Date.now() - t.createdAt.toMillis()) / (1000 * 60 * 60 * 24 * 30);
    return monthsAgo <= 3;
  });

  const avgPerMonth = recentTransactions.length / 3;
  if (avgPerMonth > 20) score += 1.0;
  else if (avgPerMonth > 10) score += 0.5;
  else if (avgPerMonth < 3) score -= 0.5;

  // Check payment completion rate
  const completedCount = transactions.filter((t: any) => t.status === 'completed').length;
  const completionRate = completedCount / transactions.length;
  
  if (completionRate > 0.9) score += 0.7;
  else if (completionRate > 0.75) score += 0.3;
  else if (completionRate < 0.5) score -= 1.0;

  // Check overdue rate
  const overdueCount = transactions.filter((t: any) => t.status === 'overdue').length;
  const overdueRate = overdueCount / transactions.length;
  
  if (overdueRate < 0.05) score += 0.3;
  else if (overdueRate > 0.2) score -= 0.5;

  score = Math.max(1, Math.min(5, score));

  return {
    score: Math.round(score * 10) / 10,
    weight: RATING_WEIGHTS.transactionConsistency,
    details: `${recentTransactions.length} recent transactions, ${(completionRate * 100).toFixed(0)}% completion rate`,
    rawData: { avgPerMonth, completionRate, overdueRate },
  };
}

/**
 * Calculate business stability score (1-5)
 */
function calculateBusinessStabilityScore(businessData: any, transactions: any): MetricScore {
  if (!businessData) {
    return {
      score: 3.0,
      weight: RATING_WEIGHTS.businessStability,
      details: 'Business data not available',
    };
  }

  let score = 3.0;

  // Business age bonus
  const yearsInBusiness = businessData.registrationDate
    ? (Date.now() - new Date(businessData.registrationDate).getTime()) / (1000 * 60 * 60 * 24 * 365)
    : 0;
  
  if (yearsInBusiness > 5) score += 1.5;
  else if (yearsInBusiness > 3) score += 1.0;
  else if (yearsInBusiness > 1) score += 0.5;
  else if (yearsInBusiness < 0.5) score -= 0.5;

  // Growth trend (if we have transaction history)
  if (transactions && transactions.length > 10) {
    const oldTransactions = transactions.filter((t: any) => {
      const monthsAgo = (Date.now() - t.createdAt.toMillis()) / (1000 * 60 * 60 * 24 * 30);
      return monthsAgo >= 3 && monthsAgo <= 6;
    });
    const recentTransactions = transactions.filter((t: any) => {
      const monthsAgo = (Date.now() - t.createdAt.toMillis()) / (1000 * 60 * 60 * 24 * 30);
      return monthsAgo < 3;
    });

    if (oldTransactions.length > 0 && recentTransactions.length > oldTransactions.length) {
      score += 0.5; // Growing transaction volume
    }
  }

  score = Math.max(1, Math.min(5, score));

  return {
    score: Math.round(score * 10) / 10,
    weight: RATING_WEIGHTS.businessStability,
    details: `${yearsInBusiness.toFixed(1)} years in business`,
    rawData: { yearsInBusiness },
  };
}

/**
 * Calculate weighted overall score
 */
function calculateWeightedScore(metrics: RatingMetrics): number {
  const totalScore = 
    metrics.customerReviews.score * (metrics.customerReviews.weight / 100) +
    metrics.financialHealth.score * (metrics.financialHealth.weight / 100) +
    metrics.complianceScore.score * (metrics.complianceScore.weight / 100) +
    metrics.transactionConsistency.score * (metrics.transactionConsistency.weight / 100) +
    metrics.businessStability.score * (metrics.businessStability.weight / 100);

  return Math.round(totalScore * 10) / 10;
}

// Database helper functions

async function getCustomerReviews(userId: string): Promise<CustomerReview[]> {
  const snapshot = await db.collection('reviews')
    .where('businessId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();
  
  return snapshot.docs.map(doc => doc.data() as CustomerReview);
}

async function getTransactionMetrics(userId: string): Promise<any[]> {
  const snapshot = await db.collection('transactions')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(200)
    .get();
  
  return snapshot.docs.map(doc => doc.data());
}

async function getGSTCompliance(userId: string): Promise<any> {
  const snapshot = await db.collection('gstData')
    .where('userId', '==', userId)
    .limit(1)
    .get();
  
  return snapshot.empty ? null : snapshot.docs[0].data();
}

async function getBusinessAge(userId: string): Promise<any> {
  const snapshot = await db.collection('businesses')
    .where('userId', '==', userId)
    .limit(1)
    .get();
  
  return snapshot.empty ? null : snapshot.docs[0].data();
}

async function getFinancialSummary(userId: string): Promise<any> {
  const doc = await db.collection('financialSummaries').doc(userId).get();
  return doc.exists ? doc.data() : null;
}

async function saveBusinessRating(rating: BusinessRating): Promise<void> {
  await db.collection('ratings').doc(rating.userId).set(rating);
}

export async function getBusinessRating(userId: string): Promise<BusinessRating | null> {
  const doc = await db.collection('ratings').doc(userId).get();
  return doc.exists ? doc.data() as BusinessRating : null;
}

/**
 * Add a customer review
 */
export async function addCustomerReview(
  businessId: string,
  review: Omit<CustomerReview, 'id' | 'createdAt'>
): Promise<string> {
  const docRef = db.collection('reviews').doc();
  await docRef.set({
    ...review,
    id: docRef.id,
    businessId,
    createdAt: Timestamp.now(),
  });

  // Recalculate rating after new review
  await calculateBusinessRating(businessId);

  return docRef.id;
}

/**
 * Get reviews for a business
 */
export async function getReviews(businessId: string, limit: number = 50): Promise<CustomerReview[]> {
  const snapshot = await db.collection('reviews')
    .where('businessId', '==', businessId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  
  return snapshot.docs.map(doc => doc.data() as CustomerReview);
}

/**
 * Generate AI-powered insights for the business rating
 */
async function generateAIInsights(
  reviews: CustomerReview[],
  metrics: RatingMetrics,
  currentScore: number,
  previousScore?: number
): Promise<AIInsights> {
  console.log('Generating AI insights...');
  
  try {
    // Identify weak metrics (score < 3.5)
    const weakMetrics = Object.entries(metrics)
      .filter(([_, metric]) => metric.score < 3.5)
      .map(([name, metric]) => ({
        name: name.replace(/([A-Z])/g, ' $1').trim(),
        score: metric.score,
        details: metric.details,
        weight: metric.weight,
      }));

    // Generate insights in parallel for better performance
    const [reviewAnalysis, healthReport, improvementSuggestions, reviewThemes] = await Promise.all([
      // Review analysis (only if we have reviews)
      reviews.length > 0 
        ? gemini.analyzeCustomerReviews(reviews.map(r => ({
            customerName: r.customerName,
            rating: r.rating,
            comment: r.comment,
            serviceQuality: r.serviceQuality,
            deliveryTimeliness: r.deliveryTimeliness,
            communication: r.communication,
            valueForMoney: r.valueForMoney,
          })))
        : Promise.resolve('No customer reviews available yet.'),
      
      // Business health report (metrics already include transaction analysis)
      gemini.generateBusinessHealthReport({
        overallScore: currentScore,
        metrics: {
          customerReviews: { score: metrics.customerReviews.score, details: metrics.customerReviews.details },
          financialHealth: { score: metrics.financialHealth.score, details: metrics.financialHealth.details },
          complianceScore: { score: metrics.complianceScore.score, details: metrics.complianceScore.details },
          transactionConsistency: { score: metrics.transactionConsistency.score, details: metrics.transactionConsistency.details },
          businessStability: { score: metrics.businessStability.score, details: metrics.businessStability.details },
        },
        previousScore,
      }),
      
      // Improvement suggestions (only if there are weak metrics)
      weakMetrics.length > 0
        ? gemini.generateImprovementSuggestions(weakMetrics)
        : Promise.resolve('All metrics are performing well! Keep up the great work.'),
      
      // Review themes (only if we have reviews)
      reviews.length > 0
        ? gemini.extractReviewThemes(reviews.map(r => r.comment))
        : Promise.resolve('No review themes available yet.'),
    ]);

    return {
      reviewAnalysis,
      healthReport,
      improvementSuggestions,
      reviewThemes,
      generatedAt: Timestamp.now(),
    };
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return {
      reviewAnalysis: 'Unable to generate review analysis at this time.',
      healthReport: 'Unable to generate health report at this time.',
      improvementSuggestions: 'Unable to generate suggestions at this time.',
      reviewThemes: 'Unable to extract review themes at this time.',
      generatedAt: Timestamp.now(),
    };
  }
}

/**
 * Get AI insights for a business rating (without recalculating)
 */
export async function getAIInsights(userId: string): Promise<AIInsights | null> {
  const rating = await getBusinessRating(userId);
  return rating?.aiInsights || null;
}

/**
 * Regenerate AI insights for existing rating
 */
export async function regenerateAIInsights(userId: string): Promise<AIInsights> {
  const rating = await getBusinessRating(userId);
  if (!rating) {
    throw new Error('No rating found. Calculate rating first.');
  }

  const reviews = await getReviews(userId);
  const previousScore = rating.history.length > 1 
    ? rating.history[rating.history.length - 2].score 
    : undefined;

  const insights = await generateAIInsights(reviews, rating.metrics, rating.overallScore, previousScore);
  
  // Update rating with new insights
  await db.collection('ratings').doc(userId).update({
    aiInsights: insights,
    updatedAt: Timestamp.now(),
  });

  return insights;
}
