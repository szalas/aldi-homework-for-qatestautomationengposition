## Bonus Question – CI Integration

### What is CI/CD and why is it important for QA?

Continuous Integration (CI) is a development practice where code changes are automatically built and tested whenever developers push changes or create pull requests.

For QA engineers, CI helps detect bugs early, provides fast feedback after every code changes.

### How would I integrate automated tests into a CI pipeline?

I would use **GitHub Actions** to integrate my Playwright automated tests into the CI pipeline.

I would configure the workflows to run automatically:
- On every push to the repository.
- When a pull request is created or updated.

The pipeline would perform the following steps:

1. **Checkout the repository:** Download the latest source code.
2. **Set up the environment:** Configure Node.js 22 and install the required dependencies.
3. **Run frontend tests:** Install the required browser dependencies and execute the Playwright login tests against the Angular application.
4. **Run API tests:** Execute the Playwright API test suite against the Express mock API.
5. **Generate test reports:** Generate HTML reports and collect relevant test artifacts, such as screenshots and traces when tests fail.
6. **Upload artifacts:** Store the reports in GitHub Actions so they can be reviewed after execution.

I would also configure the pipeline so that a failed test causes the corresponding CI job to fail. This allows developers to identify problems before merging their changes.

I would configure branch protection rules to require successful CI checks before a pull request can be merged.

### Example: GitHub Actions

I am familiar with GitHub Actions, which provides an integrated way to automate build and testing workflows directly within GitHub repositories.

In my homework project, I have already created two separate GitHub Actions workflows:
- **Task 2:** Runs the Playwright frontend login tests.
- **Task 3:** Runs the Playwright API tests.

Both workflows use GitHub-hosted Ubuntu runners and Node.js 22. They also upload Playwright reports and test artifacts for later review.

The current workflows can be triggered manually.
