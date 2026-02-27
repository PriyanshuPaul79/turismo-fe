# 📦 Turismo — Module Roadmap

This document describes all 11 platform modules, their scope, and key technical considerations.

---

## Module 1 — User Authentication & Profiles

**Scope:**
- Registration and login via email/password and OAuth (Google, Facebook)
- JWT-based session management with rotating refresh tokens
- User profile: avatar, bio, travel preferences, saved destinations
- Account settings: notifications, privacy, connected accounts
- Role management: `traveller`, `contributor`, `admin`

**Key Components:**
- `POST /api/auth/register`, `/login`, `/refresh`, `/logout`
- `GET /api/users/me`, `PATCH /api/users/me`
- Passport.js strategies for Google and Facebook OAuth
- Frontend: Login modal, profile page, preferences wizard

---

## Module 2 — Destination Discovery

**Scope:**
- Browse and search 500+ Indian destinations (cities, beaches, hills, heritage sites)
- Rich destination pages: hero gallery, description, highlights, local tips
- Filter by state, category (beach/mountain/heritage/wildlife), season, rating
- Interactive map with destination pins
- Related destinations carousel

**Key Components:**
- `GET /api/destinations` (search + filter + pagination)
- `GET /api/destinations/:id` (full detail)
- MongoDB Atlas Search index on `name`, `description`, `tags`
- Frontend: `ExplorePage`, `DestinationDetail`, `InteractiveMap`

---

## Module 3 — Event Discovery System

**Scope:**
- Discover festivals, cultural events, sporting events, and local happenings
- **Hybrid data sourcing:**
  1. Public APIs (Eventbrite India, local tourism board APIs)
  2. Scheduled web scrapers for major festival calendars
  3. User-submitted events (moderated before publish)
- Calendar view and list view
- Filter by date range, destination, category
- Featured event banners

**Key Components:**
- `GET /api/events` (filter, paginate)
- `POST /api/events` (user-submitted, status: `pending`)
- Scheduled scraping jobs (cron via `node-cron`)
- Frontend: `EventsPage`, `EventCalendar`, `FeaturedEventBanner`

---

## Module 4 — AI-based Travel Recommendation

**Scope:**
- Personalised destination and itinerary suggestions based on:
  - User travel history and saved destinations
  - Stated preferences (climate, budget, trip type)
  - Collaborative filtering (users with similar profiles)
- "Trips you might like" section on the dashboard
- Contextual recommendations on destination pages

**Key Components:**
- `GET /api/recommendations` (server-side personalization)
- Recommendation engine: initially rule-based + collaborative filtering
- Future: ML model (Python FastAPI microservice, called via internal REST)
- Frontend: `PersonalizedRecommendations`, `RecommendationsCard`

---

## Module 5 — Real-time Itinerary Planner

**Scope:**
- Drag-and-drop multi-day itinerary builder
- Activity library (curated + user-added)
- Budget tracker with category breakdown
- Map visualisation of the day's route
- Collaboration: invite travel companions (WebSocket-powered real-time sync)
- Save, share, and export itineraries (PDF / share link)
- Templates: pre-built itineraries by duration and type

**Key Components:**
- `GET/POST/PATCH/DELETE /api/itineraries`
- WebSocket (`socket.io`) for real-time collaboration
- `react-beautiful-dnd` for drag-and-drop
- Frontend: `ItineraryBuilder`, `ItineraryTimeline`, `BudgetTracker`, `CollaborationPanel`

---

## Module 6 — Review & Rating System

**Scope:**
- Star ratings (1–5) and text reviews for destinations, events, and activities
- Photo attachments in reviews
- Helpful votes on reviews
- Review moderation (auto-flagging + admin approval)
- Aggregate rating calculation with weighted recency

**Key Components:**
- `GET /api/reviews?targetId=&targetType=`
- `POST /api/reviews`, `PATCH /api/reviews/:id`, `DELETE /api/reviews/:id`
- `POST /api/reviews/:id/helpful`
- Frontend: `CommunityReviews`, review form modal

---

## Module 7 — Booking Integrations

**Scope:**
- Deep links to third-party booking platforms (MakeMyTrip, Booking.com, Airbnb, IRCTC)
- Price comparison widget for accommodation and transport
- Save booking references against itineraries
- Future: Direct booking via partner APIs

**Key Components:**
- `GET /api/bookings/search?type=hotel&destination=goa&dates=...`
- Affiliate link generator service
- `POST /api/bookings` (store confirmed booking ref)
- Frontend: booking widget in destination detail and itinerary pages

---

## Module 8 — Admin Dashboard

**Scope:**
- Content management: create, edit, publish destinations and events
- User management: view, suspend, assign roles
- Review moderation queue
- Analytics overview (DAU, top destinations, conversion)
- Event scraper job status and manual trigger

**Key Components:**
- Role-gated routes: `requireRole('admin')` middleware
- `GET /api/admin/stats`
- `PATCH /api/admin/reviews/:id/approve`
- Frontend: admin-only dashboard routes with protected layout

---

## Module 9 — Analytics & Tracking

**Scope:**
- Page views and unique visitors per destination and event
- Search query analytics (popular searches, zero-result searches)
- Funnel tracking: search → destination → itinerary → booking
- Session recording (privacy-compliant, opt-in)
- Custom events: button clicks, filter usage, map interactions

**Key Components:**
- Frontend: lightweight analytics hook (`useAnalytics`) wrapping a self-hosted Umami or PostHog instance
- Backend: `POST /api/analytics/event` for server-side events
- No PII stored; anonymised user IDs only

---

## Module 10 — Notification System

**Scope:**
- In-app notifications: trip reminders, new reviews, collaboration invites
- Email notifications: booking confirmations, weekly personalised digest
- Push notifications (web push via `web-push`)
- Notification preferences per channel and type
- Real-time delivery via WebSocket; async delivery via job queue

**Key Components:**
- `GET /api/notifications` (paginated, filter by `read`)
- `PATCH /api/notifications/:id/read`
- BullMQ worker for email queue (Nodemailer + AWS SES)
- `web-push` VAPID key setup for push notifications
- Frontend: `NotificationCenter` (bell icon + dropdown)

---

## Module 11 — Location-based Personalisation

**Scope:**
- Detect user's current location (browser Geolocation API, opt-in)
- Show nearby destinations, ongoing events, and weather
- Personalise homepage based on detected state/region
- "Explore near you" quick-action card on the dashboard
- Distance badges on destination cards

**Key Components:**
- Frontend: `useGeolocation` hook → coordinates stored in Redux
- `GET /api/destinations?near=lat,lng&radius=200km` (MongoDB `$nearSphere`)
- Weather widget using OpenWeatherMap API (cached in Redis, TTL 30 min)
- Frontend: `LocalInsights`, `WeatherWidget`, `QuickActions`
