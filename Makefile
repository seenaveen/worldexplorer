SHELL := /bin/bash

.PHONY: help env supabase-up supabase-migrate web-up web-down export-web

help:
	@echo "Targets:"
	@echo "  env               - copy .env.example to .env if missing"
	@echo "  supabase-up       - start Supabase locally (requires supabase CLI)"
	@echo "  supabase-migrate  - apply SQL migrations & seed"
	@echo "  export-web        - expo export web build"
	@echo "  web-up            - docker compose up the static web"
	@echo "  web-down          - docker compose down"

env:
	@if [ ! -f .env ]; then cp .env.example .env; echo 'Created .env from example'; else echo '.env exists'; fi

supabase-up:
	supabase start

supabase-migrate:
	supabase db reset --db-url "$$SUPABASE_DB_URL" || true
	# Apply our SQL files in order
	psql "$$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f infra/supabase/migrations/000_schema.sql
	psql "$$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f infra/supabase/policies/000_rls.sql
	psql "$$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f infra/supabase/seed/001_countries.sql
	psql "$$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f infra/supabase/migrations/010_rpc_get_daily.sql
	psql "$$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f infra/supabase/migrations/020_attempts_and_streaks.sql

export-web:
	cd apps/mobile && npm i && npx expo export --platform web --output dist

web-up:
	docker compose --env-file .env up --build -d app-web
	@echo "App at http://localhost:8080"

web-down:
	docker compose down
