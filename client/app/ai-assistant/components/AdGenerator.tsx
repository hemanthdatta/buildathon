"use client";

import { useState } from 'react';

export default function AdGenerator() {
  const [formData, setFormData] = useState({
    platform: 'Facebook',
    ad_length: 'medium',
    target_demographic: 'Young Families',
    latest_news: 'New network of 50+ hospitals added.',
    current_offers: '15% discount on Family Health Guard'
  });

  const [generatedAd, setGeneratedAd] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateAd = async () => {
    try {
      setLoading(true);
      setError('');

      const requestData = {
        policies_data: {
          top_sellers: [
            { policy_name: 'Family Health Guard', sold_last_month: 78 }
          ]
        },
        dashboard_data: {
          most_viewed_page: 'Family Health Guard'
        },
        leads_and_news: {
          target_leads: [{ demographic: formData.target_demographic }],
          latest_news: formData.latest_news,
          current_offers: formData.current_offers.split(',').map(offer => offer.trim())
        },
        ad_length: formData.ad_length,
        platform: formData.platform
      };

      const response = await fetch('/api/v1/ai/generate-ad', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      const result = await response.json();

      if (result.success) {
        setGeneratedAd(result.data);
      } else {
        setError(result.error || 'Failed to generate advertisement');
      }
    } catch (error) {
      console.error('Error generating ad:', error);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">AI Marketing Assistant</h2>
        <p className="text-gray-600 mt-2">
          Generate targeted advertisements using AI analysis of your business data
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Settings</h3>
            
            {/* Platform Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Platform
              </label>
              <select
                value={formData.platform}
                onChange={(e) => handleInputChange('platform', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Facebook">Facebook</option>
                <option value="Instagram">Instagram</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="X">X (Twitter)</option>
                <option value="General">General</option>
              </select>
            </div>

            {/* Ad Length */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ad Length
              </label>
              <select
                value={formData.ad_length}
                onChange={(e) => handleInputChange('ad_length', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="long">Long</option>
              </select>
            </div>

            {/* Target Demographics */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Demographic
              </label>
              <input
                type="text"
                value={formData.target_demographic}
                onChange={(e) => handleInputChange('target_demographic', e.target.value)}
                placeholder="e.g., Young Families in Chennai"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Latest News/Updates */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Latest News/Updates
              </label>
              <textarea
                value={formData.latest_news}
                onChange={(e) => handleInputChange('latest_news', e.target.value)}
                placeholder="e.g., New network of 50+ hospitals added in Chennai"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Current Offers */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Offers
              </label>
              <input
                type="text"
                value={formData.current_offers}
                onChange={(e) => handleInputChange('current_offers', e.target.value)}
                placeholder="e.g., 15% discount on Family Health Guard, Free health checkup"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={generateAd}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Generating...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  Generate Advertisement
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="text-red-800 font-medium">Error</h3>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          )}

          {generatedAd && (
            <div className="space-y-4">
              {/* Ad Caption */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Generated Ad Caption</h3>
                  <button
                    onClick={() => copyToClipboard(generatedAd.ad_caption)}
                    className="text-blue-600 hover:text-blue-700 flex items-center text-sm"
                  >
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                  </button>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 font-medium">
                    {generatedAd.ad_caption}
                  </pre>
                </div>
              </div>

              {/* Image Prompt */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Image Generation Prompt</h3>
                  <button
                    onClick={() => copyToClipboard(generatedAd.image_prompt)}
                    className="text-blue-600 hover:text-blue-700 flex items-center text-sm"
                  >
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                  </button>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-800">{generatedAd.image_prompt}</p>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Use this prompt with any AI image generator like DALL-E, Midjourney, or Stable Diffusion
                  </p>
                </div>
              </div>
            </div>
          )}

          {!generatedAd && !error && !loading && (
            <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
              <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Generate</h3>
              <p className="text-gray-600">
                Fill out the form and click "Generate Advertisement" to create your AI-powered marketing content
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
