import { NextRequest, NextResponse } from 'next/server';

// Mock authentication for demo purposes
export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  
  if (!email || !password) {
    return NextResponse.json({
      success: false,
      message: "No email or password found"
    }, { status: 400 });
  }

  // Mock successful login for any credentials
  return NextResponse.json({
    success: true,
    message: "Login successful",
    user: {
      id: "mock-user-id",
      email: email,
      name: "Demo User"
    }
  });
}

// Mock token refresh
export async function GET(req: NextRequest) {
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

// Mock logout
export async function DELETE(req: NextRequest) {
  return NextResponse.json({
    success: true,
    message: "Logout successful"
  });
}

