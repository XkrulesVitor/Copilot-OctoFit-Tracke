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

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — passed (5 tests). Failures indicate model validation/defaults or idempotent seed behavior do not meet the data contract.
- API command: `npm run test:api --prefix octofit-tracker/backend` — passed (4 tests). Failures indicate request validation/status codes, persistence/listing, leaderboard aggregation/ranking, or user-specific workout suggestions violate the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — passed (15 tests). Failures indicate a route does not fetch/render its API response or misses accessible loading, empty, or error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — passed. Failures indicate backend TypeScript compilation or type checking errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — passed. Failures indicate frontend TypeScript or Vite production-build errors.
