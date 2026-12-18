FROM oven/bun:1

# The build context is the repository root, because the api imports ../shared.
WORKDIR /app
RUN chown bun:bun /app
USER bun

COPY --chown=bun:bun api/package.json api/bun.lock ./api/
RUN cd api && bun install --frozen-lockfile

COPY --chown=bun:bun shared ./shared
COPY --chown=bun:bun api ./api

EXPOSE 4100

CMD ["bun", "--watch", "api/src/index.ts"]
