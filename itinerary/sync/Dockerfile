# Single-user flashcard sync API. Keep it on a private network, separate from the public site.
# Variables: DATABASE_URL (Postgres), SYNC_KEY, PORT.
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
CMD ["node", "server.js"]
