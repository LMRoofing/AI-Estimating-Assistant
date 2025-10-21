# Construction Estimator - EDGE AI Assistant

An AI-powered construction estimating tool that integrates with EDGE estimating software. This application streamlines the estimating workflow by providing smart search, automatic condition matching, and seamless data import/export.

## Features

### Current Features (Phase 1)
- **Smart Search & Match**: Type "TPO roof 2500 SF" and get all relevant conditions from your EDGE database
- **EDGE Database Reader**: Import conditions, pricing, and categories from CSV exports
- **Intelligent Matching**: AI-powered relevance scoring to find the best matching conditions
- **Quick Estimates**: Build estimates in seconds by searching and selecting conditions
- **Quantity Entry**: Easily adjust quantities and prices for each line item
- **CSV Import/Export**: Import EDGE data and export completed estimates
- **Real-time Cost Calculation**: See total costs update as you build your estimate
- **Local-First**: All data stored locally in SQLite for fast, offline access

### Upcoming Features (Phase 2+)
- AI Drawing Analysis with GPT-4 Vision
- Automatic quantity extraction from PDFs
- Coverage verification and gap detection
- Historical project comparison
- Direct EDGE software integration
- Multi-project management
- Unit price database management

## Tech Stack

### Backend
- **Node.js** with Express
- **SQLite** (better-sqlite3) for local database
- **CSV Parser** for EDGE data import
- **Multer** for file uploads

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **Axios** for API calls
- Modern, responsive UI

## Installation

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Quick Start

1. **Clone the repository**
   ```bash
   cd AI-Estimating-Assistant
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your settings (optional for basic usage)
   ```

4. **Initialize the database**
   ```bash
   cd backend
   npm run init-db
   cd ..
   ```

5. **Start the application**
   ```bash
   npm run dev
   ```

   This starts both the backend (port 3001) and frontend (port 5173).

6. **Open your browser**
   ```
   http://localhost:5173
   ```

## Usage Guide

### 1. Import EDGE Data

First, export your EDGE conditions to CSV format with these columns:
```csv
scope,category,code,item,unit,price,notes
```

Example:
```csv
TPO Roof,Preparation,TPO-001,Remove existing roofing,SQ,45.00,Includes disposal
TPO Roof,Installation,TPO-003,Install 60mil TPO membrane,SQ,185.00,Fully adhered system
```

**Steps:**
1. Click the "Import" tab
2. Download the CSV template (optional)
3. Upload your EDGE CSV export
4. Wait for import confirmation

### 2. Search for Conditions

**Smart Search Examples:**
- "TPO roof 2500 SF" - Finds all TPO roofing conditions
- "Concrete slab repair" - Finds concrete repair items
- "Plank full depth slab repair" - Specific repair type
- "Remove roofing" - General demolition

**How it works:**
- Extracts keywords from your query
- Searches across scope, category, item descriptions, and notes
- Scores results by relevance
- Shows most relevant conditions first

### 3. Build an Estimate

1. Search for conditions using the search bar
2. Click "Add to Estimate" for each item you need
3. Switch to the "Estimate" tab
4. Adjust quantities and prices as needed
5. Review the total cost
6. Export to CSV when ready

### 4. Export Estimate

1. On the Estimate tab, optionally enter a project name
2. Click "Export to CSV"
3. Open in Excel or import back to EDGE

## Project Structure

```
construction-estimator/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── database.js      # SQLite connection
│   │   │   ├── schema.js        # Database schema
│   │   │   └── init.js          # Database initialization
│   │   ├── routes/
│   │   │   ├── conditions.js    # Conditions CRUD
│   │   │   ├── estimates.js     # Estimates management
│   │   │   ├── import.js        # CSV import
│   │   │   └── search.js        # Smart search
│   │   ├── services/
│   │   │   ├── importService.js # CSV import logic
│   │   │   └── searchService.js # Search algorithm
│   │   └── server.js            # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── ConditionList.jsx
│   │   │   ├── EstimatePanel.jsx
│   │   │   └── ImportPanel.jsx
│   │   ├── utils/
│   │   │   └── api.js           # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── database/
│   └── estimator.db             # SQLite database (auto-created)
├── .env.example
├── README.md
└── package.json
```

## Database Schema

### Conditions Table
Stores line items from EDGE database.

| Column   | Type   | Description                              |
|----------|--------|------------------------------------------|
| id       | INT    | Primary key                              |
| scope    | TEXT   | Project scope (e.g., "TPO Roof")         |
| category | TEXT   | Category (e.g., "Installation")          |
| code     | TEXT   | Unique item code (e.g., "TPO-003")       |
| item     | TEXT   | Description                              |
| unit     | TEXT   | Unit of measure (SF, SQ, LF, etc.)       |
| price    | REAL   | Unit price                               |
| notes    | TEXT   | Additional notes                         |
| keywords | TEXT   | Searchable keywords (auto-generated)     |

### Projects Table
Stores estimate projects.

| Column      | Type   | Description                    |
|-------------|--------|--------------------------------|
| id          | INT    | Primary key                    |
| name        | TEXT   | Project name                   |
| description | TEXT   | Project description            |
| status      | TEXT   | Status (draft, completed, etc.)|
| total_cost  | REAL   | Total estimate cost            |

### Estimate Items Table
Links conditions to projects with quantities.

| Column        | Type   | Description                      |
|---------------|--------|----------------------------------|
| id            | INT    | Primary key                      |
| project_id    | INT    | Foreign key to projects          |
| condition_id  | INT    | Foreign key to conditions        |
| quantity      | REAL   | Quantity                         |
| custom_price  | REAL   | Custom price override (optional) |
| notes         | TEXT   | Item-specific notes              |

## API Endpoints

### Search
- `POST /api/search` - Search conditions
- `GET /api/search/scopes` - Get all scopes
- `GET /api/search/categories/:scope` - Get categories for scope
- `GET /api/search/suggestions/:scope` - Get all conditions for scope

### Conditions
- `GET /api/conditions` - List all conditions
- `GET /api/conditions/:id` - Get specific condition
- `POST /api/conditions` - Create condition
- `PUT /api/conditions/:id` - Update condition
- `DELETE /api/conditions/:id` - Delete condition

### Estimates
- `GET /api/estimates` - List all projects
- `GET /api/estimates/:id` - Get project with items
- `POST /api/estimates` - Create new project
- `POST /api/estimates/:id/items` - Add item to estimate
- `PUT /api/estimates/:projectId/items/:itemId` - Update item
- `DELETE /api/estimates/:projectId/items/:itemId` - Remove item
- `GET /api/estimates/:id/export` - Export to CSV

### Import
- `POST /api/import/csv` - Upload and import CSV
- `GET /api/import/history` - Get import history
- `GET /api/import/template` - Download CSV template

## Smart Search Algorithm

The search algorithm uses intelligent keyword matching with scoring:

1. **Query Parsing**: Extracts keywords and quantities from user input
2. **Token Matching**: Searches across scope, category, item, and keywords
3. **Relevance Scoring**:
   - Exact scope match: +3.0 points
   - Item description match: +2.0 points
   - Category match: +1.5 points
   - Keyword match: +1.0 points
   - Phrase matching bonus: +0.5 per additional token
   - Unit match bonus: +0.5
4. **Ranking**: Results sorted by score, highest first
5. **Filtering**: Minimum score threshold to remove irrelevant results

## Development

### Run Backend Only
```bash
cd backend
npm run dev
```

### Run Frontend Only
```bash
cd frontend
npm run dev
```

### Initialize/Reset Database
```bash
cd backend
npm run init-db
```

### Build for Production
```bash
npm run build
```

## Sample Data

The system comes with sample EDGE data including:
- TPO Roofing conditions (preparation, installation, finishing)
- Concrete work (saw cutting, removal, placement, finishing)
- Slab repair conditions

You can search for these immediately after initialization:
- "TPO roof"
- "Concrete repair"
- "Plank full depth slab repair"

## Troubleshooting

### Database Issues
If you encounter database errors, reinitialize:
```bash
cd backend
rm -f ../database/estimator.db
npm run init-db
```

### Port Conflicts
If ports 3001 or 5173 are in use, change them:
- Backend: Edit `.env` PORT variable
- Frontend: Edit `frontend/vite.config.js`

### Import Errors
Common CSV import issues:
- Ensure CSV has all required columns
- Check that codes are unique
- Verify prices are numeric (no $ symbol)
- Make sure units are standard abbreviations

## Future Roadmap

### Phase 2: AI Drawing Analysis
- Integrate GPT-4 Vision or Claude API
- Upload construction drawings (PDF/images)
- Extract quantities automatically
- Auto-populate estimates from drawings

### Phase 3: Advanced Features
- Coverage verification
- Missing items detection
- Historical project comparison
- Unit price database management
- Multi-project tracking
- Direct EDGE integration (.mdb file reading)
- Two-way EDGE sync

## Contributing

This is a private tool built for construction estimators. If you have feature requests or find bugs, please document them in the project issues.

## License

MIT License - See LICENSE file for details

## Support

For questions or issues:
1. Check this README
2. Review the API documentation
3. Check sample data and examples
4. Examine the codebase structure

## Acknowledgments

Built with:
- React & Vite for fast, modern frontend
- Express & SQLite for reliable backend
- Tailwind CSS for beautiful UI
- Better-sqlite3 for performant database operations

---

**Built for estimators, by understanding estimators' workflows.**
