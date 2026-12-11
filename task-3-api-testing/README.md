# Task 3 — API Testing with Playwright

One consolidated Playwright spec covers the four task-management endpoints with
**one positive and one negative test per endpoint (8 tests)**. IDs are fixed:
**id `1` is the success case, id `2` returns `404 Not Found`**. The mock in
[`mock/`](mock/) was adjusted to this deterministic behaviour.

## Quick start

```bash
cd task-3-api-testing
npm install
npx playwright test
```

Playwright starts the mock automatically through `webServer` in
[`playwright.config.js`](playwright.config.js). No browser download is required:
the suite uses Playwright's `request` fixture only.

```bash
npm run test:report   # open the HTML report from the last run
npm run mock          # start the mock manually on http://127.0.0.1:9999
```

## GitHub Actions (manual)

The workflow
[`.github/workflows/task-3-api-tests.yml`](../.github/workflows/task-3-api-tests.yml)
runs the suite on a GitHub-hosted Ubuntu runner. It has a **manual trigger only**
(`workflow_dispatch`), so it does not consume Actions minutes on every push.

1. Push the workflow file to the default branch (`main`).
2. On GitHub, open **Actions → Task 3 - API tests**.
3. Click **Run workflow**, keep `main` selected, and confirm.

No secrets or browser installation are required. The job installs the npm
dependencies, starts the mock through Playwright's `webServer`, runs the 8
tests, and uploads the HTML report and traces as the
`task-3-playwright-report` artifact (kept for 7 days). A run normally takes
1–2 minutes; on a private repository it counts toward the account's free
Actions minutes.

## Project layout

```text
task-3-api-testing/
├── mock/
│   ├── index.js                  # deterministic mock: id 1 = success, id 2 = 404
│   └── package.json
├── tests/
│   └── tasks.spec.js             # all 8 endpoint tests
├── playwright.config.js
├── package.json
└── README.md
```

## Mock behaviour

The mock is rule-based and has no persistence. Id `1` is the success case and
every other id behaves like id `2`:

| Request | Result |
|---|---|
| `POST /tasks` with a valid title | `201` + created task with id `1` |
| `POST /tasks` without a title | `400` + validation error |
| `GET /tasks/1` | `200` + seeded task |
| `GET /tasks/2` | `404` + error |
| `PUT /tasks/1` | `200` + updated task |
| `PUT /tasks/2` | `404` + error |
| `DELETE /tasks/1` | `204` + empty body |
| `DELETE /tasks/2` | `404` + error |

Seeded task returned by `GET /tasks/1`:

```json
{
  "id": 1,
  "title": "Sample task",
  "description": "Seeded task",
  "status": "todo"
}
```

## Expected status codes and responses

### POST /tasks

Positive request:

```json
{
  "title": "Write API tests",
  "description": "Cover the task endpoints",
  "status": "todo"
}
```

| Case | Request | Status | Response body |
|---|---|---|---|
| Positive | Valid task above | `201 Created` | `{"id":1,"title":"Write API tests","description":"Cover the task endpoints","status":"todo"}` |
| Negative | `{"description":"A task without a title"}` | `400 Bad Request` | `{"error":"Title is required"}` |

### GET /tasks/{id}

| Case | Request | Status | Response body |
|---|---|---|---|
| Positive | `GET /tasks/1` | `200 OK` | Seeded task (id `1`) |
| Negative | `GET /tasks/2` | `404 Not Found` | `{"error":"Task not found"}` |

### PUT /tasks/{id}

Positive request body:

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "done"
}
```

| Case | Request | Status | Response body |
|---|---|---|---|
| Positive | `PUT /tasks/1` | `200 OK` | `{"id":1,"title":"Updated title","description":"Updated description","status":"done"}` |
| Negative | `PUT /tasks/2` | `404 Not Found` | `{"error":"Task not found"}` |

### DELETE /tasks/{id}

| Case | Request | Status | Response body |
|---|---|---|---|
| Positive | `DELETE /tasks/1` | `204 No Content` | Empty |
| Negative | `DELETE /tasks/2` | `404 Not Found` | `{"error":"Task not found"}` |

## Test coverage

| Endpoint | Positive test | Negative test |
|---|---|---|
| `POST /tasks` | Valid title → `201` + created task | Missing title → `400` + error |
| `GET /tasks/1` vs `/tasks/2` | Existing id → `200` + task | Unknown id → `404` + error |
| `PUT /tasks/1` vs `/tasks/2` | Existing id → `200` + updated task | Unknown id → `404` + error |
| `DELETE /tasks/1` vs `/tasks/2` | Existing id → `204` + empty body | Unknown id → `404` + error |
| **Total** | **4 tests** | **4 tests** |

Latest run: **8 passed**, with no skipped tests.

## Sample code

All tests live in [`tests/tasks.spec.js`](tests/tasks.spec.js). The key
assertions for each endpoint are shown below.

### POST /tasks

```js
// Positive: create a task
const created = await request.post('/tasks', { data: NEW_TASK });
expect(created.status()).toBe(201);
expect(await created.json()).toEqual({ id: 1, ...NEW_TASK });

// Negative: title is required
const invalid = await request.post('/tasks', {
  data: { description: 'A task without a title' },
});
expect(invalid.status()).toBe(400);
expect(await invalid.json()).toEqual({ error: 'Title is required' });
```

### GET /tasks/{id}

```js
// Positive: id 1 exists
const found = await request.get('/tasks/1');
expect(found.status()).toBe(200);
expect(await found.json()).toEqual(SEEDED_TASK);

// Negative: id 2 does not exist
const notFound = await request.get('/tasks/2');
expect(notFound.status()).toBe(404);
expect(await notFound.json()).toEqual({ error: 'Task not found' });
```

### PUT /tasks/{id}

```js
// Positive: update id 1
const updated = await request.put('/tasks/1', { data: UPDATED_TASK });
expect(updated.status()).toBe(200);
expect(await updated.json()).toEqual({ id: 1, ...UPDATED_TASK });

// Negative: id 2 does not exist
const notFound = await request.put('/tasks/2', { data: UPDATED_TASK });
expect(notFound.status()).toBe(404);
expect(await notFound.json()).toEqual({ error: 'Task not found' });
```

### DELETE /tasks/{id}

```js
// Positive: delete id 1
const deleted = await request.delete('/tasks/1');
expect(deleted.status()).toBe(204);
expect(await deleted.text()).toBe('');

// Negative: id 2 does not exist
const notFound = await request.delete('/tasks/2');
expect(notFound.status()).toBe(404);
expect(await notFound.json()).toEqual({ error: 'Task not found' });
```

## Design notes

- **Fixed ids instead of UUIDs.** Using `1` and `2` makes the positive and
  negative cases easy to read and keeps the mock deterministic.
- **Rule-based mock.** The mock does not persist changes: `DELETE /tasks/1`
  returns `204` without removing the seeded task, and `GET /tasks/1` still
  returns `200`. This keeps every test independent of execution order and safe
  to run in parallel.
- **Exact body assertions.** Response bodies are compared with `toEqual`, so
  accidental contract changes are caught.
- **Headers are asserted too.** `Content-Type` is checked on JSON responses, and
  the absence of a body/content type is checked on `204`.
- **Failures are diagnosable.** Traces are retained on failure and an HTML
  report is generated.
