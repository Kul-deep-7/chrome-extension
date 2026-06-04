# ⏱ Productivity Tracker

A full-stack MERN Chrome Extension that tracks time spent on websites and displays analytics on a clean dashboard.

**Tech Stack:** React + Vite · Express.js · MongoDB Atlas · Chart.js · Chrome Extension (Manifest V3)

---

## Project Structure

```
productivity-tracker/
├── extension/          Chrome Extension (Manifest V3, Vanilla JS)
├── backend/            Node.js + Express + MongoDB API
└── frontend/           React + Vite dashboard
```

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI in .env
npm run dev
```

Server runs at `http://localhost:5000`

**Environment variables (`backend/.env`):**
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/productivity-tracker?retryWrites=true&w=majority
```

---

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Dashboard runs at `http://localhost:5173`

**Environment variables (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 3. Chrome Extension

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer Mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `extension/` folder
5. The extension icon will appear in your toolbar

> Make sure the backend is running before installing the extension so data can be saved.

---

## API Reference

### `POST /api/usage`
Save a website usage entry.

**Request:**
```json
{ "website": "youtube.com", "duration": 300 }
```

**Response:**
```json
{ "success": true, "data": { "website": "youtube.com", "duration": 300, "date": "..." } }
```

---

### `GET /api/report`
Get today's aggregated report (top 5 sites + total time).

**Response:**
```json
{
  "success": true,
  "data": {
    "totalTime": 5000,
    "topSites": [
      { "website": "youtube.com", "duration": 2500 },
      { "website": "github.com", "duration": 1200 }
    ]
  }
}
```

---

## How It Works

```
[Tab Change]
     │
     ▼
background.js calculates duration for previous tab
     │
     ├──▶ POST /api/usage  (backend → MongoDB)
     │
     └──▶ chrome.storage.local  (for popup display)

[Popup opens]
     │
     ▼
Reads chrome.storage.local → displays today's top sites

[Dashboard opens]
     │
     ▼
GET /api/report → Chart.js bar chart + ranked list
```

---

## MongoDB Schema

```js
{
  website:    String,   // "github.com"
  duration:   Number,   // seconds
  date:       Date,     // auto-set to Date.now()
  createdAt:  Date,     // Mongoose timestamp
  updatedAt:  Date
}
```

---

## Features

- ✅ Tracks active tab time automatically
- ✅ Handles tab switches, URL changes, window focus changes
- ✅ Popup shows today's top 8 sites with formatted durations
- ✅ Dashboard shows total time, top site, and site count
- ✅ Bar chart (Chart.js) — Website vs Duration
- ✅ Ranked list with progress bars
- ✅ Auto-refreshes every 30 seconds
- ✅ Ignores internal Chrome pages (chrome://, about:, etc.)
- ✅ Resets storage daily

---

## Internship Talking Points

- **MongoDB Aggregation Pipeline** — `$match`, `$group`, `$sort`, `$project`
- **Chrome Extension MV3** — Service workers, `chrome.tabs`, `chrome.storage`
- **REST API design** — Clean controller/route/model separation
- **React with Chart.js** — Data visualization with cleanup on re-render
- **Environment-based config** — `.env` for both frontend and backend
