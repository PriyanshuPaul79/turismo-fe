# ── Backend production image ─────────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

# Install production dependencies only
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

# Copy source
COPY src ./src

# Run as non-root user for security
USER node

EXPOSE 4000

CMD ["node", "src/server.js"]
