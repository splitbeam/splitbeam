FROM node:22-slim

WORKDIR /app

# 1. Only the package files, then install (cached until dependencies change)
COPY package.json package-lock.json ./
COPY packages/assignment-engine/package.json packages/assignment-engine/
COPY packages/stats-engine/package.json packages/stats-engine/
COPY packages/sdk/package.json packages/sdk/
COPY apps/api/package.json apps/api/
COPY apps/dashboard/package.json apps/dashboard/
RUN npm ci

# 2. Then the rest of the code
COPY . .
RUN npm run build --workspace=packages/assignment-engine
RUN npm run build --workspace=packages/stats-engine

# 3. API_URL is needed while building (rewrites) and while running (server components)
ARG API_URL
ENV API_URL=$API_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build --workspace=apps/dashboard

ENV NODE_ENV=production
WORKDIR /app/apps/dashboard
CMD ["npm", "start"]