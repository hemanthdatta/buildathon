import { Request, Response } from 'express';
import { FileDB } from '../lib/fileDB.js';

const fileDB = new FileDB();

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const { timeRange = '30d' } = req.query;
    
    // Get all customers and conversations
    const customers = fileDB.getAllCustomers();
    const conversations = fileDB.getAllConversations();
    
    // Process analytics data
    const analytics = processAnalyticsData(customers, conversations, timeRange as string);
    
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get analytics data'
    });
  }
};

function processAnalyticsData(customers: any[], conversations: any[], timeRange: string) {
  const now = new Date();
  const timeRangeMs = getTimeRangeMs(timeRange);
  const cutoffDate = new Date(now.getTime() - timeRangeMs);
  
  // Filter conversations by time range
  const filteredConversations = conversations.filter(conv => {
    const convDate = new Date(conv.timestamp || conv.created_at || now);
    return convDate >= cutoffDate;
  });
  
  // Sentiment analysis (basic keyword-based for demo)
  const sentimentData = {
    positive: 0,
    negative: 0,
    neutral: 0
  };
  
  const customerEngagement: { [key: string]: number } = {};
  const policyAnalytics: { [key: string]: number } = {};
  const dailyInteractions: { [key: string]: number } = {};
  
  // Process conversations for sentiment
  filteredConversations.forEach(conv => {
    const note = (conv.note || '').toLowerCase();
    
    // Basic sentiment analysis
    const positiveWords = ['good', 'great', 'excellent', 'satisfied', 'happy', 'pleased', 'thank', 'helpful', 'amazing', 'perfect'];
    const negativeWords = ['bad', 'terrible', 'awful', 'unsatisfied', 'angry', 'frustrated', 'complaint', 'problem', 'issue', 'disappointed'];
    
    const hasPositive = positiveWords.some(word => note.includes(word));
    const hasNegative = negativeWords.some(word => note.includes(word));
    
    if (hasPositive && !hasNegative) {
      sentimentData.positive++;
    } else if (hasNegative && !hasPositive) {
      sentimentData.negative++;
    } else {
      sentimentData.neutral++;
    }
    
    // Track customer engagement
    const customerId = conv.customer_id;
    customerEngagement[customerId] = (customerEngagement[customerId] || 0) + 1;
    
    // Track daily interactions
    const date = new Date(conv.timestamp || conv.created_at || now).toISOString().split('T')[0];
    dailyInteractions[date] = (dailyInteractions[date] || 0) + 1;
  });
  
  // Process customer policies
  customers.forEach(customer => {
    if (customer.enrolled_policies) {
      customer.enrolled_policies.forEach((policy: any) => {
        const policyName = policy.policy_name || policy.name;
        if (policyName) {
          policyAnalytics[policyName] = (policyAnalytics[policyName] || 0) + 1;
        }
      });
    }
  });
  
  // Get customer names for engagement data
  const customerNames: { [key: string]: string } = {};
  customers.forEach(customer => {
    customerNames[customer.customer_id] = customer.name;
  });
  
  const customerEngagementWithNames: { [key: string]: number } = {};
  Object.entries(customerEngagement).forEach(([customerId, count]) => {
    const customerName = customerNames[customerId] || `Customer ${customerId}`;
    customerEngagementWithNames[customerName] = count;
  });
  
  // Calculate engagement metrics
  const totalInteractions = filteredConversations.length;
  const avgInteractionsPerCustomer = totalInteractions / Math.max(customers.length, 1);
  const engagementRate = (Object.keys(customerEngagement).length / Math.max(customers.length, 1)) * 100;
  
  // Calculate sentiment percentages
  const totalSentiments = sentimentData.positive + sentimentData.negative + sentimentData.neutral;
  const sentimentPercentages = {
    positive: totalSentiments > 0 ? Math.round((sentimentData.positive / totalSentiments) * 100) : 0,
    negative: totalSentiments > 0 ? Math.round((sentimentData.negative / totalSentiments) * 100) : 0,
    neutral: totalSentiments > 0 ? Math.round((sentimentData.neutral / totalSentiments) * 100) : 0
  };
  
  return {
    sentimentData,
    sentimentPercentages,
    customerEngagement: customerEngagementWithNames,
    policyAnalytics,
    dailyInteractions,
    metrics: {
      totalCustomers: customers.length,
      totalInteractions,
      avgInteractionsPerCustomer: Math.round(avgInteractionsPerCustomer * 100) / 100,
      engagementRate: Math.round(engagementRate * 100) / 100,
      activeCustomers: Object.keys(customerEngagement).length
    },
    timeRange,
    generatedAt: new Date().toISOString()
  };
}

function getTimeRangeMs(timeRange: string): number {
  switch (timeRange) {
    case '7d':
      return 7 * 24 * 60 * 60 * 1000;
    case '30d':
      return 30 * 24 * 60 * 60 * 1000;
    case '90d':
      return 90 * 24 * 60 * 60 * 1000;
    case '1y':
      return 365 * 24 * 60 * 60 * 1000;
    default:
      return 30 * 24 * 60 * 60 * 1000;
  }
}
