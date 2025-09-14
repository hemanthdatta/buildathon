import mongoose from 'mongoose';
import { Customer, Policy } from '../src/models/ai.model.js';
import 'dotenv/config.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-assistant';

// Sample policies data
const samplePolicies = [
  {
    policy_name: 'Family Health Guard',
    policy_id: 'POL-H123',
    description: 'Comprehensive health insurance for families with cashless hospitalization',
    premium_range: '₹8,000 - ₹15,000/year',
    category: 'Health',
    popularity_score: 95
  },
  {
    policy_name: 'Secure Term Life',
    policy_id: 'POL-L456',
    description: 'Term life insurance providing financial security for your loved ones',
    premium_range: '₹5,000 - ₹12,000/year',
    category: 'Life',
    popularity_score: 88
  },
  {
    policy_name: 'Auto Safe Car Insurance',
    policy_id: 'POL-A789',
    description: 'Comprehensive car insurance with third-party coverage',
    premium_range: '₹10,000 - ₹25,000/year',
    category: 'Auto',
    popularity_score: 82
  },
  {
    policy_name: 'Travel Secure',
    policy_id: 'POL-T101',
    description: 'Travel insurance covering medical emergencies and trip cancellations',
    premium_range: '₹1,000 - ₹5,000/trip',
    category: 'Travel',
    popularity_score: 75
  },
  {
    policy_name: 'Home Protection Plus',
    policy_id: 'POL-H202',
    description: 'Home insurance protecting against natural disasters and theft',
    premium_range: '₹3,000 - ₹8,000/year',
    category: 'Home',
    popularity_score: 68
  }
];

// Sample customers data
const sampleCustomers = [
  {
    customer_id: 'CUST001',
    name: 'Priya Sharma',
    contact: 'priya.sharma@email.com',
    language: 'Tamil',
    enrolled_policies: [
      {
        policy_name: 'Family Health Guard',
        policy_id: 'POL-H123',
        contract_end_date: '2025-08-15',
        payment_status: 'On-Time',
        premium: '₹12,000/year'
      }
    ],
    other_available_policies: ['Secure Term Life', 'Auto Safe Car Insurance', 'Travel Secure'],
    referral_details: {
      has_referred: false,
      referral_code: 'PRIYA123',
      reward_program_details: 'Get a ₹500 gift voucher for every successful referral who purchases a policy.'
    }
  },
  {
    customer_id: 'CUST002',
    name: 'Amit Patel',
    contact: 'amit.patel@email.com',
    language: 'Hindi',
    enrolled_policies: [
      {
        policy_name: 'Auto Safe Car Insurance',
        policy_id: 'POL-A789',
        contract_end_date: '2025-05-20',
        payment_status: 'Delayed',
        premium: '₹15,000/year'
      }
    ],
    other_available_policies: ['Family Health Guard', 'Secure Term Life'],
    referral_details: {
      has_referred: true,
      referral_code: 'AMIT456',
      reward_program_details: 'Get a ₹500 gift voucher for every successful referral who purchases a policy.'
    }
  },
  {
    customer_id: 'CUST003',
    name: 'Sneha Reddy',
    contact: '+91 9876543210',
    language: 'Telugu',
    enrolled_policies: [
      {
        policy_name: 'Family Health Guard',
        policy_id: 'POL-H123',
        contract_end_date: '2025-12-10',
        payment_status: 'On-Time',
        premium: '₹10,000/year'
      },
      {
        policy_name: 'Secure Term Life',
        policy_id: 'POL-L456',
        contract_end_date: '2026-01-15',
        payment_status: 'On-Time',
        premium: '₹8,000/year'
      }
    ],
    other_available_policies: ['Auto Safe Car Insurance', 'Travel Secure', 'Home Protection Plus'],
    referral_details: {
      has_referred: false,
      referral_code: 'SNEHA789',
      reward_program_details: 'Get a ₹500 gift voucher for every successful referral who purchases a policy.'
    }
  },
  {
    customer_id: 'CUST004',
    name: 'Rajesh Kumar',
    contact: 'raj.kumar@gmail.com',
    language: 'English',
    enrolled_policies: [
      {
        policy_name: 'Travel Secure',
        policy_id: 'POL-T101',
        contract_end_date: '2025-03-30',
        payment_status: 'On-Time',
        premium: '₹3,000/trip'
      }
    ],
    other_available_policies: ['Family Health Guard', 'Auto Safe Car Insurance', 'Home Protection Plus'],
    referral_details: {
      has_referred: false,
      referral_code: 'RAJESH101',
      reward_program_details: 'Get a ₹500 gift voucher for every successful referral who purchases a policy.'
    }
  },
  {
    customer_id: 'CUST005',
    name: 'Meera Singh',
    contact: '+91 8765432109',
    language: 'Hindi',
    enrolled_policies: [
      {
        policy_name: 'Home Protection Plus',
        policy_id: 'POL-H202',
        contract_end_date: '2025-09-12',
        payment_status: 'On-Time',
        premium: '₹5,000/year'
      },
      {
        policy_name: 'Auto Safe Car Insurance',
        policy_id: 'POL-A789',
        contract_end_date: '2025-07-08',
        payment_status: 'On-Time',
        premium: '₹18,000/year'
      }
    ],
    other_available_policies: ['Family Health Guard', 'Secure Term Life', 'Travel Secure'],
    referral_details: {
      has_referred: true,
      referral_code: 'MEERA202',
      reward_program_details: 'Get a ₹500 gift voucher for every successful referral who purchases a policy.'
    }
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Policy.deleteMany({});
    await Customer.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample policies
    await Policy.insertMany(samplePolicies);
    console.log(`Inserted ${samplePolicies.length} sample policies`);

    // Insert sample customers
    await Customer.insertMany(sampleCustomers);
    console.log(`Inserted ${sampleCustomers.length} sample customers`);

    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the seed function
seedDatabase();
