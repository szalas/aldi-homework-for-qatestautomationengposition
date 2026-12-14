# Angular Login Mock

## Overview

This directory contains a lightweight Angular 22 mock login application used as
the frontend under test by the Playwright E2E assignment in the parent
[`task-2-frontend-testing`](../..) project.

The application provides a small, deterministic UI for browser-level tests. It
has no authentication backend, no HTTP API, and no persistent session; all login
state lives in the browser and is lost on reload.

## Application functionality

The application consists of a standalone root component in
[`src/app/app.component.ts`](src/app/app.component.ts) and its template in
[`src/app/app.component.html`](src/app/app.component.html).

It provides:

- a login form with labelled, required **Username** and **Password** fields and
  a **Login** button;
- after a successful login, a `Welcome, <username>!` heading, the text
  `You are logged in.`, and a **Logout** button;
- after a failed login, the login form with an alert reading
  `Invalid username or password.`.

Credentials are validated in the browser against `validUsername` and
`validPassword` from `src/environments/environment.ts`. The comparison is exact
and case-sensitive. Logout clears the logged-in state and both input fields,
returning the page to its initial form.

This is a test fixture only. It does not call a server and does not represent a
real authentication implementation.

## Prerequisites

- Node.js 22 or newer and npm (the parent CI workflow uses Node.js 22).
- Chrome or Chromium if you intend to run the Karma unit tests.

A global Angular CLI installation is not required. `@angular/cli` is a local
development dependency, and the npm scripts use it after installation.

## Environment configuration

The application requires a local file at
`src/environments/environment.ts`. Create it from
[`src/environments/environment.example.ts`](src/environments/environment.example.ts):

```bash
cp src/environments/environment.example.ts src/environments/environment.ts
```

Then replace the placeholders with test-only credentials:

```ts
export const environment = {
  validUsername: 'test-user',
  validPassword: 'test-password',
};
```

These values must match `VALID_USERNAME` and `VALID_PASSWORD` in the parent
Playwright project's `.env` file, because the positive E2E test submits those
credentials to this form. See the parent [`README.md`](../../README.md) for the
Playwright configuration.

`environment.ts` is gitignored, as is the parent `.env`. Do not commit either
file or real passwords. The mock compares credentials in client-side code, so
the values are included in the built JavaScript bundle.

The parent GitHub Actions workflow generates `environment.ts` from repository
secrets. A local build or test run needs the file to be created manually, as
shown above.

## Installation

Run from this directory (`task-2-frontend-testing/mock/Login`):

```bash
npm install
```

This installs Angular and the Karma/Jasmine test tooling. The parent Playwright
project has a separate installation; see its README.

## Running the application

Start the Angular development server:

```bash
npm start
```

By default it serves the application at `http://localhost:4200/` and reloads on
source changes. To use the host and port that the Playwright configuration
expects:

```bash
npm start -- --host 127.0.0.1 --port 4200
```

## Building the application

Create a production build with:

```bash
npm run build
```

The browser bundle is written to `dist/login/browser/`. The build requires
`src/environments/environment.ts` to exist.

## Unit testing

Unit tests use Karma and Jasmine through the `test` script in
[`package.json`](package.json):

```bash
npm test
```

`npm test` runs `ng test` in watch mode. For a single headless run:

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

The spec file [`src/app/app.component.spec.ts`](src/app/app.component.spec.ts)
contains three tests covering component creation, login with the configured
credentials, and rejection of an invalid password.

**Current limitation:** as written, the spec imports
`../../environments/environment` from `src/app/`, which resolves to
`mock/Login/environments/environment` instead of
`src/environments/environment`. The test build therefore fails with
`Cannot find module '../../environments/environment'` before Karma starts. The
import should be `../environments/environment`; until that test source is
corrected, the unit tests cannot execute.

## Relationship with Playwright E2E tests

This Angular application is the frontend under test, but it does not contain
the Playwright suite. The E2E tests and configuration are maintained in the
parent project:

- [`../../tests/login.spec.ts`](../../tests/login.spec.ts)
- [`../../playwright.config.ts`](../../playwright.config.ts)

The Playwright `webServer` configuration starts this application automatically
with `npm start -- --host 127.0.0.1 --port 4200`, waits for
`http://127.0.0.1:4200`, and stops the server after the run. A server that is
already running on that port is reused during local test runs.

Run the E2E suite from the repository root:

```bash
cd task-2-frontend-testing
npm test
```

In this Angular subproject, `npm test` runs Karma unit tests; it does not run
the Playwright suite.
