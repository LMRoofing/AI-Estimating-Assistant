import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { importConditionsFromCSV, getImportHistory } from '../services/importService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, '../../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

/**
 * POST /api/import/csv
 * Upload and import EDGE CSV file
 */
router.post('/csv', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log(`Importing CSV: ${req.file.originalname}`);

    const result = await importConditionsFromCSV(req.file.path);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      ...result,
      message: `Successfully imported ${result.imported} of ${result.total} conditions`
    });
  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({
      error: 'Import failed',
      message: error.message
    });
  }
});

/**
 * GET /api/import/history
 * Get import history
 */
router.get('/history', (req, res) => {
  try {
    const history = getImportHistory();
    res.json({ history });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch import history' });
  }
});

/**
 * GET /api/import/template
 * Download CSV template
 */
router.get('/template', (req, res) => {
  const template = `scope,category,code,item,unit,price,notes
TPO Roof,Preparation,TPO-001,Remove existing roofing,SQ,45.00,Includes disposal
TPO Roof,Installation,TPO-003,Install 60mil TPO membrane,SQ,185.00,Fully adhered system
Concrete,Installation,CONC-003,Place concrete slab 4",SY,45.00,4 inch slab 3000 PSI`;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=edge-import-template.csv');
  res.send(template);
});

export default router;
