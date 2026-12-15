# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route-specific React components focused on rendering and use the shared API client for relative `/api` requests. Each capability exposes accessible loading, error, empty, and success states.
- Logic tier decision: Keep API behavior in explicit service functions called by thin Express routes. Validate request shape and references in the service layer, returning deliberate 4xx responses for invalid or missing resources.
- Data tier decision: Express required fields, basic constraints, and defaults in the Mongoose schemas; keep stable demo records idempotent through seed upserts without clearing unrelated data.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and positive `minutes`; validate ObjectId syntax and that both records exist before creating an activity. Store references, trimmed type, minutes, computed points (one point per minute), and the creation timestamp.
- Team management approach: Require non-empty `name` and `mascot`, default missing members to an empty array, validate member IDs and existence, and return created/listed team fields.
- Leaderboard approach: Aggregate activity points by team, associate totals with team names, sort descending by points (team name breaks ties), then assign 1-based ranks.
- Workout suggestions approach: Find the requested user by normalized email, use their latest activity when available or their fitness goal otherwise, order matching workouts first, and include a reason for each suggestion. Return 404 for an unknown user.

## Smallest safe implementation order

1. Establish the data contract first: model required fields, defaults, and seed upsert behavior. Keep the seed non-destructive and verify that moving a seeded user removes only that user's membership from the previous team.
2. Implement each API capability in the service layer, then keep its Express route limited to request/response handling. Start with activity and team validation, then leaderboard aggregation, then user-specific workout suggestions.
3. Implement or update the React route components against the shared API client. Verify loading, error, empty, and success states for each capability without moving API or persistence logic into the presentation tier.
4. Run the focused contract suites, then the complete backend and frontend suites and both builds. Do not expand scope into authentication.

## Test plan

- Data contract: `npm run test:data --prefix octofit-tracker/backend` — baseline passed (5 tests). Failures indicate model validation/defaults or idempotent seed behavior do not meet the data contract.
- API contract: `MONGOMS_SYSTEM_BINARY=/usr/bin/mongod npm run test:api --prefix octofit-tracker/backend` — baseline passed (4 tests). Failures indicate request validation/status codes, persistence/listing, leaderboard aggregation/ranking, or user-specific workout suggestions violate the API contract. In this environment the unmodified `npm test --prefix octofit-tracker/backend` command timed out while starting `MongoMemoryServer` (4 API tests skipped), then reported a teardown error because the server instance was never created; using the installed system MongoDB binary avoids that startup failure.
- Presentation contract: `npm test --prefix octofit-tracker/frontend` — baseline passed (15 tests). Failures indicate a route does not fetch/render its API response or misses accessible loading, empty, or error states.
- Backend build: `npm run build --prefix octofit-tracker/backend` — baseline passed. Failures indicate backend TypeScript compilation or type checking errors.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — baseline passed. Failures indicate frontend TypeScript or Vite production-build errors.
