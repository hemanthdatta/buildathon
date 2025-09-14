// Local IndexedDB wrapper for browser storage
class LocalDB {
  private dbName = 'BrokerBoostDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create customers store
        if (!db.objectStoreNames.contains('customers')) {
          const customerStore = db.createObjectStore('customers', { keyPath: 'customer_id' });
          customerStore.createIndex('name', 'name', { unique: false });
          customerStore.createIndex('contact', 'contact', { unique: false });
        }

        // Create conversations store
        if (!db.objectStoreNames.contains('conversations')) {
          const conversationStore = db.createObjectStore('conversations', { keyPath: 'id', autoIncrement: true });
          conversationStore.createIndex('customer_id', 'customer_id', { unique: false });
        }

        // Create policies store
        if (!db.objectStoreNames.contains('policies')) {
          const policyStore = db.createObjectStore('policies', { keyPath: 'policy_id' });
          policyStore.createIndex('policy_name', 'policy_name', { unique: false });
        }

        // Create users store
        if (!db.objectStoreNames.contains('users')) {
          const userStore = db.createObjectStore('users', { keyPath: 'userId' });
          userStore.createIndex('email', 'email', { unique: true });
        }
      };
    });
  }

  async getAllCustomers(): Promise<any[]> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readonly');
      const store = transaction.objectStore('customers');
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async getCustomer(customerId: string): Promise<any | null> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readonly');
      const store = transaction.objectStore('customers');
      const request = store.get(customerId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async addCustomer(customer: any): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readwrite');
      const store = transaction.objectStore('customers');
      const request = store.add(customer);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async updateCustomer(customer: any): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readwrite');
      const store = transaction.objectStore('customers');
      const request = store.put(customer);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getConversations(customerId: string): Promise<any[]> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['conversations'], 'readonly');
      const store = transaction.objectStore('conversations');
      const index = store.index('customer_id');
      const request = index.getAll(customerId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async addConversation(customerId: string, note: string): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const conversation = {
        customer_id: customerId,
        note: note,
        timestamp: new Date().toISOString()
      };

      const transaction = this.db!.transaction(['conversations'], 'readwrite');
      const store = transaction.objectStore('conversations');
      const request = store.add(conversation);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getAllPolicies(): Promise<any[]> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['policies'], 'readonly');
      const store = transaction.objectStore('policies');
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async seedInitialData(): Promise<void> {
    try {
      // Check if data already exists
      const customers = await this.getAllCustomers();
      if (customers.length > 0) return; // Data already seeded

      // Seed customers
      const initialCustomers = [
        {
          customer_id: 'CUST001',
          name: 'Priya Sharma',
          contact: 'priya.sharma@email.com',
          language: 'Tamil',
          enrolled_policies: [
            { policy_name: 'Family Health Guard', premium: '₹12,000/year', payment_status: 'On-Time' }
          ]
        },
        {
          customer_id: 'CUST002',
          name: 'Amit Patel',
          contact: 'amit.patel@email.com',
          language: 'Hindi',
          enrolled_policies: [
            { policy_name: 'Auto Safe Car Insurance', premium: '₹15,000/year', payment_status: 'Delayed' }
          ]
        },
        {
          customer_id: 'CUST003',
          name: 'Sneha Reddy',
          contact: '+91-9876543210',
          language: 'Telugu',
          enrolled_policies: [
            { policy_name: 'Life Secure Plus', premium: '₹25,000/year', payment_status: 'On-Time' }
          ]
        }
      ];

      for (const customer of initialCustomers) {
        await this.addCustomer(customer);
      }

      // Seed some conversations
      await this.addConversation('CUST001', 'Initial call - customer interested in expanding coverage');
      await this.addConversation('CUST001', 'Follow-up call - provided quote for additional coverage');
      await this.addConversation('CUST002', 'Customer called about claim processing');
      await this.addConversation('CUST002', 'Claim resolved, customer satisfied');

      console.log('Initial data seeded to local database');
    } catch (error) {
      console.error('Error seeding initial data:', error);
    }
  }
}

export const localDB = new LocalDB();

// Initialize and seed data when the module is loaded
if (typeof window !== 'undefined') {
  localDB.init().then(() => {
    localDB.seedInitialData();
  });
}

export default localDB;
