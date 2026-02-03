# Official Playwright image with browsers + dependencies
FROM mcr.microsoft.com/playwright:v1.49.0-jammy

WORKDIR /app

# Copy only package files first to leverage layer caching
COPY package*.json ./

# Install dependencies (CI-friendly)
RUN npm ci
RUN npx playwright install --with-deps
# Copy the rest of the project
COPY . .

# Default envs (override at runtime if needed)
ENV CI=true
ENV HEADLESS=true
ENV LOG_LEVEL=info

# Create folders we commonly write to
RUN mkdir -p /app/allure-results /app/allure-report /app/test-results /app/downloads

# Default command: run tests
CMD ["npm", "run", "test:allure"]
