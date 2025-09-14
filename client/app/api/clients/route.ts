import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';
    const url = `${backendUrl}/api/v1/data/customers`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (data.success) {
      // Transform data to match expected format
      const clients = data.data.map((customer: any) => ({
        name: customer.name,
        number: customer.contact.includes('@') ? '' : customer.contact,
        gender: "male", // default
        email: customer.contact.includes('@') ? customer.contact : '',
        lang: customer.language || "en",
        enrolled_policies: customer.enrolled_policies || [],
        other_available_policies: [],
        referral_details: {
          has_referred: false,
          referral_code: "",
          reward_program_details: ""
        }
      }));

      return NextResponse.json({
        success: true,
        clients: clients
      });
    } else {
      return NextResponse.json({
        success: false,
        message: data.error || 'Failed to fetch customers'
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to connect to backend'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';
    const url = `${backendUrl}/api/v1/data/customers`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    
    return NextResponse.json(data, {
      status: response.status
    });
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create customer'
    }, { status: 500 });
  }
}
