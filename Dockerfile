FROM oven/bun:1

# The image's built-in "bun" user (uid/gid 1000) is used instead of root so
# that files written into the bind-mounted project (bun.lock) keep the host
# user's ownership.
WORKDIR /app
RUN chown bun:bun /app
USER bun

COPY --chown=bun:bun package.json bun.lock* ./
RUN bun install

COPY --chown=bun:bun . .

EXPOSE 4000

CMD ["bun", "run", "dev", "--host", "--port", "4000"]
