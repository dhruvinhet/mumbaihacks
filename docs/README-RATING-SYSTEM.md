# Business Rating System

## Overview

The FinWeave Business Rating System evaluates businesses on a scale of **1-5** (1 being the lowest, 5 being the highest) based on multiple performance metrics. This provides business owners with actionable insights into their overall business health.

## Rating Metrics

The system evaluates businesses across **5 key metrics**:

### 1. Customer Reviews (30% weight) ⭐
- **What it measures**: Customer satisfaction through reviews and ratings
- **Components**:
  - Overall rating (1-5 stars)
  - Service quality
  - Delivery timeliness
  - Communication
  - Value for money
- **Bonuses**:
  - Verified reviews: +0.2 per review
  - Review volume: Up to +0.3 for 50+ reviews
- **How to improve**:
  - Request reviews from satisfied customers
  - Maintain high service quality
  - Respond to customer feedback promptly

### 2. Financial Health (25% weight) 💰
- **What it measures**: Cash flow and financial stability
- **Components**:
  - Positive/negative cash flow
  - Current balance vs monthly expenses ratio
  - Profit margin
  - Receivables management
- **Scoring**:
  - 3+ months of runway: +1.0
  - Profit margin > 30%: +0.5
  - Receivables < 1 month income: +0.3
- **How to improve**:
  - Maintain healthy cash reserves
  - Reduce outstanding receivables
  - Increase profit margins
  - Control expenses

### 3. Compliance Score (20% weight) 📋
- **What it measures**: GST filing and tax compliance
- **Components**:
  - Filing status (filed/pending/overdue)
  - Time since last filing
  - Filing consistency (6+ months of returns)
- **Scoring**:
  - Filed on time: 5.0
  - Pending: -0.5
  - Overdue: -2.0
  - Regular filing history: +0.5
- **How to improve**:
  - File GST returns on time
  - Maintain consistent filing schedule
  - Keep accurate financial records

### 4. Transaction Consistency (15% weight) 📊
- **What it measures**: Business activity and payment reliability
- **Components**:
  - Transaction volume (last 3 months)
  - Payment completion rate
  - Overdue transaction rate
- **Scoring**:
  - 20+ transactions/month: +1.0
  - 90%+ completion rate: +0.7
  - <5% overdue rate: +0.3
- **How to improve**:
  - Maintain regular business activity
  - Complete transactions on time
  - Follow up on pending payments

### 5. Business Stability (10% weight) 🏢
- **What it measures**: Business maturity and growth
- **Components**:
  - Years in business
  - Transaction growth trend
- **Scoring**:
  - 5+ years: +1.5
  - 3+ years: +1.0
  - 1+ years: +0.5
  - Growing transaction volume: +0.5
- **How to improve**:
  - Focus on sustainable growth
  - Build long-term customer relationships
  - Diversify revenue streams

## Rating Scale

| Score | Label | Description |
|-------|-------|-------------|
| 4.5 - 5.0 | Excellent | Outstanding performance across all metrics |
| 3.5 - 4.4 | Good | Strong performance with room for minor improvements |
| 2.5 - 3.4 | Fair | Average performance, needs attention in some areas |
| 1.5 - 2.4 | Needs Improvement | Below average, requires significant improvements |
| 1.0 - 1.4 | Poor | Critical issues that need immediate attention |

## API Endpoints

### Get Business Rating
```typescript
GET /getBusinessRatingApi
Response: BusinessRating | null
```

### Calculate/Recalculate Rating
```typescript
POST /calculateBusinessRatingApi
Response: BusinessRating
```

### Add Customer Review
```typescript
POST /addCustomerReviewApi
Body: {
  customerName: string;
  customerId: string;
  rating: number;
  comment: string;
  serviceQuality: number;
  deliveryTimeliness: number;
  communication: number;
  valueForMoney: number;
  verified: boolean;
}
Response: { id: string }
```

### Get Reviews
```typescript
GET /getReviewsApi?limit=50
Response: CustomerReview[]
```

## Usage

### Frontend Component

```tsx
import BusinessRatingGraph from '../components/BusinessRatingGraph';

function DashboardPage() {
  return (
    <div>
      <BusinessRatingGraph />
    </div>
  );
}
```

### Programmatic Usage

```typescript
import { getBusinessRating, calculateBusinessRating } from '../lib/api';

// Get existing rating
const rating = await getBusinessRating();

// Recalculate rating (updates based on latest data)
const newRating = await calculateBusinessRating();
```

## Database Schema

### Reviews Collection
```typescript
{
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
```

### Ratings Collection
```typescript
{
  id: string;
  userId: string;
  overallScore: number; // 1-5
  metrics: {
    customerReviews: MetricScore;
    financialHealth: MetricScore;
    complianceScore: MetricScore;
    transactionConsistency: MetricScore;
    businessStability: MetricScore;
  };
  history: RatingHistory[];
  lastCalculated: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## Seeding Sample Data

To populate your database with sample reviews and rating-related data:

```bash
npm run seed:ratings
```

This will:
- Add 15 sample customer reviews (mix of verified and unverified)
- Enhance transaction data with more variety
- Update GST filing history (6 months of returns)
- Update financial summary with realistic data

## Automatic Recalculation

The rating is automatically recalculated when:
- A new customer review is added
- You manually trigger recalculation from the UI
- Via the API: `calculateBusinessRating()`

## Rating History

The system maintains a history of rating changes, tracking:
- Date of each calculation
- Score at that time
- Which metrics changed

This allows you to:
- Track improvement over time
- Identify trends
- Visualize progress

## Best Practices

1. **Regular Reviews**: Encourage customers to leave reviews after completing transactions
2. **Financial Health**: Maintain at least 3 months of operational expenses as buffer
3. **Compliance**: File GST returns on time every month
4. **Transaction Management**: Follow up on pending payments within 15 days
5. **Growth Focus**: Work on increasing transaction volume and profit margins

## Troubleshooting

### Rating showing 3.0 (Neutral)?
- Insufficient data in one or more metrics
- Add more transactions, reviews, or update financial data

### Low compliance score?
- Check GST filing status
- Update last filing date
- Ensure regular monthly returns are recorded

### Low financial health score?
- Increase cash reserves
- Reduce receivables aging
- Improve profit margins
- Control expenses

## Future Enhancements

- **Industry Benchmarking**: Compare your rating against industry averages
- **AI Recommendations**: Get personalized suggestions to improve each metric
- **Alerts**: Automated notifications when rating drops below threshold
- **Public Profile**: Share your rating with potential customers
- **Certification**: Earn badges for sustained high ratings
