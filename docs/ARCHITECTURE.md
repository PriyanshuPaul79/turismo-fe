# 🏗️ Turismo — Architecture Document

## Table of Contents
1. [System Design Overview](#1-system-design-overview)
2. [Component Diagram](#2-component-diagram)
3. [Data Flow](#3-data-flow)
4. [Microservices vs Monolith Decision](#4-microservices-vs-monolith-decision)
5. [Database Design](#5-database-design)
6. [API Design](#6-api-design)
7. [Authentication Strategy](#7-authentication-strategy)
8. [Caching Strategy](#8-caching-strategy)
9. [Search Strategy](#9-search-strategy)
10. [CDN & Media Handling](#10-cdn--media-handling)
11. [Scalability Considerations](#11-scalability-considerations)

---

## 1. System Design Overview

Turismo follows a **modular monolith** architecture for the initial launch, with clear internal boundaries that allow seamless extraction into microservices as traffic grows.

```
┌─────────────────────────────────────────────────┐
│                   CLIENT LAYER                  │
│   React SPA (Vite)  ←→  CDN (CloudFront/Vercel) │
└────────────────────┬────────────────────────────┘
                     │ HTTPS / REST
┌────────────────────▼────────────────────────────┐
│              API GATEWAY / REVERSE PROXY        │
│               (Nginx / AWS API GW)              │
└────────────────────┬────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────┐
│            EXPRESS BACKEND (Node.js)            │
│  ┌──────────┐ ┌──────────┐ ┌─────────────────┐  │
│  │  Auth    │ │Destinations│ │  Events/Search  │  │
│  │ Module  │ │  Module  │ │    Module       │  │
│  └──────────┘ └──────────┘ └─────────────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌─────────────────┐  │
│  │Itinerary │ │  Reviews │ │  Notifications  │  │
│  │  Module  │ │  Module  │ │    Module       │  │
│  └──────────┘ └──────────┘ └─────────────────┘  │
└────────┬──────────────┬──────────────────────────┘
         │              │
┌────────▼────┐  ┌──────▼──────┐
│  MongoDB    │  │   Redis      │
│  (Atlas)    │  │  (Cache)     │
└─────────────┘  └─────────────┘
```

---

## 2. Component Diagram

### Frontend Components

```
src/
├── components/
│   ├── ui/              ← Primitive: Button, Input, Card, Badge, Modal
│   ├── AppIcon.jsx      ← Icon abstraction
│   ├── AppImage.jsx     ← Image with lazy loading + fallback
│   ├── ErrorBoundary.jsx
│   └── ScrollToTop.jsx
├── pages/
│   ├── homepage/        ← Landing page with hero, trending, events
│   ├── explore/         ← Search + filter destinations & events
│   ├── destination-detail/ ← Full destination page with map, reviews
│   ├── events/          ← Event listings and calendar
│   ├── itinerary-builder/ ← Drag-and-drop planner
│   └── dashboard/       ← User profile, trips, recommendations
└── hooks/               ← useDestinations, useAuth, useItinerary, etc.
```

### Backend Modules

```
backend/src/
├── config/
│   ├── database.js      ← Mongoose connection + retry logic
│   └── redis.js         ← Redis client setup
├── middleware/
│   ├── auth.js          ← JWT verification
│   ├── errorHandler.js  ← Centralised error handler
│   ├── rateLimiter.js   ← express-rate-limit per-route config
│   └── requestLogger.js ← Morgan + Winston
├── routes/
│   ├── health.js        ← GET /api/health
│   ├── auth.js          ← POST /api/auth/*
│   ├── destinations.js  ← GET/POST /api/destinations/*
│   ├── events.js        ← GET/POST /api/events/*
│   ├── itineraries.js   ← CRUD /api/itineraries/*
│   └── reviews.js       ← CRUD /api/reviews/*
├── controllers/         ← Request/response handling per route
├── models/              ← Mongoose schemas
└── services/            ← Business logic, external API clients
```

---

## 3. Data Flow

### Typical Search Request

```
User types in SearchBar
  → Debounced fetch (300 ms) to GET /api/destinations?q=goa&filters=...
  → Express Router → DestinationsController
  → Check Redis cache (key: search:{hash})
      HIT  → Return cached JSON (< 5 ms)
      MISS → Query MongoDB Atlas Search index
           → Format & return results (< 100 ms)
           → Write to Redis with TTL = 5 min
  → React state update → SearchResults re-render
```

### Authentication Flow

```
User clicks "Sign in with Google"
  → OAuth redirect to Google
  → Google returns authorization code
  → Backend exchanges code for access_token + id_token
  → Backend verifies id_token, upserts User in MongoDB
  → Backend issues signed JWT (RS256, 15 min) + refresh token (7 days, httpOnly cookie)
  → Frontend stores JWT in memory (NOT localStorage)
  → All API requests: Authorization: Bearer <jwt>
  → Token refresh via silent POST /api/auth/refresh (uses httpOnly cookie)
```

---

## 4. Microservices vs Monolith Decision

### Decision: **Modular Monolith → Microservices-Ready**

| Factor | Rationale |
|---|---|
| **Team size** | Small initial team — monolith reduces operational overhead |
| **Velocity** | Single deployment pipeline for faster iteration |
| **Boundaries** | Internal modules have clear interfaces → easy to extract later |
| **Cost** | One server vs N containers + service mesh at launch |
| **Future** | High-traffic modules (Search, Events) can become separate services |

### Extraction Candidates (Phase 2+)

- **Search Service** — Atlas Search / Elasticsearch cluster
- **Notification Service** — Dedicated queue worker (BullMQ + Redis)
- **AI Recommendation Service** — Python FastAPI calling ML models
- **Media/Upload Service** — Dedicated S3 pre-signed URL generator

---

## 5. Database Design

### Technology: **MongoDB Atlas** (Document DB)

MongoDB was chosen over a relational DB because:
- Destinations and itineraries have nested, variable-schema data
- Atlas Search provides full-text + geo search without a separate cluster
- Horizontal sharding fits the expected read-heavy workload

### Core Collections

```
users           { _id, email, name, oauthProvider, preferences, createdAt }
destinations    { _id, name, state, coordinates, tags, media[], rating, meta }
events          { _id, title, destinationId, dates, source, category, media[] }
itineraries     { _id, userId, title, days[{ date, activities[] }], budget }
reviews         { _id, userId, targetId, targetType, rating, body, media[] }
bookings        { _id, userId, provider, externalRef, status, amount }
notifications   { _id, userId, type, payload, read, createdAt }
```

### Indexing Strategy

- `destinations`: compound `{ state: 1, tags: 1 }`, geo `{ coordinates: '2dsphere' }`, Atlas Search on `name` + `description`
- `events`: `{ destinationId: 1, dates.start: 1 }`, TTL on stale events
- `reviews`: `{ targetId: 1, targetType: 1, createdAt: -1 }`
- `notifications`: `{ userId: 1, read: 1, createdAt: -1 }`, TTL 90 days

---

## 6. API Design

### Decision: **REST** (with JSON:API conventions)

GraphQL was considered but REST was chosen because:
- Simpler caching (URL-based, HTTP cache headers, CDN)
- Easier rate limiting per endpoint
- Sufficient flexibility for current modules
- GraphQL can be layered on top later via a BFF if needed

### API Conventions

```
GET    /api/destinations          List (paginated, filterable)
GET    /api/destinations/:id      Get single
POST   /api/destinations          Create (admin)
PATCH  /api/destinations/:id      Update (admin)
DELETE /api/destinations/:id      Soft delete (admin)

POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/health                Health check (no auth)
```

### Response Envelope

```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "total": 240, "limit": 20 },
  "error": null
}
```

### Error Format

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "DESTINATION_NOT_FOUND",
    "message": "No destination with id abc123",
    "statusCode": 404
  }
}
```

---

## 7. Authentication Strategy

### Layers

| Layer | Method |
|---|---|
| **Primary** | JWT (RS256, 15 min access token) |
| **Refresh** | Rotating refresh token stored in httpOnly, SameSite=Strict cookie |
| **Social login** | OAuth 2.0 — Google, Facebook (via Passport.js) |
| **Admin** | Same JWT, `role: "admin"` claim |
| **API keys** | Static HMAC-signed keys for trusted server-to-server calls |

### Security Hardening

- Tokens signed with RS256 (asymmetric) — public key can be distributed
- Refresh token rotation — each use issues a new token and revokes the old one
- Refresh tokens stored in MongoDB with `revokedAt` for instant invalidation
- CSRF protection via `SameSite=Strict` cookie attribute
- Helmet.js sets `X-Frame-Options`, `X-Content-Type-Options`, `HSTS`

---

## 8. Caching Strategy

| Data Type | Cache Layer | TTL | Strategy |
|---|---|---|---|
| Destination list | Redis | 5 min | Cache-aside |
| Single destination | Redis | 15 min | Cache-aside |
| Search results | Redis | 5 min | Key = hash(query+filters) |
| User profile | Redis | 1 min | Write-through on update |
| Static assets | CDN (CloudFront) | 1 year | Cache-busted by file hash |
| API responses | HTTP `Cache-Control` | Varies | `public, max-age=300` on public endpoints |

---

## 9. Search Strategy

### Technology: **MongoDB Atlas Search** (primary) + client-side filtering

- Full-text search on `name`, `description`, `tags`, `state`
- Geo-search via `$nearSphere` on destination coordinates
- Autocomplete via Atlas Search's `autocomplete` analyzer
- Faceted search: filter by state, category, rating, price-range

### Future: Elasticsearch Migration Path

If Atlas Search becomes a bottleneck, the `SearchService` interface is designed to swap the provider without changes to controllers or routes.

---

## 10. CDN & Media Handling

### Upload Flow

```
Client → POST /api/media/presign  (backend generates S3 pre-signed URL)
       → PUT directly to S3 (client uploads, no proxy through backend)
       → POST /api/media/confirm  (backend saves S3 key to DB)
       → CloudFront serves the asset globally
```

### Image Optimisation

- Thumbnails generated via **AWS Lambda@Edge** on first request, cached in CloudFront
- WebP conversion on upload via **Sharp** (Lambda function)
- Responsive `srcset` served from CDN URL with `w=` query param

---

## 11. Scalability Considerations

### Horizontal Scaling

- Stateless Express API — any number of instances behind a load balancer
- JWT verification is stateless (no DB call for normal requests)
- Redis handles shared session/cache state across instances

### Database Scaling

- MongoDB Atlas auto-scaling for reads (read replicas)
- Sharding on `destinationId` for `reviews` and `events` collections
- Connection pooling via Mongoose (`maxPoolSize: 10` per pod)

### Rate Limiting

- Global: 100 req/min per IP (Redis-backed `express-rate-limit`)
- Auth endpoints: 10 req/min per IP
- Search: 30 req/min per user (after auth)

### Observability

- **Logs:** Winston → AWS CloudWatch / Datadog
- **Metrics:** Express Prometheus middleware → Grafana
- **Tracing:** OpenTelemetry → Jaeger / AWS X-Ray
- **Alerts:** PagerDuty on p99 latency > 500 ms or error rate > 1%

### Resilience

- Circuit breaker on external APIs (booking providers, weather API) via `opossum`
- Graceful shutdown: Express drain in-flight requests before `SIGTERM`
- MongoDB connection retry with exponential back-off
