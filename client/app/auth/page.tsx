"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function Auth() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  /*functions*/
  async function Submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    
    // Dummy authentication - just check if fields are filled
    if (!email || !password) {
      alert("Please fill in all fields");
      setLoading(false);
      return;
    }

    // Simulate loading
    setTimeout(() => {
      // Redirect to AI Assistant (admin only)
      router.push("/ai-assistant");
      setLoading(false);
    }, 1000);
  }

  /* component */
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <img src="/brokerboots.jpg" alt="Logo" className="mx-auto h-16 w-auto rounded-lg" />
          <h2 className="mt-4 text-3xl font-bold text-gray-900">
            AI Insurance Assistant
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Admin Login - Enter any credentials
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={Submit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter any email (demo@example.com)"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter any password"
              />
            </div>
            

          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Logging in...
              </div>
            ) : (
              'Admin Login'
            )}
          </button>
          
          <div className="text-center text-xs text-gray-500 mt-4">
            <p>This is a demo system. Any email/password combination will work.</p>
            <p>Login will redirect you to the AI Assistant dashboard.</p>
          </div>
        </form>
      </div>
    </div>
  )
}

