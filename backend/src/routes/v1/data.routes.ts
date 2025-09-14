import { Router, Request, Response } from 'express';
import { FileDB } from '../../lib/fileDB.js';

const router = Router();
const fileDB = new FileDB();


// Get all customers
router.get('/customers', async (req: Request, res: Response) => {
  try {
    const customers = fileDB.getAllCustomers();
    res.json({
      success: true,
      data: customers
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customers'
    });
  }
});

// Get a specific customer
router.get('/customers/:id', async (req: Request, res: Response) => {
  try {
    const customer = fileDB.getCustomer(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const conversations = fileDB.getConversations(req.params.id);

    res.json({
      success: true,
      data: {
        customer,
        conversations
      }
    });
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customer'
    });
  }
});

// Create a new customer
router.post('/customers', async (req: Request, res: Response) => {
  try {
    const customerData = req.body;
    const newCustomer = fileDB.addCustomer(customerData);
    
    res.status(201).json({
      success: true,
      data: newCustomer
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create customer'
    });
  }
});

// Add conversation note
router.post('/customers/:id/notes', async (req: Request, res: Response) => {
  try {
    const { note } = req.body;
    const customerId = req.params.id;
    
    const conversation = fileDB.addConversation(customerId, note);
    
    res.status(201).json({
      success: true,
      data: conversation,
      message: 'Note added successfully'
    });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add note'
    });
  }
});

// Get all policies
router.get('/policies', async (req: Request, res: Response) => {
  try {
    const policies = fileDB.getAllPolicies();
    
    res.json({
      success: true,
      data: policies
    });
  } catch (error) {
    console.error('Error fetching policies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch policies'
    });
  }
});

// Get dashboard stats
router.get('/dashboard/stats', async (req: Request, res: Response) => {
  try {
    const stats = fileDB.getDashboardStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard stats'
    });
  }
});

export default router;
