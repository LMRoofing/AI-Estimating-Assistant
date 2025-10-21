import fs from 'fs';
import csv from 'csv-parser';
import db from '../db/database.js';

/**
 * Import conditions from EDGE CSV export
 * Expected CSV format: scope,category,code,item,unit,price,notes
 */
export async function importConditionsFromCSV(filePath) {
  const results = [];
  const errors = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        results.push(row);
      })
      .on('end', () => {
        console.log(`Parsed ${results.length} rows from CSV`);

        // Prepare insert statement
        const insertCondition = db.prepare(`
          INSERT OR REPLACE INTO conditions (scope, category, code, item, unit, price, notes, keywords)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        let imported = 0;

        const insertMany = db.transaction((rows) => {
          for (const row of rows) {
            try {
              // Validate required fields
              if (!row.scope || !row.category || !row.code || !row.item || !row.unit) {
                errors.push(`Missing required fields in row: ${JSON.stringify(row)}`);
                continue;
              }

              // Parse price
              const price = parseFloat(row.price) || 0;

              // Generate keywords for search
              const keywords = generateKeywords(row);

              insertCondition.run(
                row.scope.trim(),
                row.category.trim(),
                row.code.trim(),
                row.item.trim(),
                row.unit.trim().toUpperCase(),
                price,
                row.notes?.trim() || null,
                keywords
              );

              imported++;
            } catch (error) {
              errors.push(`Error importing row ${row.code}: ${error.message}`);
            }
          }
        });

        try {
          insertMany(results);

          // Log import history
          const filename = filePath.split('/').pop();
          db.prepare(`
            INSERT INTO import_history (filename, records_imported, notes)
            VALUES (?, ?, ?)
          `).run(filename, imported, errors.length > 0 ? `${errors.length} errors` : null);

          resolve({
            success: true,
            imported,
            total: results.length,
            errors: errors.length,
            errorDetails: errors
          });
        } catch (error) {
          reject(error);
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

/**
 * Generate searchable keywords from condition data
 */
function generateKeywords(row) {
  const parts = [
    row.scope,
    row.category,
    row.code,
    row.item,
    row.notes
  ];

  return parts
    .filter(p => p)
    .join(' ')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // Remove special characters
    .replace(/\s+/g, ' ')      // Normalize whitespace
    .trim();
}

/**
 * Get import history
 */
export function getImportHistory(limit = 10) {
  return db.prepare(`
    SELECT * FROM import_history
    ORDER BY import_date DESC
    LIMIT ?
  `).all(limit);
}
