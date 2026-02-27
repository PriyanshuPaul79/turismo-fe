# 🌏 Turismo — Indian Tourism Web Application

> A production-level web application to help users discover destinations, events, and personalised travel plans across India.

---

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [How to Run Locally](#how-to-run-locally)
- [Module Roadmap](#module-roadmap)
- [Contributing Guide](#contributing-guide)

---

## Project Overview

**Turismo** is a full-stack Indian tourism platform that provides:
- **Destination Discovery** — Browse and search destinations across India with rich media, maps, and reviews
- **Event Discovery** — Discover cultural events, festivals, and local happenings (hybrid: public API + scraping + user-generated)
- **AI Travel Recommendations** — Personalised itinerary suggestions based on user preferences and history
- **Real-time Itinerary Planner** — Drag-and-drop trip builder with budget tracking and collaboration
- **Review & Rating System** — Community-driven reviews with verified purchase badges
- **Booking Integrations** — Deep links and direct integrations with booking providers
- **Admin Dashboard** — Content management and analytics for platform administrators
- **Notification System** — Real-time push, email, and SMS notifications

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS |
| **Backend** | Node.js 20, Express 5 |
| **Database** | MongoDB (Atlas) |
| **Authentication** | JWT + OAuth 2.0 (Google, Facebook) |
| **Search** | MongoDB Atlas Search (Elasticsearch-compatible) |
| **Cloud / CDN** | AWS S3 + CloudFront / Firebase Storage |
| **Caching** | Redis |
| **Containerisation** | Docker + Docker Compose |
| **CI/CD** | GitHub Actions |

---

## Folder Structure

```
turismo-fe/                     # Repository root (frontend-first monorepo)
├── src/                        # React frontend source
│   ├── components/             # Reusable UI components
│   │   └── ui/                 # Primitive design-system components
│   ├── pages/                  # Route-level page components
│   │   ├── homepage/
│   │   ├── explore/
│   │   ├── destination-detail/
│   │   ├── events/
│   │   ├── itinerary-builder/
│   │   └── dashboard/
│   ├── hooks/                  # Custom React hooks
│   ├── utils/                  # Pure utility functions
│   └── styles/                 # Global CSS / Tailwind entry points
├── public/                     # Static assets served as-is
├── backend/                    # Node.js / Express API
│   ├── src/
│   │   ├── config/             # DB, env, and service configuration
│   │   ├── controllers/        # Route controller functions
│   │   ├── middleware/         # Express middleware (auth, error, rate-limit)
│   │   ├── models/             # Mongoose ODM models
│   │   ├── routes/             # Express routers (grouped by domain)
│   │   ├── services/           # Business logic / external service clients
│   │   └── utils/              # Shared backend utilities
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── shared/                     # Types and utilities shared across layers
│   └── constants.js
├── docs/                       # Architecture and design documents
│   ├── ARCHITECTURE.md
│   └── MODULES.md
├── docker-compose.yml          # Local multi-service dev environment
├── Dockerfile                  # Frontend production image
├── .env.example                # Frontend environment variable template
├── package.json                # Frontend dependencies
├── vite.config.js              # Vite bundler configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── README.md
```

---

## How to Run Locally

### Prerequisites
- **Node.js** ≥ 20
- **npm** ≥ 10 (or pnpm / yarn)
- **MongoDB** running locally or a MongoDB Atlas connection string
- **Docker** (optional — for the full stack via `docker-compose`)

---

### 1. Frontend (React / Vite)

```bash
# From repository root
npm install
cp .env.example .env.local   # Fill in your values
npm run dev                   # Starts on http://localhost:5173
```

### 2. Backend (Node.js / Express)

```bash
cd backend
npm install
cp .env.example .env          # Fill in your values
npm run dev                   # Starts on http://localhost:4000
```

### 3. Full Stack via Docker Compose

```bash
# From repository root
cp .env.example .env.local
cp backend/.env.example backend/.env
docker-compose up --build
```

Services:
| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4000 |
| MongoDB | mongodb://localhost:27017 |

---

## Module Roadmap

See [`docs/MODULES.md`](docs/MODULES.md) for the full module breakdown.

| # | Module | Status |
|---|---|---|
| 1 | User Authentication & Profiles | 🔲 Planned |
| 2 | Destination Discovery | 🔲 Planned |
| 3 | Event Discovery System | 🔲 Planned |
| 4 | AI Travel Recommendations | 🔲 Planned |
| 5 | Real-time Itinerary Planner | 🔲 Planned |
| 6 | Review & Rating System | 🔲 Planned |
| 7 | Booking Integrations | 🔲 Planned |
| 8 | Admin Dashboard | 🔲 Planned |
| 9 | Analytics & Tracking | 🔲 Planned |
| 10 | Notification System | 🔲 Planned |
| 11 | Location-based Personalisation | 🔲 Planned |

---

## Contributing Guide

We welcome contributions! Please follow the guidelines below to keep the codebase consistent and maintainable.

### Branch Strategy

```
main              ← production-ready code
develop           ← integration branch
feature/<name>    ← new features
fix/<name>        ← bug fixes
docs/<name>       ← documentation changes
chore/<name>      ← tooling / config updates
```

### Commit Convention (Conventional Commits)

```
feat: add itinerary drag-and-drop
fix: correct event date timezone handling
docs: update architecture diagram
chore: upgrade vite to 5.1
```

### Pull Request Checklist

- [ ] Branch is up to date with `develop`
- [ ] Tests pass locally
- [ ] No `console.log` left in production code
- [ ] Environment variables documented in `.env.example`
- [ ] PR description explains **what** and **why**

### Code Style

- **Frontend:** ESLint + Prettier (config at root)
- **Backend:** ESLint (config in `backend/`)
- **Naming:** camelCase for variables/functions, PascalCase for React components, kebab-case for file names

---

## License

MIT © Turismo Contributors
