# Origin Pricing – Playwright Cucumber Automation Framework

### About the Framework

This project is an end-to-end test automation framework for validating Origin Energy pricing journeys, including:

- Address search and plan discovery

- Plan filtering and navigation

- Opening plan details in new tabs

- Downloading and validating PDF plans

- Verifying Gas vs Electricity business rules

The framework is built to be maintainable, scalable, and CI-ready.

### Tech Stack

- Playwright (Chromium, Firefox, WebKit)
- TypeScript
- Allure Reporting
- Structured Logging
- Docker & Docker Compose
- ESLint (v9 Flat Config)
- Prettier
- Husky + lint-staged

### Architecture Overview

The framework follows a layered architecture to keep tests readable, reusable, and maintainable.

- Specs define what is being tested
- Flows encapsulate business journeys
- Page Objects handle UI interactions
- Utils provide technical helpers

This separation prevents bloated specs, reduces duplication, and improves long-term maintainability.

### PDF Handling

PDFs are downloaded using Playwright’s APIRequestContext instead of browser-based downloads, making execution
stable in headless mode, Docker, and CI environments.

### Reporting

Allure provides step-level screenshots, execution metadata, and rich failure diagnostics.

### Logging

Structured logging is used across tests, flows, and page objects to provide clear diagnostics in local, CI, and Docker
executions, without cluttering test specifications.

### Environment Configuration

Environment values are managed using `.env` files.

Create a local environment file from the example file in git .env.example:

```
BASE_URL=https://www.example.com
HEADLESS=true 
 ```

### Multi-Browser Support

Tests can be executed across Chromium, Firefox, and WebKit using Playwright projects.

### Docker Support

The framework supports full execution inside Docker with test artifacts mounted back to the host.

### Docker Usage

The framework can be executed fully inside Docker to ensure consistent behaviour across local and CI environments.

Run tests in Docker:

``` docker compose up --build --abort-on-container-exit```

Generate the Allure report after execution:

``` docker compose run --rm pw-tests npm run allure:generate ```

Test artifacts such as reports, downloads, and logs are mounted back to the host machine for easy inspection.

### Getting Started

```

npm install  
cp .env.example .env  
npm run test

```

Run the full test suite across all configured browsers:

```

npx playwright test ```

Run the full test suite with Allure reporting enabled:

```

npm run test:allure ```