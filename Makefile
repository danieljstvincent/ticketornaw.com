.PHONY: help build up down restart logs shell migrate test clean init-db sync-data

help:
	@echo "ticketorNaw - Development Commands"
	@echo ""
	@echo "  make build       - Build all Docker containers"
	@echo "  make up          - Start all services"
	@echo "  make down        - Stop all services"
	@echo "  make restart     - Restart all services"
	@echo "  make logs        - Show service logs"
	@echo "  make shell       - Open shell in Django container"
	@echo "  make migrate     - Run database migrations"
	@echo "  make init-db     - Initialize database (run migrations)"
	@echo "  make sync-data   - Trigger NYC 311 data sync"
	@echo "  make clean       - Stop and remove all containers and volumes"

build:
	docker compose build

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f

shell:
	docker compose exec django bash

migrate:
	docker compose exec django python manage.py migrate

init-db:
	docker compose exec django python manage.py migrate

sync-data:
	docker compose exec django python manage.py shell -c "\
from apps.parking.tasks import sync_nyc_311_data; \
result = sync_nyc_311_data.delay(); \
print('Sync task started:', result.id)\
"

clean:
	docker compose down -v
	docker system prune -f

test:
	docker compose exec django python manage.py test

status:
	docker compose ps
