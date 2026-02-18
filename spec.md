# GeoMapApp — Full Program Specification

## Project Overview

A Next.js web application for high school geography students. It has two core modules: a **Map Editor** (a Google My Maps–style tool for creating and annotating maps) and a **Quiz Mode** (a click-to-place geography quiz with spaced repetition). Firebase is used for authentication, data storage, and hosting.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Map Library | Leaflet (via react-leaflet) |
| Icons | Maki icons (via @mapbox/maki or bundled SVGs) |
| Styling | Tailwind CSS |
| Database | Firestore |
| File Storage | Firebase Storage |
| Auth | Firebase Auth (admin only) |
| Hosting | Firebase App Hosting |
| GeoJSON | Bundled Canada provinces + bodies of water |

---

## Authentication & Student Codes

### Admin
- One Firebase Auth account (email/password)
- Protected `/admin` route — redirect to login if not authenticated
- All other routes are unprotected

### Students
- No Firebase Auth. Students identify via a **6-character code**: 3 uppercase letters + 3 digits (e.g. `MAP738`)
- On first visit a student enters their code. It is validated against the `students` Firestore collection
- Valid code → store in `localStorage` as `studentCode`
- On subsequent visits the code is read from `localStorage` and auto-submitted silently
- If the code is invalid, show an error message. No registration flow — admin creates all accounts
- Codes are stored in plain text in Firestore

### Student Firestore Document (`/students/{code}`)
```
{
  code: "MAP738",
  displayName: "Jane Smith",
  createdAt: timestamp,
  quizResults: [
    {
      quizId: "canada-geo-v1",
      score: 20,
      total: 23,
      completedAt: timestamp
    }
    // only most recent result per quiz is kept
  ]
}
```

---

## Screens & Navigation

### Landing / Home Screen (`/`)
- Shown after code is validated
- Displays: **"Hi, [displayName]"**
- **Row 1:** "New Map" button | "Canada Geography Quiz" button
- **Row 2:** Grid of the student's saved maps (max 10), each card showing map name, last edited date, with **Edit** and **Delete** actions
- If 10 maps exist, "New Map" is disabled with a tooltip: "You've reached the 10 map limit. Delete a map to create a new one."

### Map Editor (`/map/[mapId]`)
- Full-screen Leaflet map
- Left sidebar for layer management
- Top toolbar for drawing tools
- See full details in Map Editor section below

### Quiz (`/quiz/[quizId]`)
- Full-screen Leaflet map, no editor UI
- Quiz panel overlaid (top or side)
- See full details in Quiz section below

### Admin (`/admin`)
- Protected. Login page at `/admin/login`
- Dashboard showing student list
- See full details in Admin section below

---

## Map Editor

### Layout
- **Full-screen Leaflet map** (OpenStreetMap tiles, free)
- **Left sidebar** (collapsible, ~280px): Layer panel
- **Top toolbar**: Drawing tools + Search bar
- **Floating action buttons**: as needed

### Top Toolbar (left to right)
1. Search bar (geocoding — use Nominatim, free/no key required)
2. Add Marker button (opens modal)
3. Draw Polygon button (toggle mode)
4. Hand/pan tool (default)

### Search Bar Behaviour
- On submit, geocode query via Nominatim API
- Fly map to result
- Show an **info card popup** on the map at the result location containing:
  - Place name
  - Brief description if available
  - **"Add Point"** button — clicking this pre-fills the Add Marker modal with the location name and coordinates, then opens it

### Add Marker Modal
Fields:
- Name (text, required)
- Notes (textarea, optional)
- Color (color picker, ~8 preset colors)
- Icon (scrollable grid of Maki icons — categories: nature, urban, infrastructure, resources, transport, education, government)
- Layer (dropdown of existing layers, default = first layer or "Default")

On save → marker added to Firestore and rendered on map.

### Marker Icons
Use Maki SVG icons. Suggested set to include:

**Nature:** `mountain`, `park`, `forest`, `water`, `volcano`, `glacier`
**Urban:** `city`, `town`, `building`, `commercial`, `residential`
**Resources:** `oil-well`, `mine`, `farm`, `logging`, `fuel`, `power`
**Infrastructure:** `dam`, `airport`, `harbor`, `bridge`, `road`, `rail`
**Education/Gov:** `school`, `college`, `government`, `embassy`, `police`
**Other:** `star`, `marker`, `pin`, `circle`, `flag`, `heart`

Markers render as colored SVG pins using the selected color + icon.

### Draw Polygon Tool
- Click-to-place vertices (click to add each vertex)
- Visual preview line as cursor moves
- Double-click or click first vertex to close polygon
- After closing → opens **Polygon Properties Modal**:
  - Name (text, required)
  - Notes (textarea, optional)
  - Fill color (color picker)
  - Border color (color picker)
  - Fill opacity (slider 0–100%)
  - Layer (dropdown)

### Layer Panel (Left Sidebar)
- Header: "Layers" + "Add Layer" button
- Each layer item:
  - Visibility toggle (eye icon)
  - Layer name (click to rename inline)
  - Kebab menu → Rename | Delete
  - Expand arrow → shows list of features (markers + polygons) in that layer
- **Add Layer** options:
  - "Blank Layer" → prompts for name, creates empty layer
  - "Import CSV" → opens file picker, parses lat/lng columns, creates layer from data
  - "Import KML" → opens file picker, parses KML, creates layer

### CSV Import
- Detect columns named `lat`/`latitude` and `lng`/`lon`/`longitude` (case-insensitive)
- Each row becomes a marker. Use a `name` or `title` column if present
- Layer name defaults to the filename
- Show a preview count: "Found 12 points — Import?"

### KML Import
- Parse using a lightweight KML parser (e.g. `@tmcw/togeojson`)
- Extract placemarks as markers, polygons as polygons
- Layer name defaults to the KML document name or filename

### Data Persistence (Firestore)

Map document: `/maps/{mapId}`
```
{
  studentCode: "MAP738",
  name: "My Map",
  createdAt: timestamp,
  updatedAt: timestamp,
  layers: [
    {
      id: "layer-uuid",
      name: "Layer 1",
      visible: true
    }
  ]
}
```

Features: `/maps/{mapId}/features/{featureId}`
```
{
  layerId: "layer-uuid",
  type: "marker" | "polygon",
  name: "Ottawa",
  notes: "Capital city",
  color: "#e63946",
  icon: "city",           // markers only
  coordinates: [45.42, -75.69],  // markers: [lat, lng]
  // polygons:
  vertices: [[lat,lng], ...],
  fillColor: "#e63946",
  borderColor: "#1d3557",
  fillOpacity: 0.4
}
```

---

## Quiz Mode

### Quiz Definition (Hard-coded)

Quiz ID: `canada-geo-v1`  
Title: Canada Geography

All 23 items with types and tolerance:

| Item | Type | Tolerance |
|---|---|---|
| Pacific Ocean | polygon (GeoJSON) | click inside polygon |
| Atlantic Ocean | polygon (GeoJSON) | click inside polygon |
| Arctic Ocean | polygon (GeoJSON) | click inside polygon |
| Hudson Bay | polygon (GeoJSON) | click inside polygon |
| Lake Superior | polygon (GeoJSON) | click inside polygon |
| Lake Michigan | polygon (GeoJSON) | click inside polygon |
| Lake Huron | polygon (GeoJSON) | click inside polygon |
| Lake Erie | polygon (GeoJSON) | click inside polygon |
| Lake Ontario | polygon (GeoJSON) | click inside polygon |
| St. Lawrence River | polyline buffer (GeoJSON) | 50 km from river centre |
| Mackenzie River | polyline buffer (GeoJSON) | 75 km from river centre |
| Fraser River | polyline buffer (GeoJSON) | 50 km from river centre |
| Red River | polyline buffer (GeoJSON) | 50 km from river centre |
| BC | polygon (province GeoJSON) | click inside province |
| AB | polygon (province GeoJSON) | click inside province |
| SK | polygon (province GeoJSON) | click inside province |
| MB | polygon (province GeoJSON) | click inside province |
| ON | polygon (province GeoJSON) | click inside province |
| QC | polygon (province GeoJSON) | click inside province |
| NB | polygon (province GeoJSON) | click inside province |
| NS | polygon (province GeoJSON) | click inside province |
| PEI | polygon (province GeoJSON) | click inside polygon |
| NL | polygon (province GeoJSON) | click inside province |
| YT | polygon (province GeoJSON) | click inside province |
| NT | polygon (province GeoJSON) | click inside province |
| NU | polygon (province GeoJSON) | click inside province |
| Victoria | point | 40 km radius |
| Edmonton | point | 40 km radius |
| Regina | point | 40 km radius |
| Winnipeg | point | 40 km radius |
| Toronto | point | 40 km radius |
| Quebec City | point | 40 km radius |
| Fredericton | point | 40 km radius |
| Halifax | point | 40 km radius |
| Charlottetown | point | 40 km radius |
| St. John's | point | 40 km radius |
| Whitehorse | point | 40 km radius |
| Yellowknife | point | 40 km radius |
| Iqaluit | point | 40 km radius |
| Ottawa | point | 40 km radius |

> Note: The quiz has ~40 items total (provinces + capitals listed separately). Adjust if desired.

### GeoJSON Data Sources
- Province/territory boundaries: [Statistics Canada boundary files](https://www12.statcan.gc.ca/census-recensement/2021/geo/sip-pis/boundary-limites/index2021-eng.cfm) — simplify with mapshaper for web performance
- Bodies of water: Natural Earth or OpenStreetMap extracts
- Bundle all as static JSON files in `/public/geodata/`

### Spaced Repetition Algorithm

Each item has a **score** (float, 0.0–1.0), stored per student per quiz in Firestore:

```
/students/{code}/quizProgress/{quizId}
{
  itemScores: {
    "pacific-ocean": 0.85,
    "ontario": 0.2,
    ...
  },
  seenItems: ["pacific-ocean", "ontario"],  // items introduced so far
  completedItems: ["pacific-ocean"],         // correctly placed at least once
  sessionStartedAt: timestamp
}
```

**Session initialisation:**
1. Load existing `quizProgress` or create fresh if none
2. Start with 4 items drawn from the full list (randomly)
3. Unintroduced items are added gradually (see below)

**Item selection each round:**
- Selection pool = all introduced items not yet in `completedItems`
- Each item's probability weight = `1 - itemScore` (lower score = more likely to appear)
- Normalise weights and pick randomly
- After answering correctly: `itemScore = itemScore * 0.5 + 0.5` (moves toward 1.0)
- After answering incorrectly: `itemScore = itemScore * 0.6` (moves toward 0.0)

**Introducing new items:**
- After every 3 correct answers, if there are unintroduced items, add 1 new item to the pool
- New items start with score = 0.0

**Quiz end condition:**
- Quiz ends when all items appear in `completedItems` (correctly placed at least once)
- Show end screen with final score

### Quiz UI

**Map:**
- Full-screen Leaflet, centred on Canada, zoom locked to a reasonable range
- Province GeoJSON rendered as subtle outlines (no fill, light grey border) for geographic reference
- No markers, no other overlays by default

**Quiz Panel (top overlay bar):**
- Current question: **"Click on: [Item Name]"**
- Progress: "12 / 40 located"
- Score this session: "Score: 17 correct, 4 incorrect"

**On click:**
1. Evaluate correctness (point-in-polygon check for polygons, Haversine distance for point targets and river buffers)
2. If correct:
   - Green flash overlay on map
   - Popup at clicked location: ✅ "Correct! [Item Name]"
   - For point targets, also show how close: "You were 12 km away"
   - Auto-advance after 1.5 seconds
3. If incorrect:
   - Red flash overlay
   - Popup: ❌ "Incorrect — that was [Region They Clicked]. [Item Name] is highlighted here."
   - Highlight the correct answer on the map (fill the correct polygon or drop a pin)
   - Auto-advance after 3 seconds
4. After advancing, highlight fades and next question appears

**End Screen (replaces quiz panel):**
- "Quiz Complete! 🎉"
- Final score: "You correctly placed 38/40 locations"
- Percentage
- "Try Again" button (resets session, keeps item scores for spaced repetition weighting)
- "Back to Home" button

**Score saving:**  
On quiz completion, write to `/students/{code}/quizResults` (most recent only, overwrite previous for this quizId).

---

## Admin Panel

### Login (`/admin/login`)
- Email + password form
- Firebase Auth sign-in
- Redirect to `/admin` on success

### Admin Dashboard (`/admin`)

**Header:** "GeoMapApp Admin" + Sign Out button

**Student List:**
- Table columns: Display Name | Code | Maps Created | Last Quiz Score | Date | Actions
- Actions per row: View Details | Delete
- "Add Student" button (top right)

**Add Student Modal:**
- Display Name (text input)
- Code: auto-generated (3 letters + 3 digits), shown read-only with a "Regenerate" button
- Confirm + Save → writes to `/students/{code}`

**Delete Student:**
- Confirmation dialog: "Delete [Name]? This will remove all their maps and quiz data."
- Deletes `/students/{code}`, all `/maps` where `studentCode == code`, and quiz progress

**Student Detail View (modal or slide-over panel):**
- Student name + code
- **Quiz Results section:** Most recent score for each quiz they've attempted (quiz name, score, date)
- **Maps section:** List of their maps (name, last edited, feature count) — read-only, no editing from admin

---

## File & Folder Structure

```
/
├── app/
│   ├── page.tsx                  # Home screen (code entry or student home)
│   ├── map/[mapId]/page.tsx      # Map editor
│   ├── quiz/[quizId]/page.tsx    # Quiz mode
│   └── admin/
│       ├── page.tsx              # Admin dashboard
│       └── login/page.tsx        # Admin login
├── components/
│   ├── map/
│   │   ├── MapEditor.tsx
│   │   ├── LayerPanel.tsx
│   │   ├── AddMarkerModal.tsx
│   │   ├── PolygonModal.tsx
│   │   ├── SearchBar.tsx
│   │   └── IconPicker.tsx
│   ├── quiz/
│   │   ├── QuizMap.tsx
│   │   ├── QuizPanel.tsx
│   │   └── QuizEndScreen.tsx
│   └── admin/
│       ├── StudentList.tsx
│       ├── AddStudentModal.tsx
│       └── StudentDetail.tsx
├── lib/
│   ├── firebase.ts               # Firebase init
│   ├── firestore.ts              # Firestore helpers
│   ├── quiz/
│   │   ├── canada-geo-v1.ts      # Quiz item definitions
│   │   ├── scoring.ts            # Spaced repetition logic
│   │   └── evaluate.ts           # Point-in-polygon, Haversine
│   └── geocode.ts                # Nominatim wrapper
├── public/
│   └── geodata/
│       ├── canada-provinces.geojson
│       ├── canada-bodies-of-water.geojson
│       └── canada-rivers.geojson
└── styles/
    └── globals.css
```

---

## Firestore Security Rules (simplified)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Admin only
    match /admin/{doc} {
      allow read, write: if request.auth != null;
    }

    // Students — open read/write (no personal data, codes are the only identifier)
    match /students/{code} {
      allow read, write: if true;
    }
    match /students/{code}/{subcollection}/{doc} {
      allow read, write: if true;
    }

    // Maps — open read/write
    match /maps/{mapId} {
      allow read, write: if true;
    }
    match /maps/{mapId}/features/{featureId} {
      allow read, write: if true;
    }
  }
}
```

---

## Key Third-Party Libraries

| Library | Purpose |
|---|---|
| `react-leaflet` | Map rendering |
| `leaflet` | Underlying map engine |
| `@tmcw/togeojson` | KML → GeoJSON conversion |
| `papaparse` | CSV parsing |
| `@turf/turf` | Point-in-polygon, Haversine distance, buffer |
| `firebase` | Firestore, Auth, Storage |
| `uuid` | Generating layer/feature IDs |

---

## Out of Scope (for now)
- Student-created quizzes
- Quiz timer
- Mid-quiz progress saving
- Sharing maps between students
- Collaborative editing
- Map export