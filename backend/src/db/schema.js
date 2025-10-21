/**
 * Database schema for Construction Estimator
 * SQLite schema definitions for EDGE data integration
 */

export const createTablesSQL = `
  -- Conditions table: stores line items from EDGE database
  CREATE TABLE IF NOT EXISTS conditions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scope TEXT NOT NULL,
    category TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    item TEXT NOT NULL,
    unit TEXT NOT NULL,
    price REAL NOT NULL,
    notes TEXT,
    keywords TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Projects table: stores estimate projects
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'draft',
    total_cost REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Estimate items: links conditions to projects with quantities
  CREATE TABLE IF NOT EXISTS estimate_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    condition_id INTEGER NOT NULL,
    quantity REAL NOT NULL DEFAULT 1,
    custom_price REAL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (condition_id) REFERENCES conditions(id)
  );

  -- Categories table: for organizing conditions
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    parent_id INTEGER,
    FOREIGN KEY (parent_id) REFERENCES categories(id)
  );

  -- Import history: track EDGE data imports
  CREATE TABLE IF NOT EXISTS import_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    records_imported INTEGER NOT NULL,
    import_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT
  );

  -- Indexes for performance
  CREATE INDEX IF NOT EXISTS idx_conditions_scope ON conditions(scope);
  CREATE INDEX IF NOT EXISTS idx_conditions_category ON conditions(category);
  CREATE INDEX IF NOT EXISTS idx_conditions_code ON conditions(code);
  CREATE INDEX IF NOT EXISTS idx_conditions_keywords ON conditions(keywords);
  CREATE INDEX IF NOT EXISTS idx_estimate_items_project ON estimate_items(project_id);
  CREATE INDEX IF NOT EXISTS idx_estimate_items_condition ON estimate_items(condition_id);
`;
