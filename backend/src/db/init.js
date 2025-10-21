import db from './database.js';
import { createTablesSQL } from './schema.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Initialize database with schema
 */
function initDatabase() {
  console.log('Initializing database...');

  try {
    // Execute schema creation
    db.exec(createTablesSQL);
    console.log('✓ Database tables created successfully');

    // Insert default categories
    const insertCategory = db.prepare(`
      INSERT OR IGNORE INTO categories (name, description) VALUES (?, ?)
    `);

    const defaultCategories = [
      ['Preparation', 'Site preparation and demolition work'],
      ['Installation', 'Primary installation work'],
      ['Finishing', 'Finishing and completion work'],
      ['TPO Roof', 'TPO roofing systems'],
      ['Concrete', 'Concrete work and repairs'],
      ['Miscellaneous', 'Other items']
    ];

    const insertMany = db.transaction((categories) => {
      for (const [name, description] of categories) {
        insertCategory.run(name, description);
      }
    });

    insertMany(defaultCategories);
    console.log('✓ Default categories created');

    // Insert sample data if conditions table is empty
    const count = db.prepare('SELECT COUNT(*) as count FROM conditions').get();

    if (count.count === 0) {
      console.log('Inserting sample EDGE data...');

      const insertCondition = db.prepare(`
        INSERT INTO conditions (scope, category, code, item, unit, price, notes, keywords)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const sampleData = [
        ['TPO Roof', 'Preparation', 'TPO-001', 'Remove existing roofing', 'SQ', 45.00, 'Includes disposal', 'tpo roof remove tear off demo'],
        ['TPO Roof', 'Preparation', 'TPO-002', 'Prepare substrate', 'SQ', 12.00, 'Clean and prep surface', 'tpo substrate prep clean'],
        ['TPO Roof', 'Installation', 'TPO-003', 'Install 60mil TPO membrane', 'SQ', 185.00, 'Fully adhered system', 'tpo membrane install 60mil'],
        ['TPO Roof', 'Installation', 'TPO-004', 'Install insulation board', 'SQ', 65.00, 'R-value per spec', 'insulation board iso'],
        ['TPO Roof', 'Finishing', 'TPO-005', 'Install metal flashing', 'LF', 8.50, 'Edge and penetration flashing', 'flashing metal edge'],
        ['TPO Roof', 'Finishing', 'TPO-006', 'Install pipe boots', 'EA', 25.00, 'Standard pipe flashings', 'pipe boot penetration'],
        ['Concrete', 'Preparation', 'CONC-001', 'Saw cut concrete', 'LF', 3.50, 'Full depth cut', 'concrete saw cut'],
        ['Concrete', 'Preparation', 'CONC-002', 'Remove concrete slab', 'SY', 12.00, 'Includes disposal', 'concrete demo remove'],
        ['Concrete', 'Installation', 'CONC-003', 'Place concrete slab 4"', 'SY', 45.00, '4 inch slab, 3000 PSI', 'concrete slab place pour'],
        ['Concrete', 'Finishing', 'CONC-004', 'Finish concrete smooth', 'SY', 8.00, 'Steel trowel finish', 'concrete finish trowel'],
        ['Concrete', 'Preparation', 'CONC-005', 'Plank full depth slab repair prep', 'SY', 18.00, 'Prepare for full depth repair', 'plank slab repair prep'],
        ['Concrete', 'Installation', 'CONC-006', 'Plank full depth slab repair', 'SY', 65.00, 'Full depth concrete repair', 'plank slab repair concrete']
      ];

      const insertManyConditions = db.transaction((conditions) => {
        for (const condition of conditions) {
          insertCondition.run(...condition);
        }
      });

      insertManyConditions(sampleData);
      console.log(`✓ Inserted ${sampleData.length} sample conditions`);
    }

    console.log('✓ Database initialization complete!');
    console.log('\nDatabase stats:');
    const stats = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM conditions) as conditions,
        (SELECT COUNT(*) FROM projects) as projects,
        (SELECT COUNT(*) FROM categories) as categories
    `).get();
    console.log(`  Conditions: ${stats.conditions}`);
    console.log(`  Projects: ${stats.projects}`);
    console.log(`  Categories: ${stats.categories}`);

  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

// Run initialization
initDatabase();
