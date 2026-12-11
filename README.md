# Feature Request Management System

A full-stack web application where users submit feature requests and administrators review and manage them. Built for **FSD-14 (T.I.M.E. Placement Training – Full Stack Development, Assignment 14)**.

## Live Links

| Part | URL |
|---|---|
| Frontend (Vercel) | https://featurerequestmanagementsystem.vercel.app |
| Backend API (Render) | https://feature-request-management-system-ogdr.onrender.com |
| Health check | https://feature-request-management-system-ogdr.onrender.com/api/health |

> The backend runs on Render's free plan, so the first request after a period of inactivity can take up to ~50 seconds while the server wakes up.

---

## 1. Project Overview

The system lets **users** register, log in, submit feature requests (title + description) and track the status of their own requests. **Admins** can view every request, filter by status, approve or reject requests, and show or hide them.

Key points:

- **JWT authentication** on every protected API, with **role-based access control** (USER / ADMIN) enforced on both the backend and the frontend.
- **Duplicate titles are blocked at the backend.** Titles are compared case-insensitively (for example, `Dark Mode` and `dark mode` count as the same title), enforced by a unique index in MongoDB.
- **All data is stored in MongoDB Atlas.** There is no hardcoded or in-memory storage, and every API response reflects the actual database state.
- **Sensitive configuration** (database URI, JWT secret) is kept in environment variables, never in the code.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Authentication | JSON Web Tokens (jsonwebtoken), bcryptjs password hashing |
| Configuration | dotenv environment variables |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## 3. User Roles and Permissions

| Action | USER | ADMIN |
|---|:---:|:---:|
| Register an account | ✅ | — (promoted from USER) |
| Log in | ✅ | ✅ |
| Submit a feature request | ✅ | ❌ |
| View own submitted requests | ✅ | ❌ |
| View all feature requests (with status filter) | ❌ | ✅ |
| Approve / reject a request (change status) | ❌ | ✅ |
| Show / hide a request (change visibility) | ❌ | ✅ |

- New accounts are always created with the `USER` role.
- Backend: routes use `protect` (verifies the JWT) and `authorize("USER")` or `authorize("ADMIN")` middleware. A wrong role gets an error response even if the token is valid.
- Frontend: a role-based `ProtectedRoute` sends each role to its own dashboard and blocks pages it isn't allowed to see.

---

## 4. API Endpoints

Base URL (live): `https://feature-request-management-system-ogdr.onrender.com/api`
Base URL (local): `http://localhost:5000/api`

Protected endpoints need this header:
```
Authorization: Bearer <token>
```

### Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Returns `{"status":"ok","database":"connected"}` when the API and database are up |

### Authentication — `/api/auth`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| POST | `/auth/register` | Public | `{ "name", "email", "password" }` | Create a USER account (password hashed with bcrypt) |
| POST | `/auth/login` | Public | `{ "email", "password" }` | Returns a JWT and the user's details, including role |
| GET | `/auth/me` | Logged in (any role) | — | Returns the currently logged-in user |

### Feature Requests (USER) — `/api/feature-requests`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| POST | `/feature-requests` | USER | `{ "title", "description" }` | Submit a request. Rejected if the title already exists (case-insensitive). |
| GET | `/feature-requests/mine` | USER | — | List the logged-in user's own requests |

### Admin — `/api/admin`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| GET | `/admin/feature-requests` | ADMIN | — | List all requests. Optional filter: `?status=PENDING`, `APPROVED` or `REJECTED` |
| PATCH | `/admin/feature-requests/:id/status` | ADMIN | `{ "status": "APPROVED" }` | Change a request's status (`PENDING`, `APPROVED`, `REJECTED`) |
| PATCH | `/admin/feature-requests/:id/visibility` | ADMIN | `{ "isVisible": false }` | Show or hide a request |

### Example (curl)

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123"}'

# Submit a feature request (USER token)
curl -X POST http://localhost:5000/api/feature-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Dark mode for the dashboard","description":"Add a dark theme toggle that is remembered after logout."}'
```

---

## 5. Database Schema (MongoDB Collections)

Database: `feature_request_db`. A more detailed diagram is in [`docs/collections-diagram.md`](docs/collections-diagram.md).

### `users`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `name` | String | Required, trimmed, 2–50 characters |
| `email` | String | Required, **unique**, lowercase, trimmed |
| `password` | String | Required, min 6 characters, **bcrypt-hashed**, never returned in queries (`select: false`) |
| `role` | String | `USER` or `ADMIN`, default `USER` |
| `createdAt`, `updatedAt` | Date | Automatic timestamps |

### `featurerequests`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `title` | String | Required, trimmed, 3–100 characters |
| `titleKey` | String | Required, **unique**. Normalized form of the title used for case-insensitive duplicate detection. Hidden from API responses. |
| `description` | String | Required, trimmed, 10–1000 characters |
| `status` | String | `PENDING`, `APPROVED` or `REJECTED`, default `PENDING` |
| `isVisible` | Boolean | Default `true` |
| `createdBy` | ObjectId | Required, references `users._id` |
| `createdAt`, `updatedAt` | Date | Automatic timestamps |

**Relationship:** one user → many feature requests (`featurerequests.createdBy` → `users._id`).

**Duplicate rule:** the backend checks for an existing `titleKey` before saving, and the unique index on `titleKey` guarantees no duplicates even if two requests arrive at the same time.

---

## 6. Run the Project Locally

### Prerequisites

- Node.js 18 or newer and npm
- A MongoDB database: MongoDB Atlas (free tier) or a local MongoDB server
- Git

### Step 1 — Clone the repository

```bash
git clone https://github.com/SanjayhasanS/Feature-Request-Management-System.git
cd Feature-Request-Management-System
```

### Step 2 — Set up and start the backend

```bash
cd server
npm install
```

Create a file `server/.env`:

```env
PORT=5000
MONGO_URI=<your MongoDB connection string, e.g. mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/feature_request_db>
JWT_SECRET=<any long random string>
JWT_EXPIRES_IN=1d
```

Start the server:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check it with `curl http://localhost:5000/api/health`.

### Step 3 — Set up and start the frontend

Open a second terminal from the repository root:

```bash
cd client
npm install
```

Create a file `client/.env` (same as `client/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in the browser.

### Step 4 — Create an admin account

Every new account is a `USER`. To get an admin:

1. Register an account through the app.
2. In MongoDB Atlas (Data Explorer) or MongoDB Compass, open the `users` collection, find that user and change `role` from `"USER"` to `"ADMIN"`.
3. Log out and log in again. The role is stored in the JWT, so a fresh login is needed.

> `.env` files are listed in `.gitignore` and are never committed.

---

## 7. Deployment

| Part | Platform | Settings |
|---|---|---|
| Backend | Render (Web Service) | Root directory `server`, build `npm install`, start `npm start`. Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` |
| Frontend | Vercel | Root directory `client`, framework Vite. Environment variable: `VITE_API_URL` = live backend URL + `/api`. `client/vercel.json` rewrites all routes to the React app so page refresh works. |
| Database | MongoDB Atlas | Network access allows the Render server to connect |

---

## Project Structure

```
Feature-Request-Management-System/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── api/            # Axios instance with JWT interceptor + API calls
│   │   ├── components/     # Navbar, forms, lists, ProtectedRoute, PasswordInput
│   │   ├── context/        # Auth context (logged-in user + token)
│   │   ├── hooks/          # useAuth
│   │   ├── pages/          # Login, Register, UserDashboard, AdminDashboard
│   │   └── utils/
│   ├── .env.example
│   └── vercel.json
├── server/                 # Express backend
│   ├── controllers/        # Auth, feature request and admin logic
│   ├── middleware/         # protect (JWT) and authorize (role) middleware
│   ├── models/             # User, FeatureRequest (Mongoose)
│   ├── routes/             # /api/auth, /api/feature-requests, /api/admin
│   └── server.js
├── docs/
│   └── collections-diagram.md
└── README.md
```

## Author

**Sanjay Hasan S** — B.E. Computer Science and Engineering, Sathyabama Institute of Science and Technology
FSD-14 · T.I.M.E. Placement Training Programme