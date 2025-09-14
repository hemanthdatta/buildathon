"use client";

import { useState, useEffect } from 'react';

export default function CustomerManager() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [followupMessage, setFollowupMessage] = useState('');
  const [defaultFollowupFocus, setDefaultFollowupFocus] = useState('');
  const [loading, setLoading] = useState({
    customers: false,
    analysis: false,
    followup: false
  });
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    contact: '',
    language: 'English',
    enrolled_policies: [],
    other_available_policies: []
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async (retries = 3) => {
    try {
      setLoading(prev => ({ ...prev, customers: true }));
      const response = await fetch('/api/v1/data/customers');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setCustomers(result.data);
      } else {
        throw new Error('Failed to fetch customers: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      
      if (retries > 0 && (error.message.includes('fetch') || error.message.includes('network'))) {
        console.log(`Retrying fetch customers (${retries} attempts left)...`);
        setTimeout(() => fetchCustomers(retries - 1), 1000);
        return;
      }
      
      alert('Failed to load customers. Please ensure both servers are running.');
    } finally {
      setLoading(prev => ({ ...prev, customers: false }));
    }
  };

  const fetchCustomerDetails = async (customerId, retries = 3) => {
    try {
      const response = await fetch(`/api/v1/data/customers/${customerId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setSelectedCustomer(result.data.customer);
        setConversations(result.data.conversations || []);
        // Reset analysis and followup data for new customer
        setAnalysisResult(null);
        setFollowupMessage('');
        // Keep the default followup focus unless it was set from analysis
        if (!defaultFollowupFocus) {
          setDefaultFollowupFocus('');
        }
      } else {
        throw new Error('Failed to fetch customer details: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error fetching customer details:', error);
      
      if (retries > 0 && (error.message.includes('fetch') || error.message.includes('network'))) {
        console.log(`Retrying fetch customer details (${retries} attempts left)...`);
        setTimeout(() => fetchCustomerDetails(customerId, retries - 1), 1000);
        return;
      }
      
      alert('Failed to load customer details. Please check your connection.');
    }
  };

  const addConversationNote = async () => {
    if (!selectedCustomer || !newNote.trim()) return;

    try {
      // Add note to database
      const response = await fetch(`/api/v1/data/customers/${selectedCustomer.customer_id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ note: newNote })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      if (result.success) {
        // Analyze the note
        await analyzeNote();
        
        // Refresh conversations
        await fetchCustomerDetails(selectedCustomer.customer_id);
        setNewNote('');
      } else {
        throw new Error('Failed to add note: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Failed to add note. Please check your connection and try again.');
    }
  };

  const analyzeNote = async () => {
    if (!selectedCustomer || !newNote.trim()) return;

    try {
      setLoading(prev => ({ ...prev, analysis: true }));
      
      const response = await fetch('/api/v1/ai/analyze-note', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_details: selectedCustomer,
          convo_history: conversations,
          new_note: newNote
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setAnalysisResult(result.data);
        // Set the followup focus as the default for this customer
        if (result.data.followup_focus) {
          setDefaultFollowupFocus(result.data.followup_focus);
        }
      } else {
        throw new Error('Failed to analyze note: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error analyzing note:', error);
      alert('Failed to analyze note. This may take a while due to AI processing. Please try again.');
    } finally {
      setLoading(prev => ({ ...prev, analysis: false }));
    }
  };

  const generateFollowup = async (platform = 'General', customFocus = '') => {
    if (!selectedCustomer) return;

    try {
      setLoading(prev => ({ ...prev, followup: true }));
      
      // Use custom focus, or default focus, or analysis result focus, or generic focus
      const followupFocus = customFocus || defaultFollowupFocus || (analysisResult?.followup_focus) || 'General customer engagement and support';
      
      const response = await fetch('/api/v1/ai/generate-followup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_details: selectedCustomer,
          convo_history: conversations,
          followup_focus: followupFocus,
          contact_platform: platform
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setFollowupMessage(result.data.message);
      } else {
        throw new Error('Failed to generate followup: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error generating followup:', error);
      alert('Failed to generate followup message. Please check your connection and try again.');
    } finally {
      setLoading(prev => ({ ...prev, followup: false }));
    }
  };

  const createCustomer = async () => {
    try {
      const response = await fetch('/api/v1/data/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCustomer)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      if (result.success) {
        await fetchCustomers();
        setShowNewCustomerForm(false);
        setNewCustomer({
          name: '',
          contact: '',
          language: 'English',
          enrolled_policies: [],
          other_available_policies: []
        });
        alert('Customer created successfully!');
      } else {
        throw new Error('Failed to create customer: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      alert('Failed to create customer. Please check your connection and try again.');
    }
  };

  const getStatusColor = (status) => {
    if (status.includes('Positive')) return 'text-green-600 bg-green-100';
    if (status.includes('Negative')) return 'text-red-600 bg-red-100';
    return 'text-gray-600 bg-gray-100';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Customer Manager</h2>
          <p className="text-gray-600 mt-2">
            Manage customer relationships with AI-powered insights
          </p>
        </div>
        <button
          onClick={() => setShowNewCustomerForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Customer
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer List */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Customers</h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {loading.customers ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {customers.map((customer) => (
                  <button
                    key={customer.customer_id}
                    onClick={() => fetchCustomerDetails(customer.customer_id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedCustomer?.customer_id === customer.customer_id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium text-gray-900">{customer.name}</div>
                    <div className="text-sm text-gray-600">{customer.contact}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {customer.enrolled_policies?.length || 0} policies
                    </div>
                  </button>
                ))}
                {customers.length === 0 && (
                  <div className="p-6 text-center text-gray-500">
                    No customers found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Customer Details & Conversation */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCustomer ? (
            <>
              {/* Customer Info */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {selectedCustomer.name}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Contact</p>
                    <p className="font-medium">{selectedCustomer.contact}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Language</p>
                    <p className="font-medium">{selectedCustomer.language || 'English'}</p>
                  </div>
                </div>
                
                {selectedCustomer.enrolled_policies && selectedCustomer.enrolled_policies.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Enrolled Policies</p>
                    <div className="space-y-2">
                      {selectedCustomer.enrolled_policies.map((policy, index) => (
                        <div key={index} className="bg-gray-50 p-3 rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{policy.policy_name}</p>
                              <p className="text-sm text-gray-600">Premium: {policy.premium}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              policy.payment_status === 'On-Time' 
                                ? 'bg-green-100 text-green-800'
                                : policy.payment_status === 'Delayed'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {policy.payment_status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            Expires: {policy.contract_end_date}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Conversation Notes */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversation History</h3>
                
                <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                  {conversations.map((note, index) => {
                    // Handle both string and object formats
                    const noteText = typeof note === 'string' ? note : (note.note || note.message || JSON.stringify(note));
                    const timestamp = typeof note === 'object' ? note.timestamp : null;
                    
                    return (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-800">{noteText}</p>
                        {timestamp && (
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(timestamp).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {conversations.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No conversation history</p>
                  )}
                </div>

                {/* Add New Note */}
                <div className="space-y-3">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a new conversation note..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={addConversationNote}
                    disabled={!newNote.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
                  >
                    Add Note & Analyze
                  </button>
                </div>
              </div>

              {/* AI Analysis Results */}
              {analysisResult && (
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Analysis</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Customer Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(analysisResult.customer_status)}`}>
                        {analysisResult.customer_status}
                      </span>
                    </div>
                    
                    <div>
                      <p className="text-sm text-gray-600">Next Follow-up Date</p>
                      <p className="font-medium">{analysisResult.next_followup_date}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-gray-600">Follow-up Focus</p>
                      <p className="font-medium">{analysisResult.followup_focus}</p>
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <button
                        onClick={() => generateFollowup('Email')}
                        disabled={loading.followup}
                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm"
                      >
                        Generate Email
                      </button>
                      <button
                        onClick={() => generateFollowup('WhatsApp')}
                        disabled={loading.followup}
                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm"
                      >
                        Generate WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Standalone Follow-up Generation */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Follow-up Message</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Follow-up Focus (Optional)
                    </label>
                    <input
                      type="text"
                      value={defaultFollowupFocus}
                      onChange={(e) => setDefaultFollowupFocus(e.target.value)}
                      placeholder="e.g., Policy renewal reminder, claim follow-up, new product introduction..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Leave empty to use default focus based on customer history
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => generateFollowup('Email')}
                      disabled={loading.followup}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm flex items-center"
                    >
                      {loading.followup ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      )}
                      Generate Email
                    </button>
                    <button
                      onClick={() => generateFollowup('WhatsApp')}
                      disabled={loading.followup}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm flex items-center"
                    >
                      {loading.followup ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      )}
                      Generate WhatsApp
                    </button>
                    <button
                      onClick={() => generateFollowup('SMS')}
                      disabled={loading.followup}
                      className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm flex items-center"
                    >
                      {loading.followup ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                        </svg>
                      )}
                      Generate SMS
                    </button>
                    <button
                      onClick={() => generateFollowup('Phone Call')}
                      disabled={loading.followup}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm flex items-center"
                    >
                      {loading.followup ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      )}
                      Generate Call Script
                    </button>
                  </div>
                  
                  {defaultFollowupFocus && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">Current Focus:</span> {defaultFollowupFocus}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Generated Follow-up Message */}
              {followupMessage && (
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Generated Follow-up Message</h3>
                    <button
                      onClick={() => navigator.clipboard.writeText(followupMessage)}
                      className="text-blue-600 hover:text-blue-700 flex items-center text-sm"
                    >
                      <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </button>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="whitespace-pre-wrap text-sm text-gray-800">
                      {followupMessage}
                    </pre>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-8 text-center lg:col-span-2">
              <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Customer</h3>
              <p className="text-gray-600">
                Choose a customer from the list to view their details and manage conversations
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Customer Modal */}
      {showNewCustomerForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Customer</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newCustomer.name || ''}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact</label>
                <input
                  type="text"
                  value={newCustomer.contact || ''}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, contact: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                <select
                  value={newCustomer.language || 'English'}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, language: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Bengali">Bengali</option>
                </select>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={createCustomer}
                disabled={!newCustomer.name || !newCustomer.contact}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg"
              >
                Create Customer
              </button>
              <button
                onClick={() => setShowNewCustomerForm(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
