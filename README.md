# CSV Runner Dashboard

## 1. Project Overview

**Challenge:** Frontend Development Assignment - CSV Data Visualization Dashboard

**What I Built:** A web application that lets users upload CSV files containing running data, then displays interactive charts and statistics. The dashboard shows both overall team performance and individual runner analytics.

The app parses CSV files with columns for date, person name, and miles run. It validates the data, calculates metrics like totals and averages, and renders visualizations using Recharts.

## 2. Assumptions

I made the following decisions during development:

- **CSV Headers:** The file must have a header row with `date`, `person`, and `miles run` columns. Headers are matched case-insensitively, and `miles_run` also works.

- **Date Formats:** I support multiple formats since users might have different regional settings. The parser tries YYYY-MM-DD first, then MM/DD/YYYY, then DD/MM/YYYY.

- **Miles Values:** Only positive numbers are accepted. Zero or negative values get flagged as errors since they don't make sense for running data.

- **Empty Names:** Person names can't be empty or just whitespace. The validator trims names and rejects blanks.

- **File Size Limit:** I set a 5MB limit to keep the browser responsive. Larger files could slow down parsing and chart rendering.

- **Client-Side Only:** All processing happens in the browser. No data is sent to a server, and refreshing the page clears everything.

- **Single File Mode:** Uploading a new file replaces the old data. I didn't implement multi-file comparison to keep the scope manageable.

- **Browser Support:** I targeted modern browsers (Chrome, Firefox, Safari, Edge) with ES6+ support.

## 3. Prerequisites

You'll need:

- **Node.js 18.17.0 or higher**
  ```bash
  node --version
  ```

- **npm 9.0.0 or higher** (comes with Node.js)
  ```bash
  npm --version
  ```

No database or external API keys required. Everything runs locally in the browser.

## 4. Setup

### Install Dependencies

```bash
cd csv-runner-dashboard
npm install
```

### Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

The `.env.example` contains:

```env
NEXT_PUBLIC_APP_NAME=CSV Runner Dashboard
NEXT_PUBLIC_MAX_FILE_SIZE=5242880
NEXT_PUBLIC_ANALYTICS_ID=
```

- `NEXT_PUBLIC_APP_NAME` - Application display name
- `NEXT_PUBLIC_MAX_FILE_SIZE` - Max upload size in bytes (5MB default)
- `NEXT_PUBLIC_ANALYTICS_ID` - Optional, leave empty if not using analytics

### Seed Data

No seeding needed. I included test files in the `public/` folder:

- `sample-data.csv` - 30 valid entries across 3 runners
- `invalid-headers.csv` - Missing the miles column
- `invalid-data.csv` - Has bad dates, empty names, negative miles

## 5. Run & Verify

### Start the Dev Server

```bash
npm run dev
```

Open http://localhost:3000

### Build for Production

```bash
npm run build
npm start
```

### Verification Steps

**Test 1: Valid Upload**
1. Open the app at localhost:3000
2. Drag `public/sample-data.csv` onto the upload area (or click to browse)
3. You should see:
   - Green success banner with filename
   - 4 metric cards (Total Miles, Average, Runners, Date Range)
   - 4 charts under "Overall Stats" tab
   - "Personal Stats" tab with runner dropdown

**Test 2: Invalid Headers**
1. Upload `public/invalid-headers.csv`
2. You should see an error message: "Missing required column: miles run"

**Test 3: Invalid Data**
1. Upload `public/invalid-data.csv`
2. You should see:
   - Some valid rows load successfully
   - Error panel showing specific row numbers with issues
   - Messages like "Row 3: Invalid date format"

**Test 4: Personal Stats**
1. Upload `sample-data.csv`
2. Click "Personal Stats" tab
3. Select "John Doe" from dropdown
4. Charts should update to show only John's data
5. Metrics show comparison to group average

**Test 5: Responsive Layout**
1. Open browser DevTools (F12)
2. Toggle device toolbar
3. Check iPhone SE (375px) - single column layout
4. Check iPad (768px) - 2 column charts
5. Check Desktop (1280px) - full 2x2 grid

## 6. Features & Limitations

### What Works

- Drag-and-drop CSV upload with visual feedback
- Header validation (case-insensitive matching)
- Row-by-row data validation with line numbers
- Multiple date format support
- Four chart types: cumulative line, daily bar, distribution, trend with moving averages
- Per-person filtering with dropdown
- Responsive design from mobile to desktop
- Keyboard navigation for all interactive elements
- Screen reader labels on charts and forms

### Known Gaps

- Data doesn't persist after page refresh
- No export functionality
- No dark mode (light theme only)
- Performance may degrade with 10,000+ rows
- Can't compare multiple files side by side

### Future Improvements

If I had more time, I'd add:

- LocalStorage or IndexedDB to save uploaded data
- CSV export with current filters applied
- Dark mode toggle
- Date range picker to filter the data
- Virtual scrolling for large datasets

## 7. Notes on Architecture

### Folder Structure

```
src/
├── app/
│   ├── page.tsx          # Main dashboard, state management
│   ├── layout.tsx        # Root layout with fonts
│   └── globals.css       # Tailwind + custom utilities
├── components/
│   ├── ui/               # shadcn/ui primitives (button, card, tabs, select)
│   ├── charts/           # LineChart, BarChart, StatCard wrappers
│   ├── dashboard/        # UploadSection, MetricsPanel, OverallCharts, PersonalCharts
│   └── layout/           # Header, Footer
├── lib/
│   ├── csvParser.ts      # Papa Parse wrapper with validation
│   ├── validators.ts     # Date, miles, header validation functions
│   ├── calculations.ts   # Metrics and chart data transformations
│   └── utils.ts          # cn() helper for classnames
└── types/
    └── index.ts          # TypeScript interfaces
```

### Key Components

| Component | Responsibility |
|-----------|---------------|
| `page.tsx` | Holds state (data, errors, selectedPerson), orchestrates child components |
| `UploadSection` | File input, drag-drop handlers, type/size validation |
| `csvParser.ts` | Parses CSV with Papa Parse, validates each row, returns data + errors |
| `calculations.ts` | Computes totals, averages, cumulative sums, moving averages |
| `MetricsPanel` | Renders StatCard grid with calculated metrics |
| `OverallCharts` | Renders 4 charts for all runners |
| `PersonalCharts` | Renders charts filtered to selected person |

### Data Flow

```
User drops file
    → UploadSection checks file type and size
    → csvParser parses with Papa Parse
    → validators check each row
    → page.tsx stores in useState
    → calculations compute metrics (cached with useMemo)
    → components render with new data
```

### State Approach

I used React's built-in hooks instead of Redux or Zustand because:

- The state is localized to one page
- Data flows in one direction (file → parse → calculate → render)
- useMemo handles expensive recalculations
- useCallback keeps function references stable

## 8. Accessibility & UI

### Accessibility Features

**Keyboard Navigation:**
- Tab moves through upload area, tabs, dropdown, buttons
- Enter/Space activates buttons and selects
- Visible focus rings on all interactive elements

**Screen Readers:**
- Upload area has descriptive aria-label
- Charts have role="img" with aria-label describing the data
- Error messages linked via aria-describedby
- Stat cards use semantic headings

**Color Contrast:**
- Body text on white: 7:1 ratio
- Buttons and links: 4.5:1 minimum
- Error text on red background: 4.5:1

### UI Decisions

**Typography:**
- Geist Sans for headings and body
- Bold weights for titles, regular for content
- Tabular numbers for data alignment

**Spacing:**
- 8px base unit
- Cards have 24px padding
- Sections separated by 32px

**Colors:**
- Primary: Indigo for actions and highlights
- Success: Emerald for positive states
- Error: Rose for validation messages
- Neutral: Slate for text and borders
