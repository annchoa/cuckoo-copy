FROM oven/bun:1

# The build context is the repository root, because the api imports ../shared.
# The api has no dependencies, so there is no install step.
WORKDIR /app
RUN chown bun:bun /app
USER bun

COPY --chown=bun:bun shared ./shared
COPY --chown=bun:bun api ./api

EXPOSE 4100

CMD ["bun", "--watch", "api/src/index.ts"]
