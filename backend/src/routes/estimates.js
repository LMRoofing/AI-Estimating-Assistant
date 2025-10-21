import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * GET /api/estimates
 * Get all projects/estimates
 */
router.get('/', (req, res) => {
  try {
    const projects = db.prepare(`
      SELECT p.*,
        (SELECT COUNT(*) FROM estimate_items WHERE project_id = p.id) as item_count
      FROM projects p
      ORDER BY updated_at DESC
    `).all();

    res.json({ projects });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

/**
 * GET /api/estimates/:id
 * Get a specific estimate with all items
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const items = db.prepare(`
      SELECT
        ei.*,
        c.scope,
        c.category,
        c.code,
        c.item,
        c.unit,
        c.price as base_price,
        COALESCE(ei.custom_price, c.price) as effective_price,
        COALESCE(ei.custom_price, c.price) * ei.quantity as line_total
      FROM estimate_items ei
      JOIN conditions c ON ei.condition_id = c.id
      WHERE ei.project_id = ?
      ORDER BY c.scope, c.category, c.code
    `).all(id);

    const total = items.reduce((sum, item) => sum + item.line_total, 0);

    res.json({
      project: {
        ...project,
        total_cost: total
      },
      items,
      summary: {
        item_count: items.length,
        total_cost: total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch estimate' });
  }
});

/**
 * POST /api/estimates
 * Create a new estimate/project
 */
router.post('/', (req, res) => {
  try {
    const { name, description, items = [] } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    // Create project
    const projectResult = db.prepare(`
      INSERT INTO projects (name, description, status)
      VALUES (?, ?, 'draft')
    `).run(name, description || null);

    const projectId = projectResult.lastInsertRowid;

    // Add items if provided
    if (items.length > 0) {
      const insertItem = db.prepare(`
        INSERT INTO estimate_items (project_id, condition_id, quantity, custom_price, notes)
        VALUES (?, ?, ?, ?, ?)
      `);

      const insertMany = db.transaction((itemsList) => {
        for (const item of itemsList) {
          insertItem.run(
            projectId,
            item.condition_id,
            item.quantity || 1,
            item.custom_price || null,
            item.notes || null
          );
        }
      });

      insertMany(items);
    }

    // Return created project
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);

    res.status(201).json({ project });
  } catch (error) {
    console.error('Error creating estimate:', error);
    res.status(500).json({ error: 'Failed to create estimate' });
  }
});

/**
 * POST /api/estimates/:id/items
 * Add item to estimate
 */
router.post('/:id/items', (req, res) => {
  try {
    const { id } = req.params;
    const { condition_id, quantity, custom_price, notes } = req.body;

    if (!condition_id) {
      return res.status(400).json({ error: 'condition_id is required' });
    }

    const result = db.prepare(`
      INSERT INTO estimate_items (project_id, condition_id, quantity, custom_price, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, condition_id, quantity || 1, custom_price || null, notes || null);

    // Update project timestamp
    db.prepare('UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);

    const item = db.prepare(`
      SELECT
        ei.*,
        c.scope,
        c.category,
        c.code,
        c.item,
        c.unit,
        c.price as base_price,
        COALESCE(ei.custom_price, c.price) as effective_price,
        COALESCE(ei.custom_price, c.price) * ei.quantity as line_total
      FROM estimate_items ei
      JOIN conditions c ON ei.condition_id = c.id
      WHERE ei.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ item });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add item' });
  }
});

/**
 * PUT /api/estimates/:projectId/items/:itemId
 * Update estimate item
 */
router.put('/:projectId/items/:itemId', (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity, custom_price, notes } = req.body;

    db.prepare(`
      UPDATE estimate_items
      SET quantity = ?, custom_price = ?, notes = ?
      WHERE id = ?
    `).run(quantity, custom_price || null, notes || null, itemId);

    const item = db.prepare(`
      SELECT
        ei.*,
        c.scope,
        c.category,
        c.code,
        c.item,
        c.unit,
        c.price as base_price,
        COALESCE(ei.custom_price, c.price) as effective_price,
        COALESCE(ei.custom_price, c.price) * ei.quantity as line_total
      FROM estimate_items ei
      JOIN conditions c ON ei.condition_id = c.id
      WHERE ei.id = ?
    `).get(itemId);

    res.json({ item });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update item' });
  }
});

/**
 * DELETE /api/estimates/:projectId/items/:itemId
 * Remove item from estimate
 */
router.delete('/:projectId/items/:itemId', (req, res) => {
  try {
    const { itemId } = req.params;

    db.prepare('DELETE FROM estimate_items WHERE id = ?').run(itemId);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

/**
 * GET /api/estimates/:id/export
 * Export estimate to CSV
 */
router.get('/:id/export', (req, res) => {
  try {
    const { id } = req.params;

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const items = db.prepare(`
      SELECT
        c.scope,
        c.category,
        c.code,
        c.item,
        c.unit,
        ei.quantity,
        COALESCE(ei.custom_price, c.price) as price,
        COALESCE(ei.custom_price, c.price) * ei.quantity as total,
        ei.notes
      FROM estimate_items ei
      JOIN conditions c ON ei.condition_id = c.id
      WHERE ei.project_id = ?
      ORDER BY c.scope, c.category, c.code
    `).all(id);

    // Generate CSV
    const headers = 'Scope,Category,Code,Item,Unit,Quantity,Price,Total,Notes\n';
    const rows = items.map(item =>
      `"${item.scope}","${item.category}","${item.code}","${item.item}","${item.unit}",${item.quantity},${item.price},${item.total},"${item.notes || ''}"`
    ).join('\n');

    const csv = headers + rows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=estimate-${project.name.replace(/\s/g, '-')}-${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export estimate' });
  }
});

export default router;
