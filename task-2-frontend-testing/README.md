# Task 2 — Frontend E2E Testing with Playwright

A minimal Angular login page (`mock/Login`) and an executable Playwright
end-to-end suite in `tests/`. The suite covers a **successful login** and a
**failed login caused by an invalid password**.

## Login behaviour

| Item | Value |
|---|---|
| Page | `/` |
| Valid username | (see environment) |
| Valid password | (see environment) |
| Success | The login form is replaced by `Welcome, admin!` |
| Failure | The form stays visible and shows `Invalid username or password.` |

There is no CSS and the authentication logic is intentionally hardcoded, so the
mock stays deterministic and the tests stay focused on user-visible behaviour.

## Environment variables

Credentials are read from a local `.env` file (gitignored). Copy `.env.example` to `.env` and adjust. In CI they come from repository secrets.

Prerequisites: Node.js 18.13+ (Node 22 is used in CI) and npm.

```bash
cd task-2-frontend-testing
npm install
npm --prefix mock/Login install
npx playwright install chromium
```

The first `npm install` installs Playwright, and the second installs the
Angular application's dependencies. On Linux CI, use
`npx playwright install --with-deps chromium` to install browser system
dependencies as well.

## Run the tests

```bash
npm test
```

Playwright's `webServer` configuration starts the Angular dev server
automatically at `http://127.0.0.1:4200` and stops it after the run, so there is
no need to start the app manually.

Useful commands:

```bash
npm run test:headed    # watch the browser while the tests run
npm run test:report    # open the HTML report from the last run
npm run app            # start the Angular app manually on port 4200
```

If the app is already running on port 4200, Playwright reuses it locally.

## Test coverage

All tests live in [`tests/login.spec.ts`](tests/login.spec.ts).

| Test | Steps | Expected result |
|---|---|---|
| Successful login | Enter valid credentials and submit | Welcome message is shown, no error is present |
| Invalid password | Enter valid username / `wrong-password` and submit | `Invalid username or password.` is shown, the login form remains visible |

The tests use accessible selectors (`getByLabel`, `getByRole`) only, so they
check what a user sees rather than Angular internals. Traces and screenshots are captured only on failure, and an HTML
report is generated in `playwright-report/`.

## Project layout

```text
task-2-frontend-testing/
├── mock/
│   └── Login/                 # Angular 17 mock application
│       └── src/app/
│           ├── app.component.ts       # hardcoded login logic
│           ├── app.component.html     # login form and result states
│           └── app.component.spec.ts  # minimal unit tests
├── tests/
│   └── login.spec.ts          # Playwright E2E tests
├── playwright.config.ts       # browser, base URL, webServer, reporting
├── package.json
└── README.md
```

## GitHub Actions (manual)

The workflow
[`.github/workflows/task-2-frontend-tests.yml`](../.github/workflows/task-2-frontend-tests.yml)
runs the suite on a GitHub-hosted Ubuntu runner. It is triggered manually with
`workflow_dispatch`:

1. Push the workflow file to the default branch (`main`).
2. On GitHub, open **Actions → Task 2 - Frontend tests**.
3. Click **Run workflow**, keep `main` selected, and confirm.

The job installs both package trees, installs Chromium with its system
dependencies, runs the Playwright tests, and uploads the HTML report and failure
traces as the `task-2-playwright-report` artifact (kept for 7 days).
