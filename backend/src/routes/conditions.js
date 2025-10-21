import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * GET /api/conditions
 * Get all conditions with optional filtering
 */
router.get('/', (req, res) => {
  try {
    const { scope, category, limit = 100 } = req.query;

    let sql = 'SELECT * FROM conditions WHERE 1=1';
    const params = [];

    if (scope) {
      sql += ' AND scope = ?';
      params.push(scope);
    }

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY scope, category, code LIMIT ?';
    params.push(parseInt(limit));

    const conditions = db.prepare(sql).all(...params);

    res.json({
      conditions,
      count: conditions.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conditions' });
  }
});

/**
 * GET /api/conditions/:id
 * Get a specific condition by ID
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const condition = db.prepare('SELECT * FROM conditions WHERE id = ?').get(id);

    if (!condition) {
      return res.status(404).json({ error: 'Condition not found' });
    }

    res.json(condition);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch condition' });
  }
});

/**
 * POST /api/conditions
 * Create a new condition
 */
router.post('/', (req, res) => {
  try {
    const { scope, category, code, item, unit, price, notes } = req.body;

    if (!scope || !category || !code || !item || !unit || price === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Generate keywords
    const keywords = [scope, category, code, item, notes]
      .filter(p => p)
      .join(' ')
      .toLowerCase();

    const result = db.prepare(`
      INSERT INTO conditions (scope, category, code, item, unit, price, notes, keywords)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(scope, category, code, item, unit.toUpperCase(), price, notes || null, keywords);

    const newCondition = db.prepare('SELECT * FROM conditions WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json(newCondition);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ error: 'Condition code already exists' });
    }
    res.status(500).json({ error: 'Failed to create condition' });
  }
});

/**
 * PUT /api/conditions/:id
 * Update a condition
 */
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { scope, category, code, item, unit, price, notes } = req.body;

    // Generate keywords
    const keywords = [scope, category, code, item, notes]
      .filter(p => p)
      .join(' ')
      .toLowerCase();

    db.prepare(`
      UPDATE conditions
      SET scope = ?, category = ?, code = ?, item = ?, unit = ?, price = ?, notes = ?, keywords = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(scope, category, code, item, unit.toUpperCase(), price, notes || null, keywords, id);

    const updated = db.prepare('SELECT * FROM conditions WHERE id = ?').get(id);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update condition' });
  }
});

/**
 * DELETE /api/conditions/:id
 * Delete a condition
 */
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    db.prepare('DELETE FROM conditions WHERE id = ?').run(id);

    res.json({ success: true, message: 'Condition deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete condition' });
  }
});

export default router;
