# Task 3 — API Testing with Playwright

## Overview

This project contains a Playwright API test suite for a small task-management
mock API. The suite exercises four task endpoints with one positive and one
negative test per endpoint: **8 tests in total** (4 positive, 4 negative).

The API is implemented as a local Express mock and is intentionally
deterministic, stateless, and rule-based. It is a test double, not a persistent
CRUD service. Playwright drives it through its built-in `request` fixture, so no
browser is required.

## Architecture and project structure

- [`mock/index.js`](mock/index.js) — Express mock server on port `9999`.
- [`tests/tasks.spec.js`](tests/tasks.spec.js) — all eight API tests.
- [`playwright.config.js`](playwright.config.js) — base URL, automatic mock
  startup, parallel execution, and reporting.
- `.github/workflows/task-3-api-tests.yml` — manual GitHub Actions workflow.

```text
task-3-api-testing/
├── mock/
│   ├── index.js
│   └── package.json
├── tests/
│   └── tasks.spec.js
├── playwright.config.js
├── package.json
└── README.md
```

The mock has its own manifest, but the scripts used by this project are defined
in the root [`package.json`](package.json). The tests do not rely on persisted
state: every request is evaluated against fixed rules. This makes the tests
independent of execution order and safe to run in parallel.

## Prerequisites

- Node.js 22 or newer and npm. The CI workflow uses Node.js 22.
- Port `9999` for the mock server. Playwright starts it automatically; a
  compatible server already running there is reused during local runs.
- No browser, database, repository secrets, or global Playwright installation
  is required.

## Installation

From the repository root:

```bash
cd task-3-api-testing
npm install
```

This installs Playwright and Express. The root package includes Express, so a
second `npm install` inside `mock/` is not needed. Do **not** run
`npx playwright install`: these tests use Playwright's HTTP request API, not a
browser.

## Running tests

From `task-3-api-testing`:

```bash
npm test
```

`npm run test:api` is an equivalent alias. Playwright starts the mock
automatically through `webServer` in
[`playwright.config.js`](playwright.config.js):

- it runs `node mock/index.js` with `task-3-api-testing` as the working
  directory;
- it waits up to 30 seconds for `http://127.0.0.1:9999/` to respond;
- it stops the mock after the test run.

A server already running on port `9999` is reused during local runs. In CI,
Playwright always starts a fresh server.

Useful commands:

```bash
npm run test:report   # open the HTML report from the last run
npm run mock          # start the mock manually on http://127.0.0.1:9999
```

The HTML report is written to `playwright-report/`. Failure traces are retained
in `test-results/` on failed tests.

## Mock API behaviour

The mock is an Express application with JSON body parsing and no persistence.
Its rules are:

| Request | Behaviour |
|---|---|
| `GET /` | `200 OK` with `{"status":"ok","message":"Working..."}`. Used by Playwright's `webServer` readiness check. |
| `POST /tasks` | Valid title → `201 Created` with a simulated task using ID `1`. No task is stored. |
| `GET /tasks/1` | `200 OK` with the predefined seeded task. |
| `GET /tasks/{id}` | `404 Not Found` for every ID other than `1`. |
| `PUT /tasks/1` | `200 OK` with a copy of the seeded task. Provided string fields replace the seeded values. No change is persisted. |
| `PUT /tasks/{id}` | `404 Not Found` for every ID other than `1`. |
| `DELETE /tasks/1` | `204 No Content` with an empty body. The seeded task is not removed. |
| `DELETE /tasks/{id}` | `404 Not Found` for every ID other than `1`. |

For `POST /tasks`, `title` must be a string whose trimmed value is non-empty.
It is trimmed in the response. A missing, non-string, or whitespace-only title
returns `400 Bad Request` with `{"error":"Title is required"}`. If
`description` or `status` is not a string, the response uses `""` and
`"todo"` respectively.

Seeded task returned by `GET /tasks/1`:

```json
{
  "id": 1,
  "title": "Sample task",
  "description": "Seeded task",
  "status": "todo"
}
```

The lack of state is intentional. A successful `POST` always returns ID `1` and
does not add to a collection. `PUT` and `DELETE` do not modify the seeded task,
so a subsequent `GET /tasks/1` still returns the same data. There is no CRUD
state to clean up between tests, which keeps the suite deterministic and
parallel-safe.

## Endpoint coverage and expected responses

The suite contains exactly the following tests from
[`tests/tasks.spec.js`](tests/tasks.spec.js). Each test asserts the HTTP status
code and the response body; no other response properties are asserted.

### POST /tasks

| Test | Request body | Expected status | Asserted response body |
|---|---|---|---|
| Positive: creates a task and returns `201` | `{"title":"Write API tests","description":"Cover the task endpoints","status":"todo"}` | `201 Created` | `{"id":1,"title":"Write API tests","description":"Cover the task endpoints","status":"todo"}` |
| Negative: returns `400` when the title is missing | `{"description":"A task without a title"}` | `400 Bad Request` | `{"error":"Title is required"}` |

### GET /tasks/{id}

| Test | Request | Expected status | Asserted response body |
|---|---|---|---|
| Positive: returns the task for ID `1` | `GET /tasks/1` | `200 OK` | `{"id":1,"title":"Sample task","description":"Seeded task","status":"todo"}` |
| Negative: returns `404` for ID `2` | `GET /tasks/2` | `404 Not Found` | `{"error":"Task not found"}` |

### PUT /tasks/{id}

| Test | Request body | Expected status | Asserted response body |
|---|---|---|---|
| Positive: updates the task for ID `1` and returns `200` | `{"title":"Updated title","description":"Updated description","status":"done"}` | `200 OK` | `{"id":1,"title":"Updated title","description":"Updated description","status":"done"}` |
| Negative: returns `404` for ID `2` | `{"title":"Updated title","description":"Updated description","status":"done"}` | `404 Not Found` | `{"error":"Task not found"}` |

### DELETE /tasks/{id}

| Test | Request | Expected status | Asserted response body |
|---|---|---|---|
| Positive: deletes the task for ID `1` and returns `204` | `DELETE /tasks/1` | `204 No Content` | Empty body (`response.text()` equals `''`) |
| Negative: returns `404` for ID `2` | `DELETE /tasks/2` | `404 Not Found` | `{"error":"Task not found"}` |

The GET, PUT, and DELETE negative tests use ID `2`, while the POST negative test
omits the title. The mock returns the same `404` response for any ID other than
`1`. The `GET /` health endpoint and the mock's additional
validation/defaulting rules are not part of the eight-test coverage.

## Playwright implementation

The tests use Playwright's built-in `request` fixture. It provides an isolated
API request context that sends HTTP requests directly, without a page or browser
context, and is bound to the configured `baseURL`.

- `baseURL` is configured as `http://127.0.0.1:9999`, so requests use relative
  paths such as `/tasks/1`.
- The tests use `request.post`, `request.get`, `request.put`, and
  `request.delete`. The `data` option sends a JSON request body.
- Status codes are checked with `expect(response.status()).toBe(...)`.
- JSON responses are checked with `expect(await response.json()).toEqual(...)`,
  which asserts deep equality with the expected body.
- The `204` response is checked for an empty body with
  `expect(await response.text()).toBe('')`.
- Positive tests assert that valid requests succeed with the expected status and
  body. Negative tests assert error handling: `400` for a missing title and
  `404` for an unknown ID. Each endpoint has one of each, giving four positive
  and four negative tests.
- `fullyParallel` is enabled in the Playwright configuration. The stateless mock
  makes parallel execution safe.

Example from the suite:

```js
test('negative: returns 400 when the title is missing', async ({ request }) => {
  const response = await request.post('/tasks', {
    data: { description: 'A task without a title' },
  });

  expect(response.status()).toBe(400);
  expect(await response.json()).toEqual({ error: 'Title is required' });
});
```

## CI integration

The workflow
[`.github/workflows/task-3-api-tests.yml`](../.github/workflows/task-3-api-tests.yml)
runs the suite on a GitHub-hosted `ubuntu-latest` runner with Node.js 22. It is
triggered manually with `workflow_dispatch`; it does not run on pushes or pull
requests. To start it, open **Actions → Task 3 - API tests → Run workflow** on
GitHub.

The job:

1. Checks out the repository.
2. Installs Node.js 22.
3. Installs the npm dependencies in `task-3-api-testing`.
4. Runs `npx playwright test` with `CI=true`. Playwright starts the mock
   automatically through its `webServer` configuration.
5. Uploads the HTML report and test results as the
   `task-3-playwright-report` artifact. The upload runs even when tests fail,
   and the artifact is retained for seven days.

No repository secrets or browser installation are required.

## Design decisions

- **Stateless, rule-based mock.** The mock keeps no task collection and never
  mutates its seeded task. This makes every test independent of execution order
  and suitable for parallel runs.
- **Fixed ID convention.** ID `1` is the success case; ID `2` is used as the
  representative missing ID. The mock returns `404` for every ID other than `1`.
- **HTTP contract assertions.** Tests assert status codes and exact response
  bodies. No other response properties are currently checked.
- **No browser.** Playwright's `request` fixture exercises the API directly, so
  browser installation and UI infrastructure are unnecessary.
- **Failure diagnostics.** An HTML report is generated after a run, and traces
  are retained for failed tests. CI uploads both the report and test results for
  seven days.
- **Manual CI execution.** The workflow is intentionally started on demand and
  does not run automatically on every push or pull request.
