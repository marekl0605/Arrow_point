FROM oven/bun:alpine AS development-dependencies-env
COPY . /app
WORKDIR /app
RUN bun install

FROM oven/bun:alpine AS production-dependencies-env
COPY ./package.json bun.lock /app/
WORKDIR /app
RUN bun install --frozen-lockfile --production

FROM oven/bun:alpine AS build-env
COPY . /app/
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
RUN bun run --bun build

FROM oven/bun:alpine
COPY ./package.json bun.lock /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
WORKDIR /app

USER bun
EXPOSE 3000/tcp
EXPOSE 3000/udp
ENV HOST=0.0.0.0
CMD ["bun", "run", "build/server/index.js"]