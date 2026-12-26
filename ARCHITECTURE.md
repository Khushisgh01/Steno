# Steno Architecture — Full-Stack MVC (`client/` + `server/`)

Steno uses a strict **`client/` + `server/` MVC (Model–View–Controller)** structure:

- **`client/`** — **View** (React + Vite frontend, internally organized into `models/`, `services/`, `controllers/`, `views/`).
- **`server/`** — **Model + Controller** (Node.js + Express.js REST API scaffold, not implemented yet).
- **`docs/`** — API documentation and Postman collection exports.

---

## Project Structure

```text
Steno/
├── package.json                    # Root scripts & frontend dependencies (node_modules kept at root)
├── ARCHITECTURE.md                 # This architecture guide
│
├── client/                         # FRONTEND (React + Vite)
│   ├── index.html
│   ├── vite.config.js              # @ -> ./src, outDir -> ../dist
│   ├── public/
│   │   └── favicon.png
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── models/                 # M — domain data, rules, storage, validation
│       │   ├── docUtils.js
│       │   ├── paperLayouts.js
│       │   ├── storage.js
│       │   └── validation.js
│       ├── services/               # Data / API adapter layer (swap localStorage -> Express API here)
│       │   ├── authService.js
│       │   └── draftService.js
│       ├── controllers/            # C — state, actions, hooks, routing
│       │   ├── AuthContext.jsx
│       │   ├── DraftContext.jsx
│       │   ├── RouterContext.jsx
│       │   └── hooks/
│       │       └── useSpeech.js
│       └── views/                  # V — UI components & pages
│           ├── components/         # Reusable UI components (11 files)
│           └── pages/              # Route-level pages (11 files)
│
├── server/                         # BACKEND SCAFFOLD (Node.js + Express.js — MVC)
│   └── src/
│       ├── config/                 # Env variables, CORS config, app constants
│       ├── models/                 # M — User, Draft data models / schemas
│       ├── controllers/            # C — HTTP request/response handlers
│       ├── services/               # Core business logic
│       ├── routes/                 # REST API route definitions
│       ├── middlewares/            # Auth, authorization, logging, validation, error handler
│       ├── validators/             # Request validation schemas
│       └── utils/                  # ApiError, ApiResponse, asyncHandler helpers
│
└── docs/
    ├── api/                        # Endpoint documentation
    └── postman/                    # Postman collection & environments
```

---

## Backend Task Checklist Mapping

When we start implementing the Node.js + Express.js backend:

| Task | Target location |
|---|---|
| Initialize backend project | `server/package.json`, `server/src/app.js`, `server/src/server.js` |
| Scalable folder structure | `client/`, `server/src/*`, `docs/` *(done)* |
| Design REST APIs | `server/src/routes/`, `server/src/controllers/`, `server/src/services/`, `server/src/models/` |
| Configure environment variables | `server/.env.example`, `server/src/config/env.js` |
| Configure CORS | `server/src/config/cors.js` |
| Request validation | `server/src/validators/`, `server/src/middlewares/validate.middleware.js` |
| Centralized error handling | `server/src/utils/ApiError.js`, `server/src/middlewares/error.middleware.js` |
| Authentication middleware | `server/src/middlewares/auth.middleware.js` |
| Authorization middleware | `server/src/middlewares/authorize.middleware.js` |
| Logging middleware | `server/src/middlewares/logger.middleware.js` |
| Health-check endpoint | `server/src/routes/health.routes.js`, `server/src/controllers/health.controller.js` |
| Connect frontend with backend | `client/src/services/authService.js`, `client/src/services/draftService.js` (+ API client) |
| Test APIs using Postman | `docs/postman/` |
| Document backend endpoints | `docs/api/` |
