# Companies Rating

A small demo project with a Spring Boot backend (Java 21) and a React frontend. The app lets users create companies and submit ratings (1-5) as current or former employees.

This README explains how to run the project locally (dev) and with Docker Compose (Postgres + backend + frontend), how Flyway migrations are applied, example API calls, and privacy notes about storing voter emails.

## Project layout

- `pom.xml` — Maven build for Spring Boot backend
- `src/main/java` — Spring Boot code (entities, repositories, services, controllers)
- `src/main/resources/db/migration` — Flyway migrations (V1/V2/V3)
- `frontend/` — React frontend (dev server and Docker build)
- `docker-compose.yml` — orchestrates Postgres, backend and frontend (nginx)

## Requirements

- Java 21 (for local backend builds) and Maven, or Docker (recommended for a quick demo)
- Node 18+ and npm (for frontend dev mode)
- Docker + Docker Compose (for containerized run)

## Running locally (development)

### Backend (Spring Boot)

Open a terminal and run:

```cmd
cd companies-rating
mvnw.cmd -DskipTests package
mvnw.cmd -DskipTests spring-boot:run
```

This starts the backend on http://localhost:8098 using the `default` profile (in-memory H2 DB by default).

### Frontend (React dev server)

Open another terminal and run:

```cmd
cd companies-rating\frontend
npm install
npm start
```

The dev server runs at http://localhost:3000 and proxies API requests beginning with `/api` to the backend (http://localhost:8098).

## Running with Docker Compose (recommended for full demo)

This runs Postgres + Spring Boot + frontend (nginx serving the built React app and proxying `/api` to the backend).

From the project root:

```cmd
cd companies-rating
docker compose down -v
docker compose up --build
```

- Frontend will be available at: http://localhost:3000
- Backend API at: http://localhost:8098/api
- Postgres runs in the `db` service with credentials set in `docker-compose.yml` (user: `rating`, password: `ratingpass`, db: `rating`).

To stop and remove containers and volumes:

```cmd
docker compose down -v
```

## Flyway migrations

Migrations live in `src/main/resources/db/migration` and are applied automatically when Spring Boot starts with Flyway enabled.

- `V1__init.sql` — creates `companies` and `ratings` tables

To inspect which migrations were applied (when using Docker Compose):

```cmd
docker compose exec db psql -U rating -d rating -c "SELECT installed_rank, version, description, success, installed_on FROM flyway_schema_history ORDER BY installed_rank;"
```

To view table definition or data:

```cmd
docker compose exec db psql -U rating -d rating -c "\d+ ratings"
docker compose exec db psql -U rating -d rating -c "SELECT id, name FROM companies;"
```

## API endpoints (selected)

- `POST /api/companies` — create company
  - Body: `{ "name": "ACME", "description": "..." }`
- `GET /api/companies` — list companies (includes averageRating and ratingCount)
- `GET /api/companies/{id}` — company details
- `POST /api/companies/{id}/ratings` — submit rating
  - Body: `{ "score": 5, "email": "user@example.com", "currentEmployee": true, "comment": "..." }`
- `GET /api/companies/{id}/ratings` — list ratings for a company

Example curl to submit a rating:

```cmd
curl -X POST http://localhost:8098/api/companies/1/ratings -H "Content-Type: application/json" -d "{\"score\":5,\"email\":\"john@example.com\",\"currentEmployee\":true,\"comment\":\"Nice place\"}"
```

## Frontend notes

- The React dev server proxies `/api` to the backend for development convenience (see `frontend/package.json` -> `proxy`).
- The production frontend build is served by nginx in the Docker Compose setup and proxies `/api` to the backend service inside the compose network.
- The `Give a rating` form now requires an email and includes client-side validation. Ratings show a masked email in the list (privacy-aware display).

## Privacy and data handling

- Currently the app stores the voter's email in the `ratings.voter_email` column. If this app is used beyond a demo, consider the following changes for better privacy:
  - Store a hash of the email instead of the raw email (one-way) to prevent plaintext PII storage.
  - Add a privacy notice in the UI and obtain consent for storing the email.
  - Consider rate-limiting or one-vote-per-email policies (implement server-side checks if needed).

If you want, I can change the implementation to store an HMAC/SHA-256 hash of the email instead of the email itself and add a migration for that.

## Development tips and troubleshooting

- If `react-scripts` is not found, ensure you ran `npm install` in `frontend/` and you run `npm start` from that folder.
- If Flyway fails because of an existing schema, either adjust the migrations or wipe the Postgres volume and re-run Docker Compose (safe for local demos).
- If the backend complains about DB connection on startup, wait a few seconds and check `docker compose ps` and the db logs (`docker compose logs -f db`).

