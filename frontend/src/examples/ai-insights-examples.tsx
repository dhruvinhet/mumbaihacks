/**
 * Example: Using AI-Powered Rating Insights
 * This example shows how to integrate AI insights into your application
 */

import { useState, useEffect } from 'react';
import { 
  calculateBusinessRating, 
  getAIInsights, 
  regenerateAIInsights,
  addCustomerReview,
  getBusinessRating,
} from '../lib/api';

/**
 * Example 1: Calculate rating and get automatic AI insights
 */
async function calculateWithAIInsights() {
  try {
    console.log('Calculating business rating with AI insights...');
    
    // This automatically generates AI insights
    const rating = await calculateBusinessRating();
    
    console.log('Overall Score:', rating.overallScore);
    console.log('\n--- AI Insights ---');
    console.log('Health Report:', rating.aiInsights?.healthReport);
    console.log('Review Analysis:', rating.aiInsights?.reviewAnalysis);
    console.log('Improvement Suggestions:', rating.aiInsights?.improvementSuggestions);
    
    return rating;
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Example 2: Get existing AI insights without recalculating
 */
async function getExistingInsights() {
  try {
    const insights = await getAIInsights();
    
    if (!insights) {
      console.log('No insights available. Calculate rating first.');
      return null;
    }
    
    console.log('Existing AI Insights:');
    console.log(insights);
    
    return insights;
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Example 3: Regenerate insights after new data
 */
async function updateInsightsAfterChanges() {
  try {
    // Add a new review
    await addCustomerReview({
      customerId: 'cust_123',
      customerName: 'New Customer',
      rating: 5,
      comment: 'Excellent service!',
      serviceQuality: 5,
      deliveryTimeliness: 5,
      communication: 5,
      valueForMoney: 5,
      verified: true,
    });
    
    console.log('New review added. Regenerating insights...');
    
    // Regenerate insights with new review data
    const insights = await regenerateAIInsights();
    
    console.log('Updated insights:', insights);
    
    return insights;
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Example 4: Display insights in a React component
 */
function BusinessInsightsDisplay() {
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInsights() {
      try {
        const data = await getAIInsights();
        setInsights(data);
      } catch (error) {
        console.error('Failed to load insights:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadInsights();
  }, []);

  if (loading) return <div>Loading insights...</div>;
  if (!insights) return <div>No insights available</div>;

  return (
    <div className="space-y-6">
      {/* Health Report */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-bold mb-2">Business Health Report</h3>
        <p className="text-sm whitespace-pre-line">{insights.healthReport}</p>
      </div>

      {/* Review Analysis */}
      <div className="bg-purple-50 p-4 rounded-lg">
        <h3 className="font-bold mb-2">Customer Review Analysis</h3>
        <p className="text-sm whitespace-pre-line">{insights.reviewAnalysis}</p>
      </div>

      {/* Improvement Suggestions */}
      <div className="bg-orange-50 p-4 rounded-lg">
        <h3 className="font-bold mb-2">Improvement Suggestions</h3>
        <p className="text-sm whitespace-pre-line">{insights.improvementSuggestions}</p>
      </div>
    </div>
  );
}

/**
 * Example 5: Using insights to create action items
 */
async function extractActionItems() {
  try {
    const insights = await getAIInsights();
    
    if (!insights) return [];
    
    // Parse improvement suggestions to extract action items
    const suggestions = insights.improvementSuggestions || '';
    const actionItems = [];
    
    // Look for "Quick Wins", "Action Items", or numbered lists
    const lines = suggestions.split('\n');
    for (const line of lines) {
      if (line.includes('•') || line.match(/^\d+\./)) {
        actionItems.push(line.trim());
      }
    }
    
    console.log('Extracted Action Items:');
    actionItems.forEach(item => console.log('-', item));
    
    return actionItems;
  } catch (error) {
    console.error('Error:', error);
    return [];
  }
}

/**
 * Example 6: Create a weekly report
 */
async function generateWeeklyReport() {
  try {
    const rating = await calculateBusinessRating();
    const insights = rating.aiInsights;
    
    const report = {
      weekOf: new Date().toLocaleDateString(),
      overallScore: rating.overallScore,
      metrics: {
        customerReviews: rating.metrics.customerReviews.score,
        financialHealth: rating.metrics.financialHealth.score,
        compliance: rating.metrics.complianceScore.score,
        transactions: rating.metrics.transactionConsistency.score,
        stability: rating.metrics.businessStability.score,
      },
      aiSummary: {
        healthReport: insights?.healthReport?.substring(0, 200) + '...',
        topStrengths: extractStrengths(insights?.healthReport || ''),
        urgentActions: extractUrgentActions(insights?.improvementSuggestions || ''),
      },
    };
    
    console.log('Weekly Business Report:', report);
    return report;
  } catch (error) {
    console.error('Error:', error);
  }
}

// Helper functions
function extractStrengths(text: string): string[] {
  const match = text.match(/Key Strengths:([^]*?)(?:Critical Concerns|$)/);
  if (!match) return [];
  
  return match[1]
    .split('\n')
    .filter(line => line.includes('•') || line.match(/^\d+\./))
    .map(line => line.trim());
}

function extractUrgentActions(text: string): string[] {
  const match = text.match(/Quick Wins([^]*?)(?:Medium-term|$)/);
  if (!match) return [];
  
  return match[1]
    .split('\n')
    .filter(line => line.includes('•'))
    .map(line => line.trim());
}

/**
 * Example 7: Monitor score improvement over time
 */
async function trackImprovementProgress() {
  try {
    const rating = await getBusinessRating();
    
    if (!rating || rating.history.length < 2) {
      console.log('Not enough history to track progress');
      return;
    }
    
    const currentScore = rating.overallScore;
    const previousScore = rating.history[rating.history.length - 2].score;
    const change = currentScore - previousScore;
    const percentChange = ((change / previousScore) * 100).toFixed(1);
    
    console.log('Score Progress:');
    console.log('- Previous:', previousScore);
    console.log('- Current:', currentScore);
    console.log('- Change:', change > 0 ? '+' + change : change);
    console.log('- % Change:', percentChange + '%');
    
    if (change > 0) {
      console.log('✅ Great! Your score is improving!');
    } else if (change < 0) {
      console.log('⚠️ Score decreased. Check AI insights for action items.');
    } else {
      console.log('Score unchanged. Review improvement suggestions.');
    }
    
    return { currentScore, previousScore, change, percentChange };
  } catch (error) {
    console.error('Error:', error);
  }
}

// Export all examples
export {
  calculateWithAIInsights,
  getExistingInsights,
  updateInsightsAfterChanges,
  BusinessInsightsDisplay,
  extractActionItems,
  generateWeeklyReport,
  trackImprovementProgress,
};
