# QA Test Automation Homework

## Overview

This repository contains my solutions to a QA test automation homework. It
covers manual test design, browser-based end-to-end testing, API testing, and
the bonus topics Docker and CI/CD. The automated suites use Playwright; the
applications under test are local, deterministic mocks.

## AI usage

Only the README files listed below are AI-generated. 

- [`README.md`](README.md) (this file)
- [`task-2-frontend-testing/README.md`](task-2-frontend-testing/README.md)
- [`task-2-frontend-testing/mock/Login/README.md`](task-2-frontend-testing/mock/Login/README.md)
- [`task-3-api-testing/README.md`](task-3-api-testing/README.md)

CI files are AI-assisted
## Tasks

### Task 1 — Manual testing

**Goal:** design manual test cases and a bug report for the "Add to Shopping
List" feature of the ALDI US webshop (`aldi.us`).

**Delivered:**

- [`test-cases.md`](task-1-manual-testing/test-cases.md) — three test cases:
  adding a single product, the logged-out restriction, and adding multiple
  products with persistence after a page refresh.
- [`bug-report.md`](task-1-manual-testing/bug-report.md) — a reusable bug
  report template and a sample bug. The sample was written for the assignment
  and was not actually filed.

There was no detailed specification for the feature, so the expected results
are based on normal webshop behaviour.

### Task 2 — Frontend E2E testing

**Goal:** cover a login flow with Playwright end-to-end tests.

**Delivered:**

- An Angular 22 mock login application in
  [`mock/Login`](task-2-frontend-testing/mock/Login).
- Two Chromium E2E tests in
  [`tests/login.spec.ts`](task-2-frontend-testing/tests/login.spec.ts):
  successful login and invalid password.
- Accessible, user-facing locators (`getByLabel`, `getByRole`), automatic
  application startup through Playwright's `webServer`, HTML reporting, and
  failure screenshots/traces.
- A manually triggered GitHub Actions workflow that supplies the credentials
  from repository secrets.

Setup, credentials, and commands are documented in the
[task README](task-2-frontend-testing/README.md).

### Task 3 — API testing

**Goal:** cover a task-management API with Playwright's API request support,
including both successful and error responses.

**Delivered:**

- A deterministic, stateless Express mock API in
  [`mock/index.js`](task-3-api-testing/mock/index.js).
- Eight API tests in
  [`tests/tasks.spec.js`](task-3-api-testing/tests/tasks.spec.js): four
  positive and four negative cases across `POST`, `GET`, `PUT`, and `DELETE`.
- Automatic mock startup through `webServer`, HTML reporting, and a manually
  triggered GitHub Actions workflow.

Details are documented in the
[task README](task-3-api-testing/README.md).

### Bonus — Docker and CI/CD

Two written bonus answers:

- [`docker.md`](task-bonus/docker.md) — what Docker is, how it helps QA
  engineers, and a Docker Compose example with separate mock API and test
  runner images.
- [`ci-integrations.md`](task-bonus/ci-integrations.md) — CI/CD for QA,
  pipeline steps, GitHub Actions, and branch protection.

## Project structure

```text
.
├── .github/
│   └── workflows/
│       ├── task-2-frontend-tests.yml
│       └── task-3-api-tests.yml
├── task-1-manual-testing/
│   ├── bug-report.md
│   └── test-cases.md
├── task-2-frontend-testing/
│   ├── mock/
│   │   └── Login/              # Angular 22 mock login application
│   ├── tests/
│   │   └── login.spec.ts       # 2 Playwright E2E tests
│   ├── .env.example
│   ├── package.json
│   ├── playwright.config.ts
│   └── README.md
├── task-3-api-testing/
│   ├── mock/
│   │   └── index.js            # Express mock API
│   ├── tests/
│   │   └── tasks.spec.js       # 8 Playwright API tests
│   ├── package.json
│   ├── playwright.config.js
│   └── README.md
├── task-bonus/
│   ├── ci-integrations.md
│   └── docker.md
└── README.md
```

Task 1 and the bonus answers are documentation-only. The two automated tasks
are self-contained, with their own dependencies and Playwright configuration.
Generated directories such as `node_modules/`, `playwright-report/`, and
`test-results/` are not part of the source tree.

## Running the tests

### Task 2 — Frontend

```bash
cd task-2-frontend-testing
cp .env.example .env
cp mock/Login/src/environments/environment.example.ts mock/Login/src/environments/environment.ts
npm install
npm --prefix mock/Login install
npx playwright install chromium
npm test
```

The two credential files must contain the same values. See the
[task README](task-2-frontend-testing/README.md) for details.

### Task 3 — API

```bash
cd task-3-api-testing
npm install
npm test
```

Playwright starts the mock API automatically. No browser installation is
needed.

## CI workflows

Both workflows are triggered manually with `workflow_dispatch`; they do not run
on pushes or pull requests.

- [`task-2-frontend-tests.yml`](.github/workflows/task-2-frontend-tests.yml) —
  runs the Chromium login suite on Ubuntu with Node.js 22. It requires the
  `VALID_USERNAME` and `VALID_PASSWORD` repository secrets.
- [`task-3-api-tests.yml`](.github/workflows/task-3-api-tests.yml) — runs the
  API suite on Ubuntu with Node.js 22 and starts the mock automatically.

Both workflows upload the Playwright report and test results as artifacts,
retained for seven days.

