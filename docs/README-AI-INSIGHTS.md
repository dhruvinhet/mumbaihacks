# AI-Powered Rating System with Gemini API

## Overview

The FinWeave rating system now includes **AI-powered insights** using Google's Gemini API. The system analyzes your business data and provides intelligent, actionable recommendations to improve your business health score.

## AI Features

### 1. **Customer Review Analysis** 📊
Analyzes all customer reviews to extract:
- **Strengths**: What customers consistently praise
- **Areas for Improvement**: Common complaints and concerns
- **Sentiment Trend**: Overall customer sentiment analysis
- **Action Items**: Specific recommendations based on feedback

**Example Output:**
```
Strengths:
• Exceptional delivery timeliness - 95% on-time delivery
• High-quality manufacturing with precision
• Responsive customer communication

Areas for Improvement:
• Pricing concerns mentioned in 3 reviews
• Minor delays during peak season

Action Items:
• Consider value packages for bulk orders
• Add buffer time during high-demand periods
```

### 2. **Business Health Report** 📈
Comprehensive analysis of your overall business performance:
- **Executive Summary**: Quick assessment of business health
- **Key Strengths**: Top 3 performing areas
- **Critical Concerns**: Areas needing immediate attention
- **90-Day Action Plan**: Prioritized recommendations
- **Potential Impact**: Expected score improvement

**Example Output:**
```
Executive Summary:
Your business shows strong fundamentals with excellent customer satisfaction (4.5/5) 
and solid financial health. Primary focus should be on GST compliance regularity.

Key Strengths:
1. Outstanding customer reviews with 87% verified ratings
2. Healthy cash flow with 3.2 months runway
3. Consistent transaction volume growth

Critical Concerns:
1. GST filing overdue by 1 month - affects compliance score
2. Receivables at 1.8x monthly income - needs attention

90-Day Action Plan:
Week 1-2: File pending GST returns immediately
Week 3-4: Implement automated reminder system for receivables
Month 2: Negotiate payment terms with slow-paying clients
Month 3: Set up automated GST filing reminders
```

### 3. **Review Themes Extraction** 🎯
AI identifies common themes across all customer feedback:
- **Top 5 Positive Themes**: Most appreciated aspects
- **Top 3 Negative Themes**: Most common complaints
- **Emerging Trends**: New patterns in recent feedback
- **Priority Actions**: Most urgent issues to address

**Example Output:**
```
Top 5 Positive Themes:
• Quality & Precision (mentioned in 12 reviews)
• Timely Delivery (mentioned in 10 reviews)
• Professional Communication (mentioned in 8 reviews)
• Competitive Pricing (mentioned in 7 reviews)
• After-sales Support (mentioned in 5 reviews)

Top 3 Negative Themes:
• Occasional delays during peak season (3 mentions)
• Limited payment options (2 mentions)
• Response time for quotes (2 mentions)

Emerging Trends:
• Growing appreciation for custom orders
• Increasing demand for faster turnaround

Priority Actions:
1. Address peak season capacity planning
2. Add more payment options (UPI, digital wallets)
3. Implement quote automation system
```

### 4. **Improvement Suggestions** 💡
Personalized recommendations for weak metrics:
- **Quick Wins**: Actions implementable this week
- **Medium-term Strategies**: 30-day improvement plans
- **Long-term Goals**: 90-day transformation targets
- **Expected Impact**: Projected score improvements

**Example Output:**
```
Compliance Score (2.8/5 - 20% weight)

Quick Wins (This Week):
• File pending GST return immediately (+0.8 score)
• Set up calendar reminders for monthly filing
• Organize last 6 months of invoices

Medium-term Strategies (30 days):
• Implement accounting software with GST integration
• Schedule monthly review meetings with accountant
• Create checklist for monthly compliance tasks

Long-term Goals (90 days):
• Achieve 100% on-time filing for 3 consecutive months (+1.5 score)
• Automate GST calculations and filing
• Build buffer period before deadlines

Expected Impact: 2.8 → 4.3 (20% weight = +0.3 overall score)
```

## API Endpoints

### Get AI Insights
```typescript
GET /getAIInsightsApi
Response: AIInsights | null
```

### Regenerate AI Insights
```typescript
POST /regenerateAIInsightsApi
Response: AIInsights
```

### Calculate Rating with AI (Automatic)
```typescript
POST /calculateBusinessRatingApi
Response: BusinessRating (includes aiInsights)
```

## Usage in Frontend

### Display AI Insights in Component
```tsx
import BusinessRatingGraph from '../components/BusinessRatingGraph';

<BusinessRatingGraph />
// AI insights are automatically shown in collapsible section
```

### Programmatic Access
```typescript
import { getAIInsights, regenerateAIInsights } from '../lib/api';

// Get existing insights
const insights = await getAIInsights();
console.log(insights.healthReport);
console.log(insights.reviewAnalysis);

// Regenerate with latest data
const newInsights = await regenerateAIInsights();
```

## AI Insight Types

```typescript
interface AIInsights {
  reviewAnalysis?: string;        // Customer review sentiment analysis
  healthReport?: string;           // Comprehensive business health report
  improvementSuggestions?: string; // Personalized improvement roadmap
  reviewThemes?: string;           // Common feedback themes
  generatedAt: Timestamp;          // When insights were generated
}
```

## When Are AI Insights Generated?

1. **Automatically**: When you calculate/recalculate your business rating
2. **On-demand**: Click "Regenerate AI Insights" button in the UI
3. **After new reviews**: Automatically triggered when new reviews are added

## Performance Optimization

- **Parallel Processing**: All AI insights are generated in parallel for speed
- **Caching**: Insights are stored in Firestore (no need to regenerate frequently)
- **Smart Triggers**: Only regenerate when significant changes occur
- **Error Handling**: Graceful fallbacks if Gemini API is unavailable

## Configuration

### Backend (Required)
Set your Gemini API key as an environment variable:

```bash
# For local development
export GEMINI_API_KEY="your_api_key_here"

# For Firebase Functions
firebase functions:config:set gemini.api_key="your_api_key_here"

# Or use .env file in backend folder
echo "GEMINI_API_KEY=your_api_key_here" > backend/.env
```

### Get a Gemini API Key
1. Visit https://aistudio.google.com/app/apikey
2. Create a new API key
3. Copy and set it in your environment

## Privacy & Security

✅ **Backend-Only Processing**: Gemini API calls happen only on the server
✅ **No Data Exposure**: API key never exposed to client
✅ **Secure Storage**: Insights stored in Firestore with proper access controls
✅ **User Privacy**: Only analyzes data belonging to authenticated user

## Cost Considerations

**Gemini API Pricing** (as of 2024):
- Free tier: 15 requests per minute
- Each rating calculation = 4 API calls (parallel)
- Estimated cost: ~$0.01 per rating calculation (paid tier)

**Optimization Tips**:
1. Cache insights and regenerate only when needed
2. Use the free tier for development/testing
3. Set rate limits on regeneration (e.g., once per day)
4. Batch process for multiple users

## Error Handling

The system gracefully handles Gemini API failures:

```typescript
// If Gemini API fails, fallback messages are shown:
{
  reviewAnalysis: 'Unable to generate review analysis at this time.',
  healthReport: 'Unable to generate health report at this time.',
  improvementSuggestions: 'Unable to generate suggestions at this time.',
  reviewThemes: 'Unable to extract review themes at this time.',
}
```

## Best Practices

1. **Regular Updates**: Regenerate insights monthly or after major changes
2. **Act on Insights**: Use the 90-day action plans to systematically improve
3. **Track Progress**: Monitor score changes after implementing suggestions
4. **Share with Team**: Use insights for team meetings and goal setting
5. **Customer Feedback**: Address review themes to improve satisfaction

## Example Workflow

```
1. New customer leaves a review
   ↓
2. System recalculates business rating
   ↓
3. AI analyzes all reviews + metrics
   ↓
4. Generates 4 types of insights:
   - Review analysis
   - Health report
   - Improvement suggestions
   - Review themes
   ↓
5. Business owner reviews insights
   ↓
6. Implements recommended actions
   ↓
7. Score improves over time
   ↓
8. Repeat cycle
```

## Future Enhancements

- [ ] Predictive analytics: Forecast future scores
- [ ] Competitor benchmarking: Compare with industry standards
- [ ] Automated action items: Create tasks from suggestions
- [ ] Email digests: Weekly AI insights via email
- [ ] Voice summaries: Audio reports of business health
- [ ] Multi-language support: Insights in regional languages

## Troubleshooting

### No insights showing?
- Ensure Gemini API key is configured
- Check if rating exists (calculate rating first)
- Verify backend logs for API errors

### Insights taking too long?
- Insights are generated in parallel (30-60 seconds)
- Check your Gemini API rate limits
- Consider caching and infrequent regeneration

### Generic/unhelpful insights?
- Ensure you have sufficient data:
  - At least 5 customer reviews
  - 3 months of transaction history
  - Updated financial summary
- More data = better AI insights

## Support

For issues with AI insights:
1. Check backend logs: `npm run backend:logs`
2. Verify Gemini API key is valid
3. Test API key directly: https://aistudio.google.com
4. Review firestore.rules for proper permissions
