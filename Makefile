.PHONY: up down logs test test-api

up:
	docker compose up

down:
	docker compose down

logs:
	docker compose logs -f --tail=100

test:
	docker compose run --rm app bun run test:unit --run

test-api:
	docker compose run --rm api bun test
