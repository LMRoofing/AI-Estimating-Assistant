import db from '../db/database.js';

/**
 * Smart search service for matching user queries to EDGE conditions
 * This is the core AI-like matching algorithm
 */

/**
 * Search conditions with intelligent matching
 * @param {string} query - User search query (e.g., "TPO roof 2500 SF")
 * @param {object} options - Search options
 * @returns {Array} Matched conditions with relevance scores
 */
export function searchConditions(query, options = {}) {
  const {
    limit = 50,
    scope = null,
    category = null,
    minScore = 0.1
  } = options;

  // Parse query for keywords and quantities
  const parsedQuery = parseQuery(query);

  // Build search tokens
  const searchTokens = parsedQuery.keywords
    .map(k => k.toLowerCase())
    .filter(k => k.length > 2); // Ignore very short words

  if (searchTokens.length === 0) {
    return [];
  }

  // Fetch all conditions (or filtered by scope/category)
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

  const conditions = db.prepare(sql).all(...params);

  // Score each condition
  const scoredResults = conditions.map(condition => ({
    ...condition,
    score: calculateRelevanceScore(condition, searchTokens, parsedQuery)
  }));

  // Filter and sort by score
  const results = scoredResults
    .filter(r => r.score > minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}

/**
 * Parse user query to extract keywords and metadata
 */
function parseQuery(query) {
  const cleaned = query.toLowerCase().trim();

  // Extract quantities (e.g., "2500 SF", "100 LF")
  const quantityPattern = /(\d+(?:\.\d+)?)\s*(sf|sq|lf|cy|sy|ea|ls)/gi;
  const quantities = [];
  let match;

  while ((match = quantityPattern.exec(cleaned)) !== null) {
    quantities.push({
      amount: parseFloat(match[1]),
      unit: match[2].toUpperCase()
    });
  }

  // Remove quantities from keywords
  const withoutQuantities = cleaned.replace(quantityPattern, ' ');

  // Split into keywords
  const keywords = withoutQuantities
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(k => k.length > 0);

  return {
    keywords,
    quantities,
    original: query
  };
}

/**
 * Calculate relevance score between condition and search query
 * Higher score = more relevant
 */
function calculateRelevanceScore(condition, searchTokens, parsedQuery) {
  let score = 0;
  const keywords = condition.keywords || '';
  const scope = condition.scope.toLowerCase();
  const item = condition.item.toLowerCase();
  const category = condition.category.toLowerCase();

  // Exact scope match - highest weight
  for (const token of searchTokens) {
    if (scope.includes(token)) {
      score += 3.0;
    }
  }

  // Item description match - high weight
  for (const token of searchTokens) {
    if (item.includes(token)) {
      score += 2.0;
    }
  }

  // Category match - medium weight
  for (const token of searchTokens) {
    if (category.includes(token)) {
      score += 1.5;
    }
  }

  // Keyword match - standard weight
  for (const token of searchTokens) {
    if (keywords.includes(token)) {
      score += 1.0;
    }
  }

  // Bonus for matching multiple tokens (phrase matching)
  const matchedTokens = searchTokens.filter(token =>
    keywords.includes(token) || scope.includes(token) || item.includes(token)
  );

  if (matchedTokens.length > 1) {
    score += matchedTokens.length * 0.5;
  }

  // Unit match bonus
  if (parsedQuery.quantities.length > 0) {
    for (const qty of parsedQuery.quantities) {
      if (condition.unit === qty.unit ||
          (qty.unit === 'SF' && condition.unit === 'SQ') ||
          (qty.unit === 'SQ' && condition.unit === 'SF')) {
        score += 0.5;
      }
    }
  }

  // Normalize score
  return score / searchTokens.length;
}

/**
 * Get suggested conditions for a scope/project type
 * Returns common condition groupings (e.g., all typical TPO roof items)
 */
export function getSuggestedConditions(scope) {
  return db.prepare(`
    SELECT * FROM conditions
    WHERE scope = ?
    ORDER BY category, code
  `).all(scope);
}

/**
 * Get all unique scopes for filtering
 */
export function getAllScopes() {
  return db.prepare(`
    SELECT DISTINCT scope, COUNT(*) as count
    FROM conditions
    GROUP BY scope
    ORDER BY scope
  `).all();
}

/**
 * Get all categories for a scope
 */
export function getCategoriesByScope(scope) {
  return db.prepare(`
    SELECT DISTINCT category, COUNT(*) as count
    FROM conditions
    WHERE scope = ?
    GROUP BY category
    ORDER BY category
  `).all(scope);
}
