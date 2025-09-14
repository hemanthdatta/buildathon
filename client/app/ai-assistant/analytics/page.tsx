"use client";

import { useState, useEffect } from 'react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d'); // 7d, 30d, 90d, 1y

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      // Fetch analytics data from the backend
      const response = await fetch(`/api/v1/analytics?timeRange=${timeRange}`);
      const result = await response.json();
      
      if (result.success) {
        setAnalyticsData(result.data);
      } else {
        // Fallback to processing customer data if analytics endpoint fails
        const customerResponse = await fetch('/api/v1/data/customers');
        const customerResult = await customerResponse.json();
        
        if (customerResult.success) {
          const customers = customerResult.data;
          const analytics = processAnalyticsData(customers);
          setAnalyticsData(analytics);
        }
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processAnalyticsData = (customers) => {
    const sentimentData = {
      positive: 0,
      negative: 0,
      neutral: 0
    };

    const customerEngagement = {};
    const timeSeriesData = {};
    const policyAnalytics = {};

    customers.forEach(customer => {
      // Count policies
      if (customer.enrolled_policies) {
        customer.enrolled_policies.forEach(policy => {
          policyAnalytics[policy.policy_name] = (policyAnalytics[policy.policy_name] || 0) + 1;
        });
      }

      // For demo purposes, we'll generate some sample sentiment data
      // In a real app, this would come from stored analysis results
      const randomSentiment = Math.random();
      if (randomSentiment > 0.6) {
        sentimentData.positive++;
      } else if (randomSentiment < 0.3) {
        sentimentData.negative++;
      } else {
        sentimentData.neutral++;
      }

      // Customer engagement (number of interactions)
      customerEngagement[customer.name] = Math.floor(Math.random() * 20) + 1;
    });

    return {
      sentimentData,
      customerEngagement,
      policyAnalytics,
      metrics: {
        totalCustomers: customers.length,
        totalInteractions: Object.values(customerEngagement).reduce((a: number, b: number) => a + b, 0),
        avgInteractionsPerCustomer: 0,
        engagementRate: 0,
        activeCustomers: Object.keys(customerEngagement).length
      }
    };
  };

  const sentimentChartData = {
    labels: ['Positive', 'Negative', 'Neutral'],
    datasets: [
      {
        label: 'Sentiment Distribution',
        data: analyticsData ? [
          analyticsData.sentimentData.positive,
          analyticsData.sentimentData.negative,
          analyticsData.sentimentData.neutral
        ] : [0, 0, 0],
        backgroundColor: [
          '#10B981', // Green for positive
          '#EF4444', // Red for negative
          '#6B7280'  // Gray for neutral
        ],
        borderColor: [
          '#059669',
          '#DC2626',
          '#4B5563'
        ],
        borderWidth: 1
      }
    ]
  };

  const engagementChartData = {
    labels: analyticsData ? Object.keys(analyticsData.customerEngagement) : [],
    datasets: [
      {
        label: 'Customer Interactions',
        data: analyticsData ? Object.values(analyticsData.customerEngagement) : [],
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      }
    ]
  };

  const policyChartData = {
    labels: analyticsData ? Object.keys(analyticsData.policyAnalytics) : [],
    datasets: [
      {
        data: analyticsData ? Object.values(analyticsData.policyAnalytics) : [],
        backgroundColor: [
          '#8B5CF6',
          '#06B6D4',
          '#F59E0B',
          '#EF4444',
          '#10B981'
        ]
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Customer sentiment analysis and engagement insights
          </p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Customers</p>
              <p className="text-2xl font-semibold text-gray-900">
                {analyticsData?.metrics?.totalCustomers || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8M5 15l7-7 7 7M5 15v2a2 2 0 002 2h10a2 2 0 002-2v-2" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Positive Interactions</p>
              <p className="text-2xl font-semibold text-green-600">
                {analyticsData?.sentimentData.positive || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Negative Interactions</p>
              <p className="text-2xl font-semibold text-red-600">
                {analyticsData?.sentimentData.negative || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Interactions</p>
              <p className="text-2xl font-semibold text-gray-900">
                {analyticsData?.metrics?.totalInteractions || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sentiment Analysis Chart */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sentiment Distribution</h3>
          <div className="h-64">
            <Pie data={sentimentChartData} options={chartOptions} />
          </div>
        </div>

        {/* Customer Engagement Chart */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Engagement</h3>
          <div className="h-64">
            <Bar data={engagementChartData} options={chartOptions} />
          </div>
        </div>

        {/* Policy Distribution Chart */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Policy Distribution</h3>
          <div className="h-64">
            <Pie data={policyChartData} options={chartOptions} />
          </div>
        </div>

        {/* Sentiment Trends */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sentiment Trends</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {analyticsData ? Math.round((analyticsData.sentimentData.positive / (analyticsData.sentimentData.positive + analyticsData.sentimentData.negative + analyticsData.sentimentData.neutral)) * 100) : 0}%
              </div>
              <div className="text-sm text-gray-600">Positive</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {analyticsData ? Math.round((analyticsData.sentimentData.negative / (analyticsData.sentimentData.positive + analyticsData.sentimentData.negative + analyticsData.sentimentData.neutral)) * 100) : 0}%
              </div>
              <div className="text-sm text-gray-600">Negative</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {analyticsData ? Math.round((analyticsData.sentimentData.neutral / (analyticsData.sentimentData.positive + analyticsData.sentimentData.negative + analyticsData.sentimentData.neutral)) * 100) : 0}%
              </div>
              <div className="text-sm text-gray-600">Neutral</div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Analytics Table */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Customer Analytics</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Interactions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sentiment Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Activity
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analyticsData && Object.entries(analyticsData.customerEngagement).map(([customer, interactions]) => (
                <tr key={customer}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {customer}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {interactions as number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      Math.random() > 0.5 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {Math.random() > 0.5 ? 'Positive' : 'Negative'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date().toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
