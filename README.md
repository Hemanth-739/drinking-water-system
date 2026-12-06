# Drinking Water Quality Improvement System (DWQIS)

Full-stack MERN application built for the Community Service Project (**Drinking Water Quality System**).

## Tech Stack
- **Frontend (`frontend/`)**: React 19, Vite, HTML, CSS, Tailwind CSS, JavaScript (`.jsx` / `.js`)
- **Backend (`backend/`)**: Node.js, Express, JWT Authentication, Multer (photo evidence uploads)
- **Database**: MongoDB (`mongoose`)

## Features
- **Public Portal & Sample ID Lookup**: Live community water source status, supply timings, active advisories, and Sample ID / Source ID lookup.
- **Citizen Sign Up & Sign In**: Dedicated registration and login for residents (`role: user`).
- **Citizen Complaint & Sample Submission**: Submit complaints by category with optional pH, TDS, turbidity readings and photo evidence; generates a unique Sample ID (`WS-2026-XXX`) and confirmation receipt.
- **Admin Console**:
  - Analytics overview (open/resolved complaints, average resolution time, quality screening status).
  - Complaint queue management (update status, priority, assign maintenance teams, record verified lab measurements, sync readings to water sources, export CSV).
  - Drinking water supply & sources CRUD (control supply status, timings, daily capacity, latest readings, and publish supply advisories).
  - Registered citizens & notification logs.

## Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `backend/.env`).

### 2. Start the Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npm run dev
```

### 3. Start the Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts (Seeded Automatically)
- **Admin**: `admin@dwqis.in` / `Admin@123`
- **Citizen**: `ravi@village.in` / `User@123`
"# water-system" 
