import { NextRequest, NextResponse } from 'next/server';

// Mock token handler for demo purposes
export async function POST(req: NextRequest) {
  return NextResponse.json({
    success: true,
    message: "Token refreshed",
    user: {
      id: "mock-user-id",
      email: "demo@example.com",
      name: "Demo User"
    }
  });
}
