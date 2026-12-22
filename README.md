# Campus Lost & Found API

## About the Project

A backend-only REST API for reporting and browsing lost and found items on a university campus in Addis Ababa. Reports live in an in-memory store so students and staff can list items, create reports, update details, claim found/lost items once, and (in demo mode) delete entries when the server is configured as an admin.

## Features

- Six seeded sample reports (lost and found, open and claimed)
- Full CRUD-style item management plus a dedicated **claim** endpoint
- Query filters: `type` and `status` with validation for unknown values
- Input validation on create and update (status cannot be set via PATCH)
- Request logging, demo admin guard on `DELETE`, and centralized error handling
- JSON error responses with appropriate HTTP status codes (400, 403, 404, 409)

## Technologies Used

- **Node.js** (ES Modules — `"type": "module"`)
- **Express** 4.x
- **dotenv** for environment configuration

## Project Structure

```
campus-lost-found-api/
├── src/
│   ├── server.js              # App entry, middleware order, listen
│   ├── routes/
│   │   └── itemRoutes.js      # Maps HTTP routes to controllers
│   ├── controllers/
│   │   └── itemController.js  # HTTP I/O
│   ├── services/
│   │   └── itemService.js     # Business rules & in-memory data
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── validateItem.js
│   │   ├── demoGuard.js
│   │   └── errorHandler.js
│   └── utils/
│       └── AppError.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation and How to Run

1. Clone the repository and open the project folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy environment defaults (optional):

   ```bash
   cp .env.example .env
   ```

   On Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

4. Start the server:

   ```bash
   npm start
   ```

   The API listens on `http://localhost:3000` by default (`PORT` in `.env`).

5. For delete tests as admin, set in `.env`:

   ```env
   DEMO_ROLE=admin
   ```

   With `DEMO_ROLE=student` (default), `DELETE /api/items/:id` returns **403**.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/items` | List all reports. Optional query: `type=lost\|found`, `status=open\|claimed` |
| GET | `/api/items/:id` | Get one report by numeric ID |
| POST | `/api/items` | Create a new report (status `open`, auto ID and `dateReported`) |
| PATCH | `/api/items/:id` | Update name, description, location, type, or category |
| PATCH | `/api/items/:id/claim` | Claim an open item (sets status to `claimed`) |
| DELETE | `/api/items/:id` | Remove a report (**403** unless `DEMO_ROLE=admin`) |

### Create item

```http
POST /api/items
Content-Type: application/json

{
  "name": "USB-C Charger",
  "description": "White 65W laptop charger",
  "location": "Engineering Building",
  "type": "found"
}
```

**201 Created** — body includes generated `id`, `status: "open"`, and `dateReported`.

### Filter example

```http
GET /api/items?type=found&status=open
```

Invalid `type` or `status` values return **400**.

## Validation and Business Rules

- **Create:** `name`, `description`, and `location` must be non-empty strings; `type` must be `lost` or `found`.
- New reports always start with `status: "open"` and today’s date as `dateReported` (YYYY-MM-DD).
- **Claim:** only allowed when status is `open`; a second claim returns **409** with `"Item already claimed"`.
- **PATCH** must not change `status`; use `PATCH .../claim` instead (enforced in middleware and service).
- Unknown item IDs → **404** (`"Item not found"`); malformed IDs (non-integer or ≤ 0) → **400**.
- **DELETE** removes the item from memory; requires `DEMO_ROLE=admin` in the server environment (**403** otherwise).

## Middleware and Request Lifecycle

1. `requestLogger` — logs `METHOD URL`
2. `express.json()` — parses JSON bodies
3. Route-specific: `validateListFilters`, `validateCreateItem`, `validateUpdateItem`, `parseItemId`, `demoAdminGuard` (DELETE only)
4. Controller → service → response
5. `notFoundHandler` — unknown routes
6. `errorHandler(err, req, res, next)` — operational errors and safe 500 responses; malformed JSON → **400**

## Testing Evidence (success + failure cases)

Run the server with `npm start`, then use curl, Postman, or Thunder Client.

| # | Request | Expected |
|---|---------|----------|
| 1 | `GET /api/items` | **200**, array with 6 seeded items |
| 2 | `GET /api/items?type=found&status=open` | **200**, filtered list |
| 3 | `GET /api/items?type=missing` | **400**, invalid type filter |
| 4 | `GET /api/items/1` | **200**, single item |
| 5 | `GET /api/items/999` | **404**, item not found |
| 6 | `POST /api/items` with valid body | **201**, new open item |
| 7 | `POST /api/items` with `"name": ""` | **400**, valid name required |
| 8 | `PATCH /api/items/2/claim` | **200**, status `claimed` |
| 9 | `PATCH /api/items/2/claim` again | **409**, already claimed |
| 10 | `DELETE /api/items/1` with `DEMO_ROLE=student` | **403** |
| 11 | `DELETE /api/items/1` with `DEMO_ROLE=admin` | **204**, no body |

Import `api-tests/Campus-Lost-Found-API.postman_collection.json` into Postman or Thunder Client (set `baseUrl` if not using port 3000).

**curl examples** (PowerShell uses `curl.exe` or `Invoke-RestMethod`):

```bash
curl -s http://localhost:3000/api/items
curl -s -X POST http://localhost:3000/api/items -H "Content-Type: application/json" -d "{\"name\":\"USB-C Charger\",\"description\":\"White 65W laptop charger\",\"location\":\"Engineering Building\",\"type\":\"found\"}"
curl -s -X PATCH http://localhost:3000/api/items/2/claim
```

## Known Limitations (in-memory storage, demo guard)

- Data is lost when the server restarts; there is no database.
- `DEMO_ROLE` is server-side configuration only — not real authentication; do not rely on client headers for authorization.
- No file uploads, user accounts, or pagination.

## Author

_Add your name and student/contact details here before submission._