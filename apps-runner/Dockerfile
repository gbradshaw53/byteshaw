# ByteShaw's app runner: a separate Cloud Run service (byteshaw-apps, europe-west2) whose service account
# can only read the server-apps bucket. Apps import express, socket.io and ws from /runner/node_modules.
FROM node:24-alpine
WORKDIR /runner
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY *.mjs ./
RUN mkdir -p /runner/apps && chown node:node /runner/apps
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
USER node
CMD ["node", "runner.mjs"]
