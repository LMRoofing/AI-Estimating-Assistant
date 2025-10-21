import express from 'express';
import {
  searchConditions,
  getSuggestedConditions,
  getAllScopes,
  getCategoriesByScope
} from '../services/searchService.js';

const router = express.Router();

/**
 * POST /api/search
 * Smart search for conditions
 * Body: { query: "TPO roof 2500 SF", scope: null, category: null, limit: 50 }
 */
router.post('/', (req, res) => {
  try {
    const { query, scope, category, limit } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const results = searchConditions(query, { scope, category, limit });

    res.json({
      query,
      results,
      count: results.length
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed', message: error.message });
  }
});

/**
 * GET /api/search/scopes
 * Get all available scopes
 */
router.get('/scopes', (req, res) => {
  try {
    const scopes = getAllScopes();
    res.json({ scopes });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scopes' });
  }
});

/**
 * GET /api/search/categories/:scope
 * Get categories for a specific scope
 */
router.get('/categories/:scope', (req, res) => {
  try {
    const { scope } = req.params;
    const categories = getCategoriesByScope(scope);
    res.json({ scope, categories });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

/**
 * GET /api/search/suggestions/:scope
 * Get all suggested conditions for a scope
 */
router.get('/suggestions/:scope', (req, res) => {
  try {
    const { scope } = req.params;
    const conditions = getSuggestedConditions(scope);
    res.json({ scope, conditions, count: conditions.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
});

export default router;
