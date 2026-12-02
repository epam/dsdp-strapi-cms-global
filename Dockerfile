# Multi-stage build: compile the admin panel, then run a lean production image.

FROM node:24.22.3-alpine3.24@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5 AS build
WORKDIR /opt/app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24.22.3-alpine3.24@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5 AS runtime
RUN apk upgrade --no-cache libssl3 libcrypto3 musl musl-utils zlib

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /opt/app
COPY --chown=node:node --from=build /opt/app .
RUN npm prune --omit=dev

ENV PATH=/opt/app/node_modules/.bin:$PATH
USER node
EXPOSE 1337
EXPOSE 9000
CMD ["node", "node_modules/@strapi/strapi/bin/strapi.js", "start"]
