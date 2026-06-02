FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY src ./src
COPY public ./public

ENV NODE_ENV=production
ENV PORT=3000
# Persist FAQ JSON outside the image layer (override in compose)
ENV FAQ_CONTENT_PATH=/app/data/faqContent.json

RUN mkdir -p /app/data

VOLUME ["/app/data"]

EXPOSE 3000

CMD ["node", "src/index.js"]
