# MediSlot – Clinic Appointment Booking System

## Task 1: React Component Architecture, Routing and State

Task 1 established the frontend architecture in `frontend/` using **React**, **Vite**, **React Router DOM**, **Context API**, and **CSS**:

- **Authentication Context (`src/context/AuthContext.jsx`)**: Maintains `{ user, token, role }` in `useState`, persists state in `localStorage`, and exposes `login(userData, token)`, `logout()`, and `useAuth()`.
- **Route Protection (`src/components/ProtectedRoute.jsx`)**: Redirects unauthenticated users (missing `token`) to `/` and redirects non-matching roles to `/my-appointments`.
- **Navigation (`src/components/NavBar.jsx`)**: Responsive navigation bar using React Router `Link` with conditional links based on authentication state and user role.
- **Presentational Card (`src/components/AppointmentCard.jsx`)**: Displays `appointmentNo`, `doctorName`, `date` (`DD/MM/YYYY`), `timeSlot`, `visitType`, `status`, and `fee`, with a status color-map badge, `VIDEO` tag for video consultations, and `Cancel` button only for `booked` appointments.
- **Pages**: `LoginPage`, `BookAppointmentPage` (with live derived fee calculation: `consultationFee` for in-person, `Math.round(consultationFee * 0.8)` for video), `MyAppointmentsPage`, and lazy-loaded `DoctorPanel`.

---

## Task 2: API Consumption, Lazy Loading and Measured Performance

### Summary of Task 2 Changes

1. **API Base URL Configuration**:
   - Added `frontend/.env` and `frontend/.env.example` with `VITE_API_URL=http://localhost:5000`.
   - All API calls read `const API_URL = import.meta.env.VITE_API_URL;` without hardcoding backend URLs in components.
   - `.env` and `.env.*` (except `!.env.example`) are ignored in `.gitignore`.
2. **MyAppointmentsPage API Integration (`src/pages/MyAppointmentsPage.jsx`)**:
   - Fetches `GET ${API_URL}/api/v1/appointments/my` on mount using `fetch()` and `Authorization: Bearer <token>`.
   - Maintains `appointments`, `loading`, and `error` states, resets `loading` in `finally`, shows `"Unable to load your appointments. Please try again."` on failure, and calls `logout()` + redirects to `/` on HTTP `401`.
   - Removed all hardcoded/mock appointment data.
3. **Client-Side Filters (`src/pages/MyAppointmentsPage.jsx`)**:
   - Added **Status** (`All`, `booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`) and **Visit Type** (`All`, `in-person`, `video`) dropdowns using `useState`.
   - Filters the already-fetched `appointments` array in memory without extra API requests.
4. **Cancel Appointment API (`src/pages/MyAppointmentsPage.jsx`)**:
   - Preserves `AppointmentCard`'s `onCancel(appointmentNo)` contract, resolves the appointment's MongoDB `_id`, and sends `PATCH ${API_URL}/api/v1/appointments/:id/cancel` with `Authorization: Bearer <token>`.
   - Updates the matching appointment in local state from the server response without refetching all appointments, and handles HTTP `401` via `logout()` + redirect to `/`.
5. **Booking API Integration (`src/pages/BookAppointmentPage.jsx`)**:
   - Fetches doctors from `GET ${API_URL}/api/v1/doctors`.
   - Submits `POST ${API_URL}/api/v1/appointments` with `{ doctorId, date, timeSlot, visitType }` and `Authorization: Bearer <token>`.
   - Disables the submit button while submitting, displays the server-returned `appointmentNo` on success, displays server error messages (such as slot conflicts), and handles HTTP `401`.
6. **DoctorPanel Lazy Loading (`src/App.jsx`)**:
   - Uses `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={<div className="loading-box">Loading doctor tools…</div>}>`.
   - Protected by `ProtectedRoute` with `requiredRole="doctor"`, redirecting non-doctor users to `/my-appointments`.

---

### Frontend Setup Instructions

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

To build for production:

```powershell
cd frontend
npm run build
```

---

### API Endpoints Used by Frontend

| Method | Endpoint | Purpose | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/v1/doctors` | Fetch list of doctors and consultation fees | No |
| `POST` | `/api/v1/appointments` | Create a new appointment and receive `appointmentNo` | Yes (`Bearer <token>`) |
| `GET` | `/api/v1/appointments/my` | Fetch logged-in patient's appointments | Yes (`Bearer <token>`) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Cancel a booked appointment by MongoDB `_id` | Yes (`Bearer <token>`) |

---

### Lazy Loading & Bundle Size Measurement

`DoctorPanel` is code-split using `React.lazy()` and `<Suspense>` so that patients who never visit `/doctor` do not download the doctor dashboard chunk on initial page load. Vite splits `DoctorPanel` into its own JavaScript chunk, which is requested on demand only when navigating to `/doctor`.

#### Measured Vite Production Build (`npm run build`)

| Configuration | Main JS Bundle Size |
| --- | --- |
| Eager loading | 180.81 kB (gzip: 58.24 kB) |
| Lazy loading | 181.36 kB (gzip: 58.63 kB) |

- **Separate `DoctorPanel` chunk size (lazy loading)**: `0.75 kB` (gzip: `0.44 kB`) (`dist/assets/DoctorPanel-DQ70LO2s.js`)
- *Note*: With lazy loading enabled, Vite includes a small runtime preload helper in the main bundle (`181.36 kB` vs `180.81 kB`) while isolating `DoctorPanel` into a separate on-demand chunk.

---

### Performance Evidence (Screenshot Instructions)

#### Screenshot 1: Production Build Chunks
1. Open a terminal in `frontend/`.
2. Run `npm run build`.
3. Capture the terminal output showing:
   - The main JS bundle (`dist/assets/index-*.js`)
   - The separate `DoctorPanel` chunk (`dist/assets/DoctorPanel-*.js`)
   - The successful build completion line (`✓ built in ...ms`).

#### Screenshot 2: On-Demand Network Loading in Browser DevTools
1. Run `npm run dev` in `frontend/` and open the app in Chrome/Edge.
2. Open **DevTools → Network** tab.
3. Set throttling to **Slow 3G**, check **Disable cache**, and click **Clear** (`🚫`).
4. Log in as a doctor and open `/book` or `/my-appointments` first. Verify that no `DoctorPanel` chunk is downloaded yet.
5. Navigate to `/doctor` via the **Doctor Panel** link in the navbar.
6. Capture the Network tab showing the `DoctorPanel` chunk downloading only when `/doctor` is opened.

---

## Task 3: Express REST API, Middleware Pipeline and JWT Authentication

### Backend Architecture (`backend/`)

```text
backend/
  config/
    db.js
  controllers/
    authController.js
    doctorController.js
    appointmentController.js
  middleware/
    requestLogger.js
    authGuard.js
    authorize.js
    validateAppointment.js
    errorHandler.js
  models/
    User.js
    Doctor.js
    Appointment.js
  routes/
    authRoutes.js
    doctorRoutes.js
    appointmentRoutes.js
  utils/
    generateAppointmentNo.js
  .env.example
  .gitignore
  package.json
  server.js
```

### Installation & Running the Backend

```powershell
cd backend
npm install
copy .env.example .env
# Edit backend/.env with your MongoDB Atlas URI and JWT_SECRET
npm start
```

For development auto-reload:

```powershell
cd backend
npm run dev
```

### Environment Variables (`backend/.env.example`)

| Variable | Description | Example / Default |
| --- | --- | --- |
| `PORT` | Express server listening port | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string | `your_mongodb_connection_string` |
| `JWT_SECRET` | Secret key used to sign/verify JWTs | `your_long_random_secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `1h` |

*(Note: `backend/.env` is excluded from Git via `backend/.gitignore`.)*

---

### MongoDB Atlas Setup Guide

1. **Create an Atlas account**: Sign up or log in at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. **Create a free cluster**: Create a new **M0 Free** cluster and choose a nearby cloud region.
3. **Configure database access**: Go to **Database Access → Add New Database User**, create a username and strong password, and grant **Read and write to any database**.
4. **Configure network access**: Go to **Network Access → Add IP Address**, and add your current IP (or `0.0.0.0/0` for temporary development testing).
5. **Get the connection string**: Click **Connect → Drivers → Node.js**, and copy the `mongodb+srv://...` connection string.
6. **Add to `backend/.env`**: Paste the URI as `MONGO_URI=<your-connection-string>` (replacing `<password>` with your database user password).
7. **Connect Mongoose**: `backend/config/db.js` calls `mongoose.connect(process.env.MONGO_URI, { dbName: 'medislot' })` using the `users`, `doctors`, and `appointments` collections.
8. **Verify connection**: Run `npm start` in `backend/` and confirm the console prints `MongoDB connected: ... (database: medislot)`.

---

### All Eight API Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new user (always assigns `role: 'patient'`, hashes password with `bcrypt`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user with `bcrypt.compare()` and return JWT (`1h` expiry) + user object |
| `GET` | `/api/v1/doctors` | Public | Return all doctors (`name`, `specialization`, `consultationFee`, `isAvailable`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor only | Toggle `isAvailable` for a doctor |
| `POST` | `/api/v1/appointments` | Patient only | Validate input, compute fee on backend, generate `appointmentNo`, create `booked` appointment |
| `GET` | `/api/v1/appointments/my` | Patient only | Return logged-in patient's appointments with populated doctor details |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Verify `patientId === req.user.id` and `status === 'booked'`, then set `status = 'cancelled'` |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor only | Verify appointment belongs to logged-in doctor and advance status (`booked → checked-in → in-consultation → completed`) |

---

### Middleware Pipeline

1. **`requestLogger.js`**: Applied globally; records start time and logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` on `res.on('finish')`.
2. **`authGuard.js`**: Extracts the `Bearer <token>` header, verifies the JWT with `JWT_SECRET`, attaches `req.user = { id, role }`, and returns `401` if missing, invalid, or expired.
3. **`authorize.js`**: Factory `authorize(...roles)` that checks `req.user.role` and returns `403` if the role is not permitted.
4. **`validateAppointment.js`**: Runs before `bookAppointment` with zero database queries; validates `doctorId` (`mongoose.isValidObjectId`), non-past `date`, allowed `timeSlot`, and `visitType` (`in-person` | `video`), returning `400` on invalid input.
5. **`errorHandler.js`**: Registers `notFoundHandler` (404 JSON) and `errorHandler` last to return structured `{ success: false, message }` JSON for duplicate keys (`409`), validation/cast errors (`400`), and server errors (`500`) without exposing stack traces.

### JWT Authentication Flow & Doctor Account Linking

- **JWT Flow**: `POST /api/v1/auth/login` signs `{ id, role }` with `JWT_SECRET` (`expiresIn: '1h'`). Protected routes pass `Authorization: Bearer <token>`, verified by `authGuard`, which populates `req.user` for downstream `authorize` and controllers.
- **Doctor Account Linking**: A doctor account is created in the `users` collection with `role: 'doctor'` and a `name` matching their profile in the `doctors` collection (e.g., `"Dr. Meera Nair"`). In `PATCH /api/v1/appointments/:id/status`, the controller looks up the logged-in user's `name` in `Doctor` and verifies `appointment.doctorId` matches that doctor's `_id`, preventing a doctor from updating another doctor's appointments.

---

### Postman / Thunder Client Testing Guide

| # | Test Case | Endpoint | Expected Status & Response |
| --- | --- | --- | --- |
| 1 | Register patient | `POST /api/v1/auth/register` | `201` `{ success: true, user: { role: "patient", ... } }` |
| 2 | Duplicate email registration | `POST /api/v1/auth/register` | `409` `{ success: false, message: "An account with this email already exists." }` |
| 3 | Login with correct password | `POST /api/v1/auth/login` | `200` `{ success: true, token: "...", user: { ... } }` |
| 4 | Login with incorrect password | `POST /api/v1/auth/login` | `401` `{ success: false, message: "Invalid email or password." }` |
| 5 | Get doctors without auth | `GET /api/v1/doctors` | `200` `{ success: true, doctors: [...] }` |
| 6 | Protected route without token | `GET /api/v1/appointments/my` | `401` `{ success: false, message: "Authentication required..." }` |
| 7 | Invalid JWT | `GET /api/v1/appointments/my` | `401` `{ success: false, message: "Invalid or expired authentication token." }` |
| 8 | Patient accessing doctor-only route | `PATCH /api/v1/doctors/:id` | `403` `{ success: false, message: "Access denied..." }` |
| 9 | Book valid appointment | `POST /api/v1/appointments` | `201` `{ success: true, appointment: { appointmentNo, fee, status: "booked" } }` |
| 10 | Invalid `doctorId` | `POST /api/v1/appointments` | `400` `{ success: false, message: "Invalid doctorId..." }` |
| 11 | Past `date` | `POST /api/v1/appointments` | `400` `{ success: false, message: "Appointment date cannot be in the past." }` |
| 12 | Invalid `timeSlot` | `POST /api/v1/appointments` | `400` `{ success: false, message: "Invalid timeSlot..." }` |
| 13 | Invalid `visitType` | `POST /api/v1/appointments` | `400` `{ success: false, message: "Invalid visitType..." }` |
| 14 | Book already occupied slot | `POST /api/v1/appointments` | `409` `{ success: false, message: "This time slot is already booked..." }` |
| 15 | Get own appointments | `GET /api/v1/appointments/my` | `200` `{ success: true, appointments: [...] }` |
| 16 | Cancel own appointment | `PATCH /api/v1/appointments/:id/cancel` | `200` `{ success: true, appointment: { status: "cancelled" } }` |
| 17 | Cancel another patient's appointment | `PATCH /api/v1/appointments/:id/cancel` | `403` `{ success: false, message: "You are not authorized..." }` |
| 18 | Invalid status transition | `PATCH /api/v1/appointments/:id/status` | `400` `{ success: false, message: "Invalid status transition..." }` |
| 19 | Update appointment via doctor account | `PATCH /api/v1/appointments/:id/status` | `200` `{ success: true, appointment: { status: "checked-in" } }` |
| 20 | Unknown route | `GET /api/v1/unknown` | `404` `{ success: false, message: "Route not found: GET /api/v1/unknown" }` |

### Richardson Maturity Model

This API reaches **Level 2** of the Richardson Maturity Model because it uses resource-based URLs and standard HTTP verbs/status codes. It does not reach Level 3 because responses do not include hypermedia controls (HATEOAS).

---

## Task 5: Caching, Event-Driven Asynchronous Processing and Scaling Analysis

### In-Memory Caching (`node-cache`)

- **Cache Utility (`backend/utils/cache.js`)**: Configured `NodeCache` with `stdTTL: 60` (60 seconds) and cache key `doctors:all`.
- **`GET /api/v1/doctors`**:
  - On cache miss: queries MongoDB, stores result in `doctors:all`, and sets response header `X-Cache: MISS`.
  - On cache hit: returns cached data without querying MongoDB and sets response header `X-Cache: HIT`.
  - Failed database queries are never cached.
- **Cache Invalidation (`PATCH /api/v1/doctors/:id`)**:
  - After toggling `isAvailable` and saving to MongoDB, deletes `doctors:all` via `cache.del('doctors:all')` so the next `GET /api/v1/doctors` returns `X-Cache: MISS` with fresh availability.

### Response-Time Evidence (Postman)

To measure response times in Postman:
1. Start the backend (`cd backend; npm start`) with a fresh empty cache.
2. Send `GET http://localhost:5000/api/v1/doctors` once (`X-Cache: MISS`), wait 60s or invalidate via `PATCH /api/v1/doctors/:id` before Requests 2 and 3 so Requests 1–3 each record a `MISS`.
3. Immediately send Requests 4, 5, and 6 (`X-Cache: HIT`).
4. Record the Postman response time (in ms) for each request and compute the averages below.

| Request | Cache Status | Response Time (ms) |
| --- | --- | --- |
| 1 | MISS | Pending (measure in Postman) |
| 2 | MISS | Pending (measure in Postman) |
| 3 | MISS | Pending (measure in Postman) |
| 4 | HIT | Pending (measure in Postman) |
| 5 | HIT | Pending (measure in Postman) |
| 6 | HIT | Pending (measure in Postman) |
| Average | MISS | Pending |
| Average | HIT | Pending |

*Interpretation*: *(Complete after recording Postman values — `HIT` responses are expected to be significantly faster than `MISS` responses because they read from local RAM instead of executing a remote MongoDB Atlas round-trip.)*

### Event-Driven Asynchronous Reminders

- **`backend/events/appointmentEvents.js`**: Exports a shared `AppointmentEventEmitter` instance (`appointmentEvents`) and event name `appointment-booked`.
- **`backend/listeners/reminderListener.js`**: Registered once in `backend/server.js` via `registerReminderListener()`. Logs `[REMINDER] start` with timestamp, waits 2 seconds asynchronously, and logs `[REMINDER] done` inside a `try/catch` block so listener errors never crash Express.
- **`POST /api/v1/appointments`**: Emits `appointment-booked` with `{ appointmentNo, doctorName, date, timeSlot }` only after the appointment is saved, returning HTTP `201` immediately without awaiting the 2-second reminder.

### Task 5 – Scaling Analysis

Running MediSlot across 3 stateless instances behind a load balancer breaks local in-memory state: `node-cache` is isolated per process (causing stale/inconsistent doctor lists across instances), so it must be replaced with a shared **Redis** cache and distributed invalidation. Similarly, an in-process `EventEmitter` only notifies listeners in the same Node process, so reminder jobs should be pushed to a shared message broker or queue like **Redis-backed BullMQ** or **RabbitMQ**. When two patients book the same slot on different instances simultaneously, application-level `findOne` checks can race; the existing **MongoDB unique compound partial index** (`{ doctorId, date, timeSlot }`) acts as the atomic final guard, returning duplicate-key errors as HTTP `409`. Overall, stateless backend instances must share external infrastructure (database, cache, and message queue) rather than relying on local process memory.
