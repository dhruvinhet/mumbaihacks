// Gemini AI Configuration
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
export const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

export async function generateAIInsight(prompt: string): Promise<string> {
  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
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
          maxOutputTokens: 1024,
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
      throw new Error('Failed to generate AI insight');
    }

    const data: GeminiResponse = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || 'No insight available';
  } catch (error) {
    console.error('AI Insight Error:', error);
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

export async function generatePaymentReminder(clientName: string, amount: number, daysOverdue: number, language: string = 'English'): Promise<string> {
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
