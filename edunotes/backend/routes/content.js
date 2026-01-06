import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { dbHelpers } from '../database/helpers.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// GET /api/entities/Content - List/filter content
router.get('/', async (req, res) => {
  try {
    let contents = await dbHelpers.all('content');
    
    // Apply filters
    if (req.query.is_published !== undefined) {
      const isPublished = req.query.is_published === 'true' || req.query.is_published === '1';
      contents = contents.filter(c => c.is_published === (isPublished ? 1 : 0));
    }
    if (req.query.grade) {
      contents = contents.filter(c => c.grade === parseInt(req.query.grade));
    }
    if (req.query.subject) {
      contents = contents.filter(c => c.subject === req.query.subject);
    }

    // Apply sorting
    const sort = req.query.sort || '-created_at';
    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
    const sortOrder = sort.startsWith('-') ? 'desc' : 'asc';
    
    contents.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (sortOrder === 'desc') {
        return bVal > aVal ? 1 : bVal < aVal ? -1 : 0;
      }
      return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
    });

    res.json(contents);
  } catch (error) {
    console.error('Content list error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/entities/Content/:id - Get single content
router.get('/:id', async (req, res) => {
  try {
    const content = await dbHelpers.get('content', { id: req.params.id });
    
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    res.json(content);
  } catch (error) {
    console.error('Content get error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/entities/Content - Create content (Admin only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      grade,
      subject,
      section,
      chapter,
      content_type,
      price,
      file_url,
      thumbnail_url,
      is_published
    } = req.body;

    if (!title || !grade || !subject || !price || !file_url) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const content = {
      id: uuidv4(),
      title,
      description: description || null,
      grade: parseInt(grade),
      subject,
      section: section || null,
      chapter: chapter || null,
      content_type: content_type || 'notes',
      price: parseFloat(price),
      file_url,
      thumbnail_url: thumbnail_url || null,
      is_published: is_published ? 1 : 0,
      purchase_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await dbHelpers.insert('content', content);
    res.status(201).json(content);
  } catch (error) {
    console.error('Content create error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/entities/Content/:id - Update content (Admin only)
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const content = await dbHelpers.get('content', { id: req.params.id });
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const updates = req.body;
    const allowedUpdates = {};
    
    // Only allow specific fields
    const allowedFields = [
      'title', 'description', 'grade', 'subject', 'section', 'chapter',
      'content_type', 'price', 'file_url', 'thumbnail_url', 'is_published', 'purchase_count'
    ];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        if (field === 'grade' || field === 'purchase_count' || field === 'is_published') {
          allowedUpdates[field] = parseInt(updates[field]);
        } else if (field === 'price') {
          allowedUpdates[field] = parseFloat(updates[field]);
        } else {
          allowedUpdates[field] = updates[field];
        }
      }
    });

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const updatedContent = await dbHelpers.update('content', req.params.id, allowedUpdates);
    res.json(updatedContent);
  } catch (error) {
    console.error('Content update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/entities/Content/:id - Delete content (Admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const content = await dbHelpers.get('content', { id: req.params.id });
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    await dbHelpers.delete('content', req.params.id);
    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    console.error('Content delete error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
