# MVP Plan: EV Diagnostics Platform

## Description
A React + Node.js web app that displays electric vehicle health metrics, diagnostic trouble codes, and AI-driven product recommendations in a clean dashboard.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Vehicle profile management — add/select EVs by make, model, year, and VIN
2. Live diagnostics panel — battery state-of-health, range estimate, motor temp, and DTC fault codes with plain-English explanations
3. Product recommendation engine — suggests parts/accessories/services based on active diagnostic codes
4. Metrics history chart — visualizes battery capacity and range trends over time
5. Severity triage — color-coded fault severity (critical / warning / info) with recommended action per code

## Pages
- Dashboard
- Diagnostics
- Recommendations
- Vehicle Profile

## API Endpoints
- GET /api/vehicles
- POST /api/vehicles
- GET /api/vehicles/:id
- GET /api/vehicles/:id/diagnostics
- POST /api/vehicles/:id/diagnostics
- GET /api/vehicles/:id/diagnostics/history
- GET /api/vehicles/:id/recommendations

## Data Models
### Vehicle
Fields: id, vin, make, model, year, batteryCapacityKwh, createdAt

### DiagnosticReading
Fields: id, vehicleId, dtcCode, description, severity, batteryStateOfHealth, estimatedRangeKm, motorTempC, recordedAt

### ProductRecommendation
Fields: id, vehicleId, dtcCode, productName, category, reason, affiliateUrl, createdAt
