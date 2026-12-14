# Task 2 — Frontend E2E Testing with Playwright

## Overview

This task contains a Playwright end-to-end test suite for a small mock login
application. The suite runs in Chromium and verifies two user journeys:

- a successful login with valid credentials;
- a failed login with a valid username and an invalid password.

The tests live in [`tests/login.spec.ts`](tests/login.spec.ts). The application
under test is an Angular 22 mock located in [`mock/Login`](mock/Login).

## Application and testing architecture

The Angular application has a single standalone root component with a minimal
login form: a labelled username field, a labelled password field, and a
**Login** button. It deliberately has no backend, no persistence, and no custom
styling. The submitted username and password are compared with the values
compiled from `mock/Login/src/environments/environment.ts`:

- if both values match, the form is replaced by a `Welcome, <username>!`
  heading and a logout button;
- otherwise the form remains visible and an alert with the text
  `Invalid username or password.` is shown.

The mock is used instead of a real authentication service to keep the tests
deterministic and independent of external systems. It also allows the suite to
cover both the positive and negative login paths without managing remote test
accounts or network state.

Playwright drives the application in a real Chromium browser:

1. The `webServer` configuration starts the Angular development server at
   `http://127.0.0.1:4200` and waits until it is ready.
2. Each test opens `/` using the configured `baseURL`.
3. The tests fill the username and password fields with `getByLabel` and click
   the **Login** button with `getByRole`.
4. Assertions check the visible headings and the alert with `getByRole`.

Accessible locators are used intentionally. They describe the page the way a
user or assistive technology sees it, remain stable when the DOM structure or
CSS changes, and fail if the form loses its labels or semantic roles.

Playwright and the Angular application use separate credential sources, both of
which must be configured. They are described in the next section.

## Prerequisites

- Node.js 22 or newer and npm (the CI workflow uses Node.js 22).
- Playwright's Chromium browser.
- Network access for npm packages and the browser download.

## Environment configuration

Two local, gitignored files are required. Their credential values must match,
because the positive test submits the Playwright credentials to the Angular
application.

Start from the repository root, enter the task directory, and create both files
from their examples:

```bash
cd task-2-frontend-testing
cp .env.example .env
cp mock/Login/src/environments/environment.example.ts mock/Login/src/environments/environment.ts
```

### 1. Playwright credentials (`.env`)

[`playwright.config.ts`](playwright.config.ts) reads `.env` from the project
directory and exposes `VALID_USERNAME` and `VALID_PASSWORD` to the tests.
Set your own values in `.env`, for example:

```dotenv
VALID_USERNAME=qa-user
VALID_PASSWORD=qa-password
```

Environment variables that already exist in the process take precedence over
values from `.env`; this is how CI supplies the secrets.

### 2. Angular application credentials (`environment.ts`)

The Angular application in `mock/Login` imports
`src/environments/environment.ts`. Use the same values as in `.env`:

```ts
export const environment = {
  validUsername: 'qa-user',
  validPassword: 'qa-password',
};
```

The comparison is case-sensitive and exact. Keep the values in both files in
sync; if the Angular application has different credentials, the successful
login test cannot pass.

In GitHub Actions, the workflow generates `environment.ts` from the
`VALID_USERNAME` and `VALID_PASSWORD` repository secrets and passes the same
values to Playwright, so no local files are needed in CI.

## Installation

From the `task-2-frontend-testing` directory, install the dependencies:

```bash
npm install
npm --prefix mock/Login install
npx playwright install chromium
```

The first install adds Playwright, the second installs the Angular
application's dependencies, and the last downloads Chromium. On Linux, install
the browser's operating-system dependencies as well:

```bash
npx playwright install --with-deps chromium
```

## Running tests

Run these commands from the `task-2-frontend-testing` directory:

| Command | Purpose |
|---|---|
| `npm test` | Run the E2E suite headlessly in Chromium |
| `npm run test:headed` | Run the suite with a visible browser |
| `npm run test:report` | Open the HTML report from the last run |
| `npm run app` | Start the Angular application manually |

`npm test` is sufficient for a normal run: Playwright's `webServer`
configuration starts the Angular development server automatically and stops it
after the tests finish. If a server is already running on port 4200, it is
reused locally; in CI, Playwright always starts a fresh server.

To start the application manually, use `npm run app` and open
`http://localhost:4200`. A test run will reuse this server locally.

An HTML report is written to `playwright-report/`. Traces and screenshots are
captured only on failure and stored in `test-results/`.

## Test coverage

The suite contains exactly two E2E scenarios, both defined in
[`tests/login.spec.ts`](tests/login.spec.ts):

| Scenario | Input | Expected result |
|---|---|---|
| Successful login | `VALID_USERNAME` and `VALID_PASSWORD` from the environment | The `Welcome, <username>!` heading is visible and the alert is hidden |
| Invalid password | The valid username and the literal password `wrong-password` | The alert shows `Invalid username or password.`, the **Login** heading remains visible, and the welcome heading is hidden |

No other E2E scenarios are covered.

The mock application also contains minimal Karma/Jasmine unit tests in
`mock/Login/src/app/app.component.spec.ts`; this README focuses on the
Playwright suite.

## Project structure

```text
.
├── .github/
│   └── workflows/
│       └── task-2-frontend-tests.yml
└── task-2-frontend-testing/
    ├── .env.example
    ├── package.json
    ├── playwright.config.ts
    ├── README.md
    ├── tests/
    │   └── login.spec.ts
    └── mock/
        └── Login/
            ├── angular.json
            ├── package.json
            └── src/
                ├── app/
                │   ├── app.component.ts
                │   ├── app.component.html
                │   └── app.component.spec.ts
                └── environments/
                    └── environment.example.ts
```

`.env` and `src/environments/environment.ts` are created locally from the
examples and are intentionally not committed.

## CI/CD integration

The workflow
[`.github/workflows/task-2-frontend-tests.yml`](../.github/workflows/task-2-frontend-tests.yml)
runs the suite on a GitHub-hosted `ubuntu-latest` runner with Node.js 22.

It is triggered manually through `workflow_dispatch`; it does not run on pushes
or pull requests. To start a run, open **Actions → Task 2 - Frontend tests →
Run workflow** on GitHub.

The job:

1. Checks out the repository.
2. Installs Node.js 22.
3. Installs the Playwright dependencies in `task-2-frontend-testing`.
4. Generates `mock/Login/src/environments/environment.ts` from the
   `VALID_USERNAME` and `VALID_PASSWORD` repository secrets.
5. Installs the Angular application's dependencies.
6. Installs Chromium with `npx playwright install --with-deps chromium`.
7. Runs `npx playwright test` with `CI=true` and the credentials provided as
   environment variables.
8. Uploads the HTML report and test results as the
   `task-2-playwright-report` artifact. The upload runs even when tests fail,
   and the artifact is retained for seven days.

The workflow requires the `VALID_USERNAME` and `VALID_PASSWORD` repository
secrets to be configured before its first run.

## Design decisions

- **Mock application instead of a real backend.** A self-contained Angular
  fixture keeps the suite deterministic, fast, and independent of network or
  third-party availability.
- **Real browser-level tests.** Playwright exercises the same rendered UI a user
  would see, rather than testing component internals.
- **Accessible, user-facing locators.** `getByLabel` and `getByRole` keep the
  tests robust and validate that the form remains usable with labels and
  semantic roles.
- **Separate credential configuration.** Playwright and Angular have different
  configuration mechanisms; keeping them explicit avoids hidden coupling.
  Credentials are not committed, and CI generates both from the same secrets.
- **Single-command local execution.** The `webServer` integration removes the
  need to start the application manually before running the tests.
- **Diagnostics on failure.** Traces and screenshots are retained only when a
  test fails, and the HTML report makes failures easy to investigate.
- **Chromium-only scope.** The suite is intentionally focused on one browser to
  keep execution time low; additional browsers can be added as separate
  Playwright projects if cross-browser coverage is required.
- **Test fixture, not production authentication.** The credentials are compiled
  into the client-side Angular bundle and compared in the browser, which is
  acceptable only for this test mock.
