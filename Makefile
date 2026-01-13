.PHONY: start stop seed-if-empty

start:
	@docker compose up -d db
	@sleep 2
	@npm install --silent
	@npm run db:generate --silent
	@npm run db:push --silent
	@$(MAKE) seed-if-empty
	@open http://localhost:3003
	@npm run dev

seed-if-empty:
	@COUNT=$$(docker exec 0day-db psql -U postgres -d flashcards -t -c "SELECT COUNT(*) FROM \"Question\"" 2>/dev/null | tr -d ' ') && \
	if [ "$$COUNT" = "0" ] || [ -z "$$COUNT" ]; then \
		npm run db:seed --silent; \
	fi

stop:
	@docker compose down
