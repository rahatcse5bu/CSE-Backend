# BUCSE9 Backend

REST API for student registration, profiles, and a small social layer
(friend requests, friends list, poke). Built with **Express + MongoDB
(Mongoose)** and **JWT** auth.

## Setup

```bash
npm install
cp .env.example .env        # then edit values
npm run dev                 # nodemon, or: npm start
```

Requires a MongoDB instance. Set `MONGO_URI` in `.env` to a local
`mongodb://127.0.0.1:27017/bucse9` or a MongoDB Atlas connection string.

## Auth

Send the JWT returned by register/login as a header:

```
Authorization: Bearer <token>
```

All `/api/students/*` and `/api/friends/*` routes require it.

## Endpoints

### Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | all student fields | returns `{ token, student }` |
| POST | `/api/auth/login` | `{ email \| username, password }` | returns `{ token, student }` |
| GET | `/api/auth/me` | — | current logged-in student |

**Register / student fields:** `fname, lname, username, email, phone,
password, gender ("male"|"female"|"other"), bloodGroup (A+ A- B+ B- AB+ AB-
O+ O-), district, upazila, presentAddress, permanentAddress,
batches: { universityBatchNo, deptBatchNo }, roll, reg, session`.

### Students
| Method | Path | Notes |
|---|---|---|
| GET | `/api/students` | all students. Filters: `?bloodGroup=A+`, `?session=`, `?district=`, `?search=` |
| GET | `/api/students/:id` | single student (with friends populated) |
| PUT | `/api/students/:id` | update — owner only. Password/social fields are protected |
| DELETE | `/api/students/:id` | delete — owner only. Cleans up references everywhere |

**Filter by blood group:** `GET /api/students?bloodGroup=B%2B` (URL-encode `+`).

### Friends / social
| Method | Path | Notes |
|---|---|---|
| POST | `/api/friends/request/:id` | send a friend request (auto-accepts if they already requested you) |
| GET | `/api/friends/requests` | incoming requests (mine to act on) |
| GET | `/api/friends/requests/sent` | requests I sent |
| POST | `/api/friends/accept/:id` | accept a request from `:id` |
| POST | `/api/friends/reject/:id` | reject a request from `:id` |
| GET | `/api/friends` | my friends |
| DELETE | `/api/friends/:id` | unfriend |
| POST | `/api/friends/poke/:id` | poke a friend |
| GET | `/api/friends/pokes` | pokes I received |

## Project structure

```
server.js                 entry point
src/
  app.js                  express app + middleware + error handler
  config/db.js            mongoose connection
  models/Student.js       schema (profile + social graph) + password hashing
  middleware/auth.js      JWT verification
  controllers/            auth / student / friend logic
  routes/                 auth / students / friends route tables
```

## Notes
- Passwords are hashed with bcrypt and never returned in responses.
- `username` and `email` are unique (case-insensitive).
- The full request/friend/poke flow is covered by an end-to-end test run
  against an in-memory MongoDB during development.
# CSE-Backend
