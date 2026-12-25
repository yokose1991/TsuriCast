.PHONY: setup up down build logs shell migrate fresh test lint format

# 初回構築（clone 直後）。何度実行しても安全
setup:
	docker compose build
	docker compose up -d
	docker compose exec app composer install
	docker compose exec app sh -c 'test -f .env || (cp .env.example .env && php artisan key:generate)'
	docker compose exec app php artisan migrate
	@echo "Setup complete: http://localhost:$${APP_PORT:-8082}"

up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build --pull

logs:
	docker compose logs -f

shell:
	docker compose exec app bash

migrate:
	docker compose exec app php artisan migrate

fresh:
	docker compose exec app php artisan migrate:fresh --seed

test:
	docker compose exec app php artisan test $(TESTS)

lint:
	docker compose exec app ./vendor/bin/pint --test

format:
	docker compose exec app ./vendor/bin/pint
