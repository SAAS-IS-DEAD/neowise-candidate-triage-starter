FROM node:24-alpine

WORKDIR /app
COPY app/ ./
ENV HOST=0.0.0.0
EXPOSE 3000
USER node
CMD ["node", "server.mjs"]
