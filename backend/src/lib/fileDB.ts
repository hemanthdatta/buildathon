import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export class FileDB {
  private dataDir: string;
  private customersFile: string;
  private conversationsFile: string;
  private policiesFile: string;

  constructor() {
    this.dataDir = join(process.cwd(), 'data');
    this.customersFile = join(this.dataDir, 'customers.json');
    this.conversationsFile = join(this.dataDir, 'conversations.json');
    this.policiesFile = join(this.dataDir, 'policies.json');
    
    this.ensureDataDirectory();
    this.seedInitialData();
  }

  private ensureDataDirectory(): void {
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }
  }

  private readJsonFile(filePath: string, defaultValue: any = []): any {
    try {
      if (existsSync(filePath)) {
        const data = readFileSync(filePath, 'utf-8');
        return JSON.parse(data);
      }
      return defaultValue;
    } catch (error) {
      console.error(`Error reading ${filePath}:`, error);
      return defaultValue;
    }
  }

  private writeJsonFile(filePath: string, data: any): void {
    try {
      writeFileSync(filePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error(`Error writing ${filePath}:`, error);
    }
  }

  getAllCustomers(): any[] {
    return this.readJsonFile(this.customersFile, []);
  }

  getCustomer(customerId: string): any | null {
    const customers = this.getAllCustomers();
    return customers.find(c => c.customer_id === customerId) || null;
  }

  addCustomer(customer: any): any {
    const customers = this.getAllCustomers();
    const newCustomer = {
      customer_id: customer.customer_id || `CUST${Date.now()}`,
      ...customer,
      created_at: new Date().toISOString()
    };
    customers.push(newCustomer);
    this.writeJsonFile(this.customersFile, customers);
    return newCustomer;
  }

  updateCustomer(customerId: string, updates: any): any | null {
    const customers = this.getAllCustomers();
    const index = customers.findIndex(c => c.customer_id === customerId);
    if (index !== -1) {
      customers[index] = { ...customers[index], ...updates, updated_at: new Date().toISOString() };
      this.writeJsonFile(this.customersFile, customers);
      return customers[index];
    }
    return null;
  }

  deleteCustomer(customerId: string): boolean {
    const customers = this.getAllCustomers();
    const filteredCustomers = customers.filter(c => c.customer_id !== customerId);
    if (filteredCustomers.length !== customers.length) {
      this.writeJsonFile(this.customersFile, filteredCustomers);
      // Also delete related conversations
      const conversations = this.getAllConversations();
      const filteredConversations = conversations.filter(c => c.customer_id !== customerId);
      this.writeJsonFile(this.conversationsFile, filteredConversations);
      return true;
    }
    return false;
  }

  getAllConversations(): any[] {
    return this.readJsonFile(this.conversationsFile, []);
  }

  getConversations(customerId: string): any[] {
    const conversations = this.getAllConversations();
    return conversations.filter(c => c.customer_id === customerId);
  }

  addConversation(customerId: string, note: string): any {
    const conversations = this.getAllConversations();
    const newConversation = {
      id: `CONV${Date.now()}`,
      customer_id: customerId,
      note: note,
      timestamp: new Date().toISOString()
    };
    conversations.push(newConversation);
    this.writeJsonFile(this.conversationsFile, conversations);
    return newConversation;
  }

  getAllPolicies(): any[] {
    return this.readJsonFile(this.policiesFile, []);
  }

  addPolicy(policy: any): any {
    const policies = this.getAllPolicies();
    const newPolicy = {
      policy_id: policy.policy_id || `POL${Date.now()}`,
      ...policy,
      created_at: new Date().toISOString()
    };
    policies.push(newPolicy);
    this.writeJsonFile(this.policiesFile, policies);
    return newPolicy;
  }

  getDashboardStats(): any {
    const customers = this.getAllCustomers();
    const policies = this.getAllPolicies();
    const conversations = this.getAllConversations();

    // Calculate policy popularity based on actual customer data
    const policyCount: { [key: string]: number } = {};
    customers.forEach(customer => {
      customer.enrolled_policies?.forEach((policy: any) => {
        policyCount[policy.policy_name] = (policyCount[policy.policy_name] || 0) + 1;
      });
    });

    const topPolicies = Object.entries(policyCount)
      .map(([name, count]) => ({
        policy_name: name,
        count: count,
        popularity_score: Math.min(95, 60 + (count * 8))
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    // Calculate upcoming renewals
    const upcomingRenewals: any[] = [];
    const now = new Date();
    const threeMonthsFromNow = new Date(now.getTime() + (90 * 24 * 60 * 60 * 1000));
    
    customers.forEach(customer => {
      customer.enrolled_policies?.forEach((policy: any) => {
        if (policy.end_date) {
          const endDate = new Date(policy.end_date);
          if (endDate > now && endDate <= threeMonthsFromNow) {
            upcomingRenewals.push({
              customer_name: customer.name,
              policy_name: policy.policy_name,
              renewal_date: policy.end_date,
              customer_id: customer.customer_id
            });
          }
        }
      });
    });

    return {
      totalCustomers: customers.length,
      totalPolicies: policies.length,
      recentNotes: conversations.length,
      totalPoliciesIssued: customers.reduce((total, customer) => total + (customer.enrolled_policies?.length || 0), 0),
      averagePoliciesPerCustomer: customers.length > 0 ? 
        (customers.reduce((total, customer) => total + (customer.enrolled_policies?.length || 0), 0) / customers.length).toFixed(1) : 0,
      topPolicies,
      upcomingRenewals: upcomingRenewals.slice(0, 5),
      customersByCity: customers.reduce((acc: any, customer) => {
        acc[customer.city || 'Unknown'] = (acc[customer.city || 'Unknown'] || 0) + 1;
        return acc;
      }, {}),
      paymentStatus: {
        onTime: customers.filter(c => c.enrolled_policies?.every((p: any) => p.payment_status === 'On-Time')).length,
        delayed: customers.filter(c => c.enrolled_policies?.some((p: any) => p.payment_status === 'Delayed')).length
      }
    };
  }

  private seedInitialData(): void {
    // Seed customers if file doesn't exist
    if (!existsSync(this.customersFile)) {
      const initialCustomers = [
        {
          customer_id: 'CUST001',
          name: 'Priya Sharma',
          contact: 'priya.sharma@email.com',
          language: 'Tamil',
          age: 32,
          city: 'Chennai',
          occupation: 'Software Engineer',
          enrolled_policies: [
            { policy_name: 'Family Health Guard', premium: '₹12,000/year', payment_status: 'On-Time', policy_number: 'FHG2024001', start_date: '2024-01-15', end_date: '2025-01-15' },
            { policy_name: 'Life Secure Plus', premium: '₹18,000/year', payment_status: 'On-Time', policy_number: 'LSP2024001', start_date: '2024-03-10', end_date: '2025-03-10' }
          ],
          other_available_policies: ['Auto Safe Car Insurance', 'Home Protection Shield', 'Travel Safe Coverage'],
          created_at: new Date(2024, 0, 15).toISOString()
        },
        {
          customer_id: 'CUST002',
          name: 'Amit Patel',
          contact: 'amit.patel@email.com',
          language: 'Hindi',
          age: 28,
          city: 'Mumbai',
          occupation: 'Business Owner',
          enrolled_policies: [
            { policy_name: 'Auto Safe Car Insurance', premium: '₹15,000/year', payment_status: 'Delayed', policy_number: 'ASC2024002', start_date: '2024-02-20', end_date: '2025-02-20' },
            { policy_name: 'Business Protection Plan', premium: '₹35,000/year', payment_status: 'On-Time', policy_number: 'BPP2024001', start_date: '2024-04-01', end_date: '2025-04-01' }
          ],
          other_available_policies: ['Family Health Guard', 'Home Protection Shield', 'Professional Liability'],
          created_at: new Date(2024, 1, 20).toISOString()
        },
        {
          customer_id: 'CUST003',
          name: 'Sneha Reddy',
          contact: '+91-9876543210',
          language: 'Telugu',
          age: 35,
          city: 'Hyderabad',
          occupation: 'Doctor',
          enrolled_policies: [
            { policy_name: 'Family Health Guard', premium: '₹20,000/year', payment_status: 'On-Time', policy_number: 'FHG2024003', start_date: '2024-01-10', end_date: '2025-01-10' },
            { policy_name: 'Professional Liability', premium: '₹28,000/year', payment_status: 'On-Time', policy_number: 'PL2024001', start_date: '2024-05-15', end_date: '2025-05-15' }
          ],
          other_available_policies: ['Auto Safe Car Insurance', 'Life Secure Plus', 'Travel Safe Coverage'],
          created_at: new Date(2024, 0, 10).toISOString()
        },
        {
          customer_id: 'CUST004',
          name: 'Rajesh Kumar',
          contact: 'rajesh.kumar@email.com',
          language: 'Hindi',
          age: 45,
          city: 'Delhi',
          occupation: 'Government Employee',
          enrolled_policies: [
            { policy_name: 'Family Health Guard', premium: '₹16,000/year', payment_status: 'On-Time', policy_number: 'FHG2024004', start_date: '2024-03-01', end_date: '2025-03-01' },
            { policy_name: 'Life Secure Plus', premium: '₹22,000/year', payment_status: 'On-Time', policy_number: 'LSP2024002', start_date: '2024-03-01', end_date: '2025-03-01' },
            { policy_name: 'Home Protection Shield', premium: '₹12,000/year', payment_status: 'On-Time', policy_number: 'HPS2024001', start_date: '2024-06-01', end_date: '2025-06-01' }
          ],
          other_available_policies: ['Auto Safe Car Insurance', 'Travel Safe Coverage'],
          created_at: new Date(2024, 2, 1).toISOString()
        },
        {
          customer_id: 'CUST005',
          name: 'Anita Singh',
          contact: '+91-8765432109',
          language: 'Hindi',
          age: 29,
          city: 'Pune',
          occupation: 'Marketing Manager',
          enrolled_policies: [
            { policy_name: 'Auto Safe Car Insurance', premium: '₹18,000/year', payment_status: 'On-Time', policy_number: 'ASC2024003', start_date: '2024-04-15', end_date: '2025-04-15' },
            { policy_name: 'Travel Safe Coverage', premium: '₹8,000/year', payment_status: 'On-Time', policy_number: 'TSC2024001', start_date: '2024-07-01', end_date: '2025-07-01' }
          ],
          other_available_policies: ['Family Health Guard', 'Life Secure Plus', 'Professional Liability'],
          created_at: new Date(2024, 3, 15).toISOString()
        },
        {
          customer_id: 'CUST006',
          name: 'Mohammed Ali',
          contact: 'mohammed.ali@email.com',
          language: 'English',
          age: 38,
          city: 'Bangalore',
          occupation: 'IT Consultant',
          enrolled_policies: [
            { policy_name: 'Family Health Guard', premium: '₹14,000/year', payment_status: 'Delayed', policy_number: 'FHG2024005', start_date: '2024-02-10', end_date: '2025-02-10' },
            { policy_name: 'Professional Liability', premium: '₹25,000/year', payment_status: 'On-Time', policy_number: 'PL2024002', start_date: '2024-05-01', end_date: '2025-05-01' }
          ],
          other_available_policies: ['Auto Safe Car Insurance', 'Life Secure Plus', 'Business Protection Plan'],
          created_at: new Date(2024, 1, 10).toISOString()
        }
      ];
      this.writeJsonFile(this.customersFile, initialCustomers);
    }

    // Seed conversations if file doesn't exist
    if (!existsSync(this.conversationsFile)) {
      const initialConversations = [
        // Priya Sharma conversations
        {
          id: 'CONV001',
          customer_id: 'CUST001',
          note: 'Initial call - customer very pleased with current health policy. Asked about life insurance options for family planning.',
          timestamp: new Date(2024, 6, 15).toISOString()
        },
        {
          id: 'CONV002',
          customer_id: 'CUST001',
          note: 'Follow-up call - provided excellent quote for Life Secure Plus. Customer impressed with benefits. Will decide by next week.',
          timestamp: new Date(2024, 6, 22).toISOString()
        },
        {
          id: 'CONV003',
          customer_id: 'CUST001',
          note: 'Great news! Customer enrolled in Life Secure Plus. Very happy with our service and recommended us to colleagues.',
          timestamp: new Date(2024, 6, 28).toISOString()
        },
        
        // Amit Patel conversations
        {
          id: 'CONV004',
          customer_id: 'CUST002',
          note: 'Customer called about car insurance claim. Minor accident last week. Frustrated with claim process delays.',
          timestamp: new Date(2024, 7, 5).toISOString()
        },
        {
          id: 'CONV005',
          customer_id: 'CUST002',
          note: 'Claim processing update provided. Customer still unhappy about timeline. Escalated to senior adjuster.',
          timestamp: new Date(2024, 7, 12).toISOString()
        },
        {
          id: 'CONV006',
          customer_id: 'CUST002',
          note: 'Claim resolved successfully! Customer satisfied with final outcome. Payment processed. Good resolution.',
          timestamp: new Date(2024, 7, 20).toISOString()
        },
        {
          id: 'CONV007',
          customer_id: 'CUST002',
          note: 'Business insurance inquiry - expanding operations. Discussed Business Protection Plan benefits. Very interested.',
          timestamp: new Date(2024, 8, 10).toISOString()
        },

        // Sneha Reddy conversations
        {
          id: 'CONV008',
          customer_id: 'CUST003',
          note: 'Routine policy review call. Doctor very satisfied with family health coverage. Praised quick claim settlements.',
          timestamp: new Date(2024, 5, 20).toISOString()
        },
        {
          id: 'CONV009',
          customer_id: 'CUST003',
          note: 'Professional liability insurance inquiry for medical practice. Explained coverage options in detail.',
          timestamp: new Date(2024, 7, 8).toISOString()
        },
        {
          id: 'CONV010',
          customer_id: 'CUST003',
          note: 'Enrolled in Professional Liability insurance. Excellent customer - always pays on time. Very professional interaction.',
          timestamp: new Date(2024, 7, 15).toISOString()
        },

        // Rajesh Kumar conversations
        {
          id: 'CONV011',
          customer_id: 'CUST004',
          note: 'New customer onboarding - government employee with stable income. Interested in comprehensive family coverage.',
          timestamp: new Date(2024, 2, 1).toISOString()
        },
        {
          id: 'CONV012',
          customer_id: 'CUST004',
          note: 'Added life insurance and home protection. Customer very satisfied with bundle discount. Great relationship building.',
          timestamp: new Date(2024, 2, 15).toISOString()
        },
        {
          id: 'CONV013',
          customer_id: 'CUST004',
          note: 'Home protection claim for water damage. Quick processing, customer impressed with service quality.',
          timestamp: new Date(2024, 8, 25).toISOString()
        },

        // Anita Singh conversations
        {
          id: 'CONV014',
          customer_id: 'CUST005',
          note: 'Young professional, new car purchase. Discussed comprehensive auto insurance options. Price-conscious but quality-focused.',
          timestamp: new Date(2024, 4, 15).toISOString()
        },
        {
          id: 'CONV015',
          customer_id: 'CUST005',
          note: 'Travel insurance inquiry for international business trips. Added travel coverage. Good upselling opportunity.',
          timestamp: new Date(2024, 6, 30).toISOString()
        },
        {
          id: 'CONV016',
          customer_id: 'CUST005',
          note: 'Excellent customer service feedback. Used travel insurance for medical emergency abroad. Smooth claims process.',
          timestamp: new Date(2024, 8, 18).toISOString()
        },

        // Mohammed Ali conversations
        {
          id: 'CONV017',
          customer_id: 'CUST006',
          note: 'IT consultant with irregular income. Discussed flexible payment options for health insurance. Concerned about premium costs.',
          timestamp: new Date(2024, 2, 10).toISOString()
        },
        {
          id: 'CONV018',
          customer_id: 'CUST006',
          note: 'Payment reminder call - premium overdue. Customer facing temporary cash flow issues. Arranged payment extension.',
          timestamp: new Date(2024, 8, 5).toISOString()
        },
        {
          id: 'CONV019',
          customer_id: 'CUST006',
          note: 'Professional liability insurance addition for consulting business. Good recovery from payment issues. Building trust.',
          timestamp: new Date(2024, 8, 20).toISOString()
        }
      ];
      this.writeJsonFile(this.conversationsFile, initialConversations);
    }

    // Seed policies if file doesn't exist
    if (!existsSync(this.policiesFile)) {
      const initialPolicies = [
        {
          policy_id: 'POL001',
          policy_name: 'Family Health Guard',
          category: 'Health',
          premium_range: '₹10,000-₹25,000',
          description: 'Comprehensive health insurance for families with cashless hospitalization, pre and post-hospitalization coverage, and annual health check-ups',
          features: ['Cashless Hospitalization', 'Pre & Post Hospitalization', 'Annual Health Check-up', '24/7 Customer Support'],
          coverage_amount: '₹5,00,000 - ₹25,00,000',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL002',
          policy_name: 'Auto Safe Car Insurance',
          category: 'Vehicle',
          premium_range: '₹8,000-₹20,000',
          description: 'Complete car insurance coverage with comprehensive protection, third-party liability, and roadside assistance',
          features: ['Comprehensive Coverage', 'Third Party Liability', 'Roadside Assistance', 'Zero Depreciation', 'Engine Protection'],
          coverage_amount: 'As per IDV + Third Party Unlimited',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL003',
          policy_name: 'Life Secure Plus',
          category: 'Life',
          premium_range: '₹15,000-₹50,000',
          description: 'Comprehensive life insurance with investment benefits, tax savings, and family protection',
          features: ['Life Coverage', 'Investment Returns', 'Tax Benefits', 'Rider Options', 'Maturity Benefits'],
          coverage_amount: '₹10,00,000 - ₹1,00,00,000',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL004',
          policy_name: 'Home Protection Shield',
          category: 'Property',
          premium_range: '₹8,000-₹25,000',
          description: 'Complete home insurance covering structure, contents, and personal belongings against natural disasters and theft',
          features: ['Structure Coverage', 'Contents Protection', 'Personal Belongings', 'Natural Disaster Cover', 'Theft Protection'],
          coverage_amount: '₹5,00,000 - ₹50,00,000',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL005',
          policy_name: 'Travel Safe Coverage',
          category: 'Travel',
          premium_range: '₹2,000-₹15,000',
          description: 'International and domestic travel insurance with medical coverage, trip cancellation, and baggage protection',
          features: ['Medical Coverage', 'Trip Cancellation', 'Baggage Protection', 'Flight Delay Cover', 'Emergency Assistance'],
          coverage_amount: '₹1,00,000 - ₹10,00,000',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL006',
          policy_name: 'Professional Liability',
          category: 'Professional',
          premium_range: '₹20,000-₹1,00,000',
          description: 'Professional indemnity insurance for doctors, consultants, and professionals against legal claims',
          features: ['Legal Defense Cover', 'Professional Mistakes Coverage', 'Court Costs', 'Settlement Costs', '24/7 Legal Helpline'],
          coverage_amount: '₹10,00,000 - ₹5,00,00,000',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL007',
          policy_name: 'Business Protection Plan',
          category: 'Business',
          premium_range: '₹25,000-₹2,00,000',
          description: 'Comprehensive business insurance covering property, liability, and business interruption',
          features: ['Property Coverage', 'Public Liability', 'Product Liability', 'Business Interruption', 'Key Person Insurance'],
          coverage_amount: '₹25,00,000 - ₹10,00,00,000',
          created_at: new Date().toISOString()
        },
        {
          policy_id: 'POL003',
          policy_name: 'Life Secure Plus',
          category: 'Life',
          premium_range: '₹15,000-₹50,000',
          description: 'Comprehensive life insurance with investment benefits',
          created_at: new Date().toISOString()
        }
      ];
      this.writeJsonFile(this.policiesFile, initialPolicies);
    }

    console.log('File-based database initialized with initial data');
  }
}

export const fileDB = new FileDB();
export default fileDB;
