import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { dbHelpers } from '../database/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// GET /api/entities/Transaction - List/filter transactions
router.get('/', async (req, res) => {
  try {
    let transactions = await dbHelpers.all('transactions');
    
    // Apply filters
    if (req.query.student_email) {
      transactions = transactions.filter(t => t.student_email === req.query.student_email);
    }
    if (req.query.payment_status) {
      transactions = transactions.filter(t => t.payment_status === req.query.payment_status);
    }
    if (req.query.content_id) {
      transactions = transactions.filter(t => t.content_id === req.query.content_id);
    }

    // Apply sorting
    const sort = req.query.sort || '-created_at';
    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
    const sortOrder = sort.startsWith('-') ? 'desc' : 'asc';
    
    transactions.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (sortOrder === 'desc') {
        return bVal > aVal ? 1 : bVal < aVal ? -1 : 0;
      }
      return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
    });

    res.json(transactions);
  } catch (error) {
    console.error('Transaction list error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/entities/Transaction/:id - Get single transaction
router.get('/:id', async (req, res) => {
  try {
    const transaction = await dbHelpers.get('transactions', { id: req.params.id });
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    console.error('Transaction get error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/entities/Transaction - Create transaction
router.post('/', async (req, res) => {
  try {
    const {
      student_email,
      student_name,
      content_id,
      content_title,
      amount,
      payment_status,
      payment_id,
      payment_method
    } = req.body;

    if (!student_email || !content_id || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify content exists
    const content = await dbHelpers.get('content', { id: content_id });
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const transaction = {
      id: uuidv4(),
      student_email,
      student_name: student_name || null,
      content_id,
      content_title: content_title || content.title,
      amount: parseFloat(amount),
      payment_status: payment_status || 'pending',
      payment_id: payment_id || null,
      payment_method: payment_method || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await dbHelpers.insert('transactions', transaction);
    res.status(201).json(transaction);
  } catch (error) {
    console.error('Transaction create error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/entities/Transaction/:id - Update transaction
router.patch('/:id', async (req, res) => {
  try {
    const transaction = await dbHelpers.get('transactions', { id: req.params.id });
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const updates = req.body;
    const allowedUpdates = {};
    
    const allowedFields = [
      'student_email', 'student_name', 'content_id', 'content_title',
      'amount', 'payment_status', 'payment_id', 'payment_method'
    ];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        if (field === 'amount') {
          allowedUpdates[field] = parseFloat(updates[field]);
        } else {
          allowedUpdates[field] = updates[field];
        }
      }
    });

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const updatedTransaction = await dbHelpers.update('transactions', req.params.id, allowedUpdates);
    res.json(updatedTransaction);
  } catch (error) {
    console.error('Transaction update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
