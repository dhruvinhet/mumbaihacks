/**
 * Gemini AI Service - Server-side only
 * API key is securely stored and never exposed to the client
 */

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Get API key from environment/secrets
function getApiKey(): string {
  return process.env.GEMINI_API_KEY || '';
}

interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

export async function generateAIInsight(prompt: string, maxTokens: number = 1024): Promise<string> {
  const apiKey = getApiKey();
  
  console.log('🔑 Gemini API Key status:', apiKey ? `Present (${apiKey.substring(0, 10)}...)` : 'MISSING');
  
  if (!apiKey) {
    console.error('❌ Gemini API key not configured');
    return 'Unable to generate insight at this time.';
  }

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: maxTokens,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Gemini API Error:', response.status, errorText);
      throw new Error(`Failed to generate AI insight: ${response.status}`);
    }

    const data = await response.json() as GeminiResponse;
    const result = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No insight available';
    console.log('✅ Gemini API Success, response length:', result.length);
    return result;
  } catch (error) {
    console.error('❌ AI Insight Error:', error);
    return 'Unable to generate insight at this time.';
  }
}

export async function generateFinancialAnalysis(businessData: {
  bankBalance: number;
  monthlySales: number;
  receivables: number;
  expenses: number;
  sector: string;
}): Promise<string> {
  const prompt = `
    As a financial advisor for MSMEs in India, analyze the following business data and provide actionable insights:
    
    Business Sector: ${businessData.sector}
    Current Bank Balance: ₹${businessData.bankBalance.toLocaleString('en-IN')}
    Monthly Sales: ₹${businessData.monthlySales.toLocaleString('en-IN')}
    Outstanding Receivables: ₹${businessData.receivables.toLocaleString('en-IN')}
    Upcoming Expenses: ₹${businessData.expenses.toLocaleString('en-IN')}
    
    Please provide:
    1. Cash flow health assessment
    2. Potential risks or concerns
    3. Recommendations for improvement
    4. Any government schemes or subsidies that might be applicable
    
    Keep the response concise and actionable in 3-4 points.
  `;

  return generateAIInsight(prompt);
}

export async function generatePaymentReminder(
  clientName: string, 
  amount: number, 
  daysOverdue: number, 
  language: string = 'English'
): Promise<string> {
  const prompt = `
    Generate a polite but professional payment reminder message for:
    - Client: ${clientName}
    - Amount Due: ₹${amount.toLocaleString('en-IN')}
    - Days Overdue: ${daysOverdue}
    
    Provide the message in ${language}. Keep it brief, professional, and friendly.
    Format it as a WhatsApp message (include appropriate emojis).
  `;

  return generateAIInsight(prompt);
}

export async function generateDailyDigest(dailyData: {
  collections: number;
  avgCollections: number;
  pendingPayments: number;
  alerts: string[];
}): Promise<string> {
  const percentChange = ((dailyData.collections - dailyData.avgCollections) / dailyData.avgCollections * 100).toFixed(1);
  
  const prompt = `
    Generate a brief daily financial digest WhatsApp message for an MSME owner:
    
    - Today's Collections: ₹${dailyData.collections.toLocaleString('en-IN')}
    - Compared to Average: ${percentChange}%
    - Pending Payments: ₹${dailyData.pendingPayments.toLocaleString('en-IN')}
    - Active Alerts: ${dailyData.alerts.length > 0 ? dailyData.alerts.join(', ') : 'None'}
    
    Make it conversational, brief (2-3 lines), and include relevant emojis.
    End with an encouraging note if finances are healthy, or a gentle action item if attention is needed.
  `;

  return generateAIInsight(prompt);
}

/**
 * Analyze customer reviews using AI to extract sentiment and insights
 */
export async function analyzeCustomerReviews(reviews: Array<{
  customerName: string;
  rating: number;
  comment: string;
  serviceQuality: number;
  deliveryTimeliness: number;
  communication: number;
  valueForMoney: number;
}>): Promise<string> {
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const recentReviews = reviews.slice(0, 10);
  
  const reviewSummary = recentReviews.map(r => 
    `- ${r.customerName}: ${r.rating}/5 - "${r.comment}"`
  ).join('\n');

  const prompt = `
    As a business intelligence analyst, analyze these customer reviews for an Indian MSME:
    
    Overall Statistics:
    - Total Reviews: ${reviews.length}
    - Average Rating: ${avgRating.toFixed(1)}/5
    - Verified: ${reviews.filter(r => 'verified' in r && r.verified).length}
    
    Recent Reviews:
    ${reviewSummary}
    
    Provide a concise analysis covering:
    1. **Strengths**: What customers love (2-3 points)
    2. **Areas for Improvement**: Common complaints or concerns (2-3 points)
    3. **Sentiment Trend**: Overall customer sentiment (positive/neutral/negative)
    4. **Action Items**: Specific recommendations to improve ratings (2-3 points)
    
    Keep it actionable and specific. Use bullet points for clarity.
  `;

  return generateAIInsight(prompt, 1536); // Increased token limit for review analysis
}

/**
 * Generate business health report based on rating metrics
 */
export async function generateBusinessHealthReport(ratingData: {
  overallScore: number;
  metrics: {
    customerReviews: { score: number; details: string };
    financialHealth: { score: number; details: string };
    complianceScore: { score: number; details: string };
    transactionConsistency: { score: number; details: string };
    businessStability: { score: number; details: string };
  };
  previousScore?: number;
}): Promise<string> {
  const scoreChange = ratingData.previousScore 
    ? (ratingData.overallScore - ratingData.previousScore).toFixed(1)
    : 'N/A';

  const prompt = `
    As a business consultant for Indian MSMEs, analyze this business health rating report:
    
    **Overall Business Health Score**: ${ratingData.overallScore}/5
    ${ratingData.previousScore ? `**Change from Last Period**: ${scoreChange > '0' ? '+' : ''}${scoreChange}` : ''}
    
    **Metric Breakdown**:
    1. Customer Reviews (30% weight): ${ratingData.metrics.customerReviews.score}/5
       - ${ratingData.metrics.customerReviews.details}
    
    2. Financial Health (25% weight): ${ratingData.metrics.financialHealth.score}/5
       - ${ratingData.metrics.financialHealth.details}
    
    3. Compliance Score (20% weight): ${ratingData.metrics.complianceScore.score}/5
       - ${ratingData.metrics.complianceScore.details}
    
    4. Transaction Consistency (15% weight): ${ratingData.metrics.transactionConsistency.score}/5
       - ${ratingData.metrics.transactionConsistency.details}
    
    5. Business Stability (10% weight): ${ratingData.metrics.businessStability.score}/5
       - ${ratingData.metrics.businessStability.details}
    
    Provide a comprehensive business health report including:
    1. **Executive Summary**: Overall assessment in 2-3 sentences
    2. **Key Strengths**: Top 3 performing areas
    3. **Critical Concerns**: Top 2-3 areas needing immediate attention
    4. **90-Day Action Plan**: Specific, prioritized recommendations to improve the overall score
    5. **Potential Impact**: Expected score improvement if recommendations are followed
    
    Make it actionable, specific to Indian MSME context, and prioritized by impact.
  `;

  return generateAIInsight(prompt, 2048); // Increased token limit for comprehensive reports
}

/**
 * Generate personalized improvement suggestions based on weak metrics
 */
export async function generateImprovementSuggestions(
  weakMetrics: Array<{ name: string; score: number; details: string; weight: number }>
): Promise<string> {
  const metricsList = weakMetrics.map((m, i) => 
    `${i + 1}. ${m.name}: ${m.score}/5 (${m.weight}% weight) - ${m.details}`
  ).join('\n');

  const prompt = `
    As a business improvement consultant for Indian MSMEs, provide specific actionable suggestions to improve these underperforming metrics:
    
    ${metricsList}
    
    For each metric, provide:
    - **Quick Wins**: Actions that can be implemented this week
    - **Medium-term Strategies**: 30-day improvement plans
    - **Long-term Goals**: 90-day transformation targets
    - **Expected Impact**: How much the score could improve
    
    Prioritize by:
    1. Ease of implementation
    2. Potential impact on overall rating
    3. Cost-effectiveness
    
    Keep recommendations specific, practical, and suitable for Indian business context.
  `;

  return generateAIInsight(prompt, 2048); // Increased token limit for detailed suggestions
}

/**
 * Summarize and categorize customer feedback themes
 */
export async function extractReviewThemes(comments: string[]): Promise<string> {
  const sampleComments = comments.slice(0, 20).join('\n- ');
  
  const prompt = `
    Analyze these customer review comments and identify common themes:
    
    - ${sampleComments}
    
    Provide:
    1. **Top 5 Positive Themes**: What customers consistently praise
    2. **Top 3 Negative Themes**: What customers consistently complain about
    3. **Emerging Trends**: Any new patterns in recent feedback
    4. **Priority Actions**: Most urgent issues to address
    
    Format as clear bullet points. Be specific and actionable.
  `;

  return generateAIInsight(prompt, 1536); // Increased token limit for theme analysis
}

/**
 * Analyze transaction patterns and generate credit score with insights
 */
export async function analyzeTransactionBehavior(transactions: {
  amount: number;
  type: 'income' | 'expense';
  category: string;
  status: 'completed' | 'pending' | 'overdue';
  dueDate?: Date;
  completedDate?: Date;
  createdAt: Date;
}[]): Promise<{
  creditScore: number;
  scoreChange: number;
  insights: string[];
  patterns: {
    avgTransactionSize: number;
    onTimePaymentRate: number;
    latePaymentRate: number;
    totalTransactions: number;
    avgDelayDays: number;
    spendingTrend: 'increasing' | 'decreasing' | 'stable';
    categoryBreakdown: { category: string; percentage: number }[];
  };
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
}> {
  // Calculate basic statistics
  const totalTransactions = transactions.length;
  const avgTransactionSize = transactions.reduce((sum, t) => sum + t.amount, 0) / totalTransactions;
  
  // Calculate on-time payment rate
  const completedTransactions = transactions.filter(t => t.status === 'completed');
  const lateTransactions = completedTransactions.filter(t => 
    t.completedDate && t.dueDate && new Date(t.completedDate) > new Date(t.dueDate)
  );
  const onTimePaymentRate = completedTransactions.length > 0 
    ? Math.round(((completedTransactions.length - lateTransactions.length) / completedTransactions.length) * 100)
    : 100;
  const latePaymentRate = 100 - onTimePaymentRate;
  
  // Calculate average delay days
  const avgDelayDays = lateTransactions.length > 0
    ? Math.round(lateTransactions.reduce((sum, t) => {
        if (t.completedDate && t.dueDate) {
          return sum + Math.ceil((new Date(t.completedDate).getTime() - new Date(t.dueDate).getTime()) / (1000 * 60 * 60 * 24));
        }
        return sum;
      }, 0) / lateTransactions.length)
    : 0;
  
  // Determine spending trend
  const recentTransactions = transactions.slice(0, Math.floor(transactions.length / 2));
  const olderTransactions = transactions.slice(Math.floor(transactions.length / 2));
  const recentAvg = recentTransactions.reduce((sum, t) => sum + t.amount, 0) / recentTransactions.length;
  const olderAvg = olderTransactions.reduce((sum, t) => sum + t.amount, 0) / olderTransactions.length;
  const spendingTrend = recentAvg > olderAvg * 1.1 ? 'increasing' : recentAvg < olderAvg * 0.9 ? 'decreasing' : 'stable';
  
  // Category breakdown
  const categoryTotals: Record<string, number> = {};
  transactions.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });
  const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      percentage: Math.round((amount / totalAmount) * 100)
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5);
  
  // Calculate base credit score
  let creditScore = 300; // Base score
  
  // On-time payment factor (0-350 points)
  creditScore += Math.floor(onTimePaymentRate * 3.5);
  
  // Transaction volume factor (0-100 points)
  const volumeScore = Math.min(100, totalTransactions * 2);
  creditScore += volumeScore;
  
  // Spending trend factor (-50 to +50 points)
  if (spendingTrend === 'stable') creditScore += 50;
  else if (spendingTrend === 'decreasing') creditScore += 25;
  else creditScore -= 25;
  
  // Delay penalty (-200 to 0 points)
  const delayPenalty = Math.min(200, avgDelayDays * 10);
  creditScore -= delayPenalty;
  
  // Cap the score
  creditScore = Math.max(300, Math.min(850, creditScore));
  
  // Determine risk level
  let riskLevel: 'low' | 'medium' | 'high';
  if (creditScore >= 700) riskLevel = 'low';
  else if (creditScore >= 600) riskLevel = 'medium';
  else riskLevel = 'high';
  
  // Generate AI insights using Gemini
  const prompt = `
    As a financial credit analyst for Indian MSMEs, analyze this transaction pattern data and provide insights:
    
    **Transaction Metrics:**
    - Total Transactions: ${totalTransactions}
    - Average Transaction Size: ₹${avgTransactionSize.toLocaleString('en-IN')}
    - On-Time Payment Rate: ${onTimePaymentRate}%
    - Late Payment Rate: ${latePaymentRate}%
    - Average Delay: ${avgDelayDays} days
    - Spending Trend: ${spendingTrend}
    - Calculated Credit Score: ${creditScore}/850
    
    **Top Spending Categories:**
    ${categoryBreakdown.map(c => `- ${c.category}: ${c.percentage}%`).join('\n')}
    
    Provide in JSON format:
    {
      "insights": [
        "3-5 key behavioral patterns observed",
        "Include specific observations about payment punctuality",
        "Note any concerning trends or positive habits"
      ],
      "recommendations": [
        "3-5 specific actionable recommendations",
        "Focus on credit score improvement",
        "Include both short-term and long-term suggestions"
      ],
      "summary": "A 2-3 sentence executive summary of the user's financial behavior and creditworthiness"
    }
    
    Keep language professional but conversational. Focus on actionable insights for Indian MSME context.
  `;
  
  try {
    const aiResponse = await generateAIInsight(prompt);
    // Try to parse JSON from the response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        creditScore,
        scoreChange: 0, // Would need historical data to calculate
        insights: parsed.insights || [],
        patterns: {
          avgTransactionSize,
          onTimePaymentRate,
          latePaymentRate,
          totalTransactions,
          avgDelayDays,
          spendingTrend,
          categoryBreakdown,
        },
        recommendations: parsed.recommendations || [],
        riskLevel,
        summary: parsed.summary || '',
      };
    }
  } catch (error) {
    console.error('Error parsing AI response:', error);
  }
  
  // Fallback response if AI fails
  return {
    creditScore,
    scoreChange: 0,
    insights: [
      `You have completed ${totalTransactions} transactions with an average size of ₹${Math.round(avgTransactionSize).toLocaleString('en-IN')}`,
      `Your on-time payment rate is ${onTimePaymentRate}%, which is ${onTimePaymentRate >= 90 ? 'excellent' : onTimePaymentRate >= 75 ? 'good' : 'needs improvement'}`,
      `Your spending trend is ${spendingTrend}, indicating ${spendingTrend === 'stable' ? 'consistent financial discipline' : spendingTrend === 'increasing' ? 'growing expenses' : 'controlled spending'}`,
    ],
    patterns: {
      avgTransactionSize,
      onTimePaymentRate,
      latePaymentRate,
      totalTransactions,
      avgDelayDays,
      spendingTrend,
      categoryBreakdown,
    },
    recommendations: [
      'Maintain or improve your on-time payment rate to boost credit score',
      'Set up automatic payment reminders for due dates',
      'Monitor your spending trends and adjust budget accordingly',
    ],
    riskLevel,
    summary: `Based on ${totalTransactions} transactions, your credit score is ${creditScore}/850 with ${riskLevel} risk level. Your ${onTimePaymentRate}% on-time payment rate demonstrates ${onTimePaymentRate >= 90 ? 'excellent' : onTimePaymentRate >= 75 ? 'good' : 'developing'} financial discipline.`,
  };
}
