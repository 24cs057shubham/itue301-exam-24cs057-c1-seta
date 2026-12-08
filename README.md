# SwiftParcel Courier Booking & Tracking System (Set A)

- **Student Name:** Shubham Pansuriya
- **Roll Number:** 24CS057

A full-stack MERN courier booking and parcel tracking application built with React + Vite, Express.js, MongoDB + Mongoose, JWT authentication, `node-cache`, and Node.js `EventEmitter`.

---

## Project Structure

```text
24CS057_AWDF/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/cache.js
│   ├── app.js
│   ├── seed.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/api.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── .env.example
├── SwiftParcel_SetA.postman_collection.json
├── .gitignore
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js (v18+ recommended; tested on v24.18.0)
- MongoDB Server running locally (`mongodb://127.0.0.1:27017`)

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

`backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_jwt_secret_key_here
```

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 2. Install Dependencies & Seed Database

```bash
cd backend
npm install
npm run seed
```

Seeded accounts:
- **Agent:** `agent@swiftparcel.com` / `password123`
- **Customer:** `shubham@swiftparcel.com` / `password123`
- **Hubs:** Ahmedabad Central Hub (operational), Surat Sorting Hub (operational), Rajkot Maintenance Hub (non-operational)

### 3. Run Backend and Frontend

In terminal 1 (Backend):
```bash
cd backend
npm start
```
Backend runs at `http://localhost:5000`.

In terminal 2 (Frontend):
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## REST API Endpoints & Richardson Maturity Model

| Method | Endpoint | Auth / Role | Description |
|--------|----------|-------------|-------------|
| POST | `/api/v1/auth/register` | Public | Register a new customer (`role` always forced to `customer`) |
| POST | `/api/v1/auth/login` | Public | Login and receive 1-hour JWT |
| GET | `/api/v1/hubs` | Public | List hubs (cached for 60s, returns `X-Cache: HIT/MISS`) |
| PATCH | `/api/v1/hubs/:id` | Agent / Admin | Update hub operational status and invalidate cache |
| POST | `/api/v1/parcels` | Customer / Auth | Book parcel, compute charge server-side, emit background event |
| GET | `/api/v1/parcels/my` | Customer / Auth | Fetch logged-in user's parcels sorted newest first |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel a `booked` parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent / Admin | Advance status (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

### Richardson Maturity Model (RMM) Level: **Level 2**

This API conforms to **Level 2** of the Richardson Maturity Model:
- **Level 0 (Swamp of POX):** Uses a single URI and single HTTP method (e.g., `POST /api`) for everything.
- **Level 1 (Resources):** Introduces distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`), rather than a single endpoint.
- **Level 2 (HTTP Verbs & Status Codes):** Uses proper HTTP methods (`GET` for reads, `POST` for creation, `PATCH` for partial state updates) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
- **Why not Level 3:** Responses do not include HATEOAS hypermedia links (`_links`) telling clients what actions to call next.

---

## Frontend Bundle-Size Comparison (Lazy Loading)

Measured via `npm run build` (`vite build`) in `frontend/`:

| Build Version | Main JS Bundle | Gzip Size | Lazy Chunk (`AgentPanel`) |
|---------------|----------------|-----------|---------------------------|
| Before `React.lazy` | `dist/assets/index-B0f5vSJL.js` (`177.25 kB`) | `56.96 kB` | None (bundled in main) |
| After `React.lazy` + `Suspense` | `dist/assets/index-CjDB0vPQ.js` (`175.51 kB`) | `56.95 kB` | `dist/assets/AgentPanel-uTpC7v65.js` (`3.05 kB` / `1.21 kB` gzip) |

Using `React.lazy(() => import('./pages/AgentPanel'))` splits the agent-only operations panel into a separate chunk so normal customers never download `AgentPanel` code unless they visit `/agent`.

---

## Cache Performance Measurements (`GET /api/v1/hubs`)

Measured against local backend (`http://localhost:5000/api/v1/hubs`) with `node-cache` (`stdTTL: 60`), invalidating cache via `PATCH /api/v1/hubs/:id` before each MISS:

| Trial | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
|-------|------------------------------|----------------------------|
| 1 | 13.25 ms | 4.76 ms |
| 2 | 12.10 ms | 3.03 ms |
| 3 | 4.60 ms | 6.47 ms |
| **Average** | **9.98 ms** | **4.75 ms** |

---

## Scaling Analysis: Redis, Message Queues & Stateless Scaling

1. **In-Memory `node-cache` vs. Redis:**
   - `node-cache` stores data inside a single Node.js process's RAM. If the backend scales horizontally to multiple instances behind a load balancer, each instance has its own separate cache. An agent updating a hub on Instance A invalidates Instance A's cache, leaving Instance B serving stale hub availability.
   - **Redis** provides a centralized, external, in-memory key-value store shared across all backend instances so cache reads and invalidations are immediately consistent across the entire cluster.

2. **In-Process `EventEmitter` vs. Message Queues (BullMQ / RabbitMQ / SQS):**
   - Node's `EventEmitter` runs inside the same Node.js process memory. If the server crashes or restarts during the 2-second notification delay, the pending notification is lost forever, and heavy event loads consume CPU on the same process handling HTTP requests.
   - A **Message Queue** (such as RabbitMQ, Redis-backed BullMQ, or AWS SQS) persists jobs to disk/broker, decouples API servers from background worker processes, supports automatic retries with exponential backoff, and allows scaling notification workers independently.

3. **Stateless Scaling with JWT:**
   - Because authentication uses signed **JWTs** verified via `JWT_SECRET` without storing session state in server memory, any backend instance behind a load balancer can validate any client request independently (no sticky sessions required). Combined with external MongoDB, Redis, and a Message Queue, the Express API tier becomes completely stateless and horizontally scalable.
