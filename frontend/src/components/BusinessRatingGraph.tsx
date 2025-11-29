import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Star, Users, DollarSign, FileCheck, BarChart3, Building2, Sparkles, MessageSquare, TrendingUpIcon, Lightbulb } from 'lucide-react';
import type { BusinessRating } from '../lib/api';
import { getBusinessRating, calculateBusinessRating, regenerateAIInsights } from '../lib/api';
import LoadingSpinner from './LoadingSpinner';

// Helper function to render markdown-style text with expandable content
function MarkdownText({ text, maxLength = 2000 }: { text: string; maxLength?: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const needsTruncation = text.length > maxLength;
  const displayText = needsTruncation && !isExpanded ? text.substring(0, maxLength) + '...' : text;
  
  const renderFormattedLine = (content: string, index: number, isBullet: boolean) => {
    const parts: (string | JSX.Element)[] = [];
    let lastIndex = 0;
    
    // Handle bold text **text**
    const boldRegex = /\*\*([^*]+)\*\*/g;
    let match;
    
    while ((match = boldRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      parts.push(<strong key={`bold-${match.index}`} className="font-semibold text-gray-900">{match[1]}</strong>);
      lastIndex = match.index + match[0].length;
    }
    
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    
    if (isBullet) {
      return (
        <div key={index} className="flex gap-3 ml-2">
          <span className="text-current mt-0.5 flex-shrink-0 font-bold">•</span>
          <span className="flex-1 leading-relaxed">{parts.length > 0 ? parts : content}</span>
        </div>
      );
    }
    
    return (
      <p key={index} className="leading-relaxed ml-2">
        {parts.length > 0 ? parts : content}
      </p>
    );
  };
  
  const lines = displayText.split('\n');
  
  return (
    <div className="relative">
      <div className="space-y-3">
        {lines.map((line, index) => {
          // Skip empty lines but add spacing
          if (!line.trim()) return <div key={index} className="h-2" />;
          
          // Handle section headers (lines ending with :)
          if (line.trim().match(/^[\d.]*\s*[A-Z][^:]*:$/)) {
            return (
              <div key={index} className="font-bold text-base mt-5 first:mt-0 text-gray-900">
                {line.trim()}
              </div>
            );
          }
          
          // Handle bold headers with **text:**
          if (line.includes('**') && line.includes(':')) {
            const parts = line.split('**');
            return (
              <div key={index} className="font-semibold text-base mt-4 first:mt-0">
                {parts.map((part, i) => 
                  i % 2 === 1 ? <strong key={i} className="font-bold">{part}</strong> : part
                )}
              </div>
            );
          }
          
          // Handle bullet points with * or •
          if (line.trim().startsWith('* ') || line.trim().startsWith('• ')) {
            const content = line.trim().substring(2);
            return renderFormattedLine(content, index, true);
          }
          
          // Handle numbered lists
          if (/^\d+\./.test(line.trim())) {
            return renderFormattedLine(line.trim(), index, false);
          }
          
          // Regular paragraph with potential formatting
          return renderFormattedLine(line, index, false);
        })}
      </div>
      {needsTruncation && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-4 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
        >
          {isExpanded ? '▲ Show Less' : '▼ Show More'}
        </button>
      )}
    </div>
  );
}

export default function BusinessRatingGraph() {
  const [rating, setRating] = useState<BusinessRating | null>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [regeneratingInsights, setRegeneratingInsights] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInsights, setShowInsights] = useState(false);

  useEffect(() => {
    fetchRating();
  }, []);

  const fetchRating = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBusinessRating();
      setRating(data);
    } catch (err) {
      setError('Failed to load rating');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    try {
      setCalculating(true);
      setError(null);
      const data = await calculateBusinessRating();
      setRating(data);
    } catch (err) {
      setError('Failed to calculate rating');
      console.error(err);
    } finally {
      setCalculating(false);
    }
  };

  const handleRegenerateInsights = async () => {
    try {
      setRegeneratingInsights(true);
      setError(null);
      const insights = await regenerateAIInsights();
      if (rating) {
        setRating({ ...rating, aiInsights: insights });
      }
    } catch (err) {
      setError('Failed to regenerate insights');
      console.error(err);
    } finally {
      setRegeneratingInsights(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!rating) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-4">Business Health Rating</h3>
          <p className="text-gray-600 mb-4">
            Get insights into your business performance across multiple metrics
          </p>
          <button
            onClick={handleRecalculate}
            disabled={calculating}
            className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50"
          >
            {calculating ? 'Calculating...' : 'Calculate Rating'}
          </button>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return 'text-green-600';
    if (score >= 3.5) return 'text-blue-600';
    if (score >= 2.5) return 'text-yellow-600';
    if (score >= 1.5) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 4.5) return 'bg-green-100';
    if (score >= 3.5) return 'bg-blue-100';
    if (score >= 2.5) return 'bg-yellow-100';
    if (score >= 1.5) return 'bg-orange-100';
    return 'bg-red-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 4.5) return 'Excellent';
    if (score >= 3.5) return 'Good';
    if (score >= 2.5) return 'Fair';
    if (score >= 1.5) return 'Needs Improvement';
    return 'Poor';
  };

  const metricIcons: Record<string, any> = {
    customerReviews: Users,
    financialHealth: DollarSign,
    complianceScore: FileCheck,
    transactionConsistency: BarChart3,
    businessStability: Building2,
  };

  const metricLabels: Record<string, string> = {
    customerReviews: 'Customer Reviews',
    financialHealth: 'Financial Health',
    complianceScore: 'Compliance',
    transactionConsistency: 'Transaction Consistency',
    businessStability: 'Business Stability',
  };

  const recentChange = rating.history.length > 1 
    ? rating.overallScore - rating.history[rating.history.length - 2].score
    : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-semibold mb-1">Business Health Rating</h3>
          <p className="text-sm text-gray-600">
            Last updated: {new Date(rating.lastCalculated as any).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={calculating}
          className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50"
        >
          {calculating ? 'Calculating...' : 'Recalculate'}
        </button>
      </div>

      {/* Overall Score */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className={`w-32 h-32 rounded-full ${getScoreBgColor(rating.overallScore)} flex flex-col items-center justify-center`}>
            <div className={`text-4xl font-bold ${getScoreColor(rating.overallScore)}`}>
              {rating.overallScore.toFixed(1)}
            </div>
            <div className="flex gap-0.5 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(rating.overallScore)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-2xl font-semibold ${getScoreColor(rating.overallScore)}`}>
                {getScoreLabel(rating.overallScore)}
              </span>
              {recentChange !== 0 && (
                <span className={`flex items-center gap-1 text-sm ${recentChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {recentChange > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {Math.abs(recentChange).toFixed(1)} from last time
                </span>
              )}
            </div>
            <p className="text-gray-600">
              Your business is performing {getScoreLabel(rating.overallScore).toLowerCase()} across all metrics.
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Breakdown */}
      <div className="space-y-4">
        <h4 className="font-semibold text-gray-900 mb-3">Rating Breakdown</h4>
        {Object.entries(rating.metrics).map(([key, metric]) => {
          const Icon = metricIcons[key];
          const percentage = (metric.score / 5) * 100;
          
          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-900">{metricLabels[key]}</span>
                  <span className="text-sm text-gray-500">({metric.weight}% weight)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`font-semibold ${getScoreColor(metric.score)}`}>
                    {metric.score.toFixed(1)}
                  </span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${
                          star <= Math.round(metric.score)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`absolute top-0 left-0 h-full transition-all duration-500 ${
                    metric.score >= 4.5 ? 'bg-green-500' :
                    metric.score >= 3.5 ? 'bg-blue-500' :
                    metric.score >= 2.5 ? 'bg-yellow-500' :
                    metric.score >= 1.5 ? 'bg-orange-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <p className="text-sm text-gray-600">{metric.details}</p>
            </div>
          );
        })}
      </div>

      {/* Rating History Chart */}
      {rating.history.length > 1 && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4">Rating History</h4>
          <div className="flex items-end gap-2 h-32">
            {rating.history.slice(-10).map((item, index) => {
              const height = (item.score / 5) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-1">
                  <div className="relative w-full bg-gray-200 rounded-t" style={{ height: '100%' }}>
                    <div
                      className={`absolute bottom-0 w-full rounded-t transition-all ${
                        item.score >= 4 ? 'bg-green-500' :
                        item.score >= 3 ? 'bg-blue-500' :
                        item.score >= 2 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-600">{item.score.toFixed(1)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI-Powered Insights Section */}
      {rating.aiInsights && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-lg">AI-Powered Business Insights</h4>
                <p className="text-xs text-gray-500">Generated by advanced AI analysis</p>
              </div>
            </div>
            <button
              onClick={() => setShowInsights(!showInsights)}
              className="px-4 py-2 text-sm bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-sm font-medium"
            >
              {showInsights ? 'Hide' : 'Show'} Insights
            </button>
          </div>

          {showInsights && (
            <div className="space-y-5">
              {/* Health Report */}
              {rating.aiInsights.healthReport && (
                <div className="bg-blue-50 rounded-lg p-5 border border-blue-100 overflow-hidden">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-semibold text-blue-900 mb-3 text-lg">Business Health Report</h5>
                      <div className="text-sm text-blue-900 overflow-x-auto">
                        <MarkdownText text={rating.aiInsights.healthReport} maxLength={3000} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Review Analysis */}
              {rating.aiInsights.reviewAnalysis && rating.aiInsights.reviewAnalysis !== 'No customer reviews available yet.' && (
                <div className="bg-purple-50 rounded-lg p-5 border border-purple-100 overflow-hidden">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-purple-100 rounded-lg flex-shrink-0">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-semibold text-purple-900 mb-3 text-lg">Customer Review Analysis</h5>
                      <div className="text-sm text-purple-900 overflow-x-auto">
                        <MarkdownText text={rating.aiInsights.reviewAnalysis} maxLength={2000} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Review Themes */}
              {rating.aiInsights.reviewThemes && rating.aiInsights.reviewThemes !== 'No review themes available yet.' && (
                <div className="bg-green-50 rounded-lg p-5 border border-green-100 overflow-hidden">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-green-100 rounded-lg flex-shrink-0">
                      <MessageSquare className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-semibold text-green-900 mb-3 text-lg">Customer Feedback Themes</h5>
                      <div className="text-sm text-green-900 overflow-x-auto">
                        <MarkdownText text={rating.aiInsights.reviewThemes} maxLength={2000} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Improvement Suggestions */}
              {rating.aiInsights.improvementSuggestions && rating.aiInsights.improvementSuggestions !== 'All metrics are performing well! Keep up the great work.' && (
                <div className="bg-amber-50 rounded-lg p-5 border border-amber-100 overflow-hidden">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-amber-100 rounded-lg flex-shrink-0">
                      <Lightbulb className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-semibold text-amber-900 mb-3 text-lg">Improvement Suggestions</h5>
                      <div className="text-sm text-amber-900 overflow-x-auto">
                        <MarkdownText text={rating.aiInsights.improvementSuggestions} maxLength={3000} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Regenerate Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={handleRegenerateInsights}
                  disabled={regeneratingInsights}
                  className="px-6 py-3 text-sm bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg transition-all font-medium"
                >
                  <Sparkles className="w-4 h-4" />
                  {regeneratingInsights ? 'Regenerating Insights...' : 'Regenerate AI Insights'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
