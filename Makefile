.PHONY: up down logs test

up:
	docker compose up

down:
	docker compose down

logs:
	docker compose logs -f --tail=100 app

test:
	docker compose run --rm app bun run test:unit --run
