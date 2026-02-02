# Memtime – Take‑Home

React + TypeScript (Vite) solution for the Memtime interview API.

## What’s implemented

### 1) Clients → Projects → Tasks tree
- Fetches clients via `GET /clients` (paginated)
- For each client, fetches projects via `GET /clients/:id/projects` (paginated)
- For each project, fetches tasks via `GET /projects/:id/tasks` (paginated)
- **Lazy loading**: projects and tasks are only fetched when you expand a node (to help stay within the 15 req/min rate limit)
- Clicking a **task name** jumps to the Time Entries tab and pre-fills the form’s **Task ID** filter

### 2) Time entries list
- Fetches the authenticated user’s entries via `GET /time-entries` (paginated)
- Displays: **ID, Task ID, Comment, Start, End, Created At** (+ a duration helper)
- Client-side task filter (because the API does not expose a `taskId` filter parameter):
  - If you select a task from the tree, the table highlights that filter
  - Pagination still works on the underlying API page

### 3) Create / Update time entry form
- Create via `POST /time-entries`
- Update via `PUT /time-entries/:id`
- Validation:
  - `taskId` must be a positive number
  - `comment` required
  - `start` / `end` required and must be valid dates
  - `end` must be after `start`
- UX helpers:
  - Load an existing entry by ID to prefill for updating
  - Clicking a row in the time entries table loads that entry into the form and switches to **Update** mode
- Error handling:
  - Shows meaningful API messages (e.g. 404 not found, invalid JSON body)
  - Handles `429` with a friendly “rate limit exceeded” message

## Tech
- React + TypeScript + Vite
- TanStack React Query for fetching/caching

## Setup

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment variables

Create a `.env` file in the project root:

```bash
VITE_API_BASE_URL=https://interview-api.memtime-demo.deno.net/api/v1
VITE_API_KEY=YOUR_API_KEY_HERE
```

### 3) Run the app

```bash
npm run dev
```

Open the shown local URL.

## Notes on rate limiting

The API allows **15 requests / 60 seconds** per API key.

To reduce accidental throttling:
- The tree view lazy-loads projects/tasks only when expanded
- Pagination buttons are explicit (no auto-prefetch)

If you quickly expand many clients/projects, you can still hit the limit; in that case the UI will show a clear error message and you can retry.
