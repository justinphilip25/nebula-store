# Nebula Store

A rich, Play Store–style app marketplace: **React + Vite** front end, **FastAPI + SQLite** back end. 33 fictional apps across 10 categories with a hand-crafted design system, dark/light themes, animated installs, reviews, wishlists and a personal library.

![Stack](https://img.shields.io/badge/React-18-61DAFB) ![Vite](https://img.shields.io/badge/Vite-6-646CFF) ![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688) ![SQLite](https://img.shields.io/badge/SQLite-3-003B57)

## Features

- **Discovery home** — auto-playing hero carousel, category rail, trending shelf, top charts, new releases, editors' choice and hidden gems.
- **Rich app detail** — gradient hero, simulated install progress, screenshot gallery (rendered as phone mockups), highlights, app info, data-safety notes, release history and similar apps.
- **Ratings & reviews** — rating distribution, star picker, publishing to the API, helpful votes.
- **Search** — command palette (`Ctrl/⌘ + K`), live debounced results, category filters, sorting, recent/popular terms.
- **Categories** — per-category hero with top-rated spotlight, curated picks and sortable grid.
- **My apps** — installed library with storage meter, update cards, open/uninstall.
- **Wishlist** — save apps, remove them, install later.
- **Polish** — framer-motion page/section transitions, glassmorphism, aurora ambience, skeleton loaders, toast notifications, fully responsive with mobile bottom nav.
- **Themes** — persisted dark/light mode.
- **Backend** — seeded SQLite catalog, installs/wishlist state, reviews with live rating recalculation, search, CORS, SPA static serving for production.

## Project structure

```
nebula-store/
├── backend/
│   ├── main.py          # FastAPI app, routes, SQLite access
│   ├── seed.py          # catalog + categories
│   ├── requirements.txt
│   └── nebula.db        # created on first run
└── frontend/
    ├── src/
    │   ├── components/  # shell, cards, shelves, hero, palette…
    │   ├── pages/       # Home, Category, Search, AppDetail, Library, Wishlist
    │   ├── context/     # theme, installs, wishlist, toasts
    │   └── lib/         # API client, types, hooks, utils
    ├── tailwind.config.js
    └── vite.config.ts   # proxies /api → :8000
```

## Run it

### 1. Backend

```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies `/api` to port 8000.

### Production build

```bash
cd frontend
npm run build
```

Then restart the backend — it detects `frontend/dist` and serves the SPA at http://127.0.0.1:8000.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/bootstrap` | Home payload: hero, categories, charts, shelves, stats |
| GET | `/api/apps?q=&category=&sort=&limit=` | Search / browse (`rating`, `downloads`, `newest`, `name`) |
| GET | `/api/apps/{slug}` | Detail + reviews + similar |
| POST | `/api/apps/{slug}/install` | `{ "installed": true }` |
| POST | `/api/apps/{slug}/wishlist` | Toggle wishlist |
| POST | `/api/apps/{slug}/reviews` | `{ author, rating, text }` |
| GET | `/api/library` | Installed apps |
| GET | `/api/wishlist` | Saved apps |
| GET | `/api/categories` | Categories with counts |
| GET | `/api/stats` | Store totals |

## Notes

Everything is local and fictional — no external APIs or images. App artwork is generated from per-app gradients and emoji, so the store stays fast and offline-friendly. Delete `backend/nebula.db` to reseed from scratch.
