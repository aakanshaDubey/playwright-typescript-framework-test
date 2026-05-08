# Use the official Playwright image — has all browsers + OS dependencies pre-installed
FROM mcr.microsoft.com/playwright:v1.49.0-jammy

WORKDIR /app

# Copy dependency files first (Docker layer caching — only reinstalls when deps change)
COPY package*.json ./
RUN npm ci

# Copy the rest of the framework
COPY . .

# Default: run smoke tests on chromium + API
CMD ["npm", "run", "test:smoke"]
