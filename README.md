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
