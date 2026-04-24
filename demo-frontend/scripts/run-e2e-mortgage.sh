#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# run-e2e-mortgage.sh — Preflight checks + Playwright full mortgage flow test
#
# Verifies that Docker, LocalStack, all Lambda services, and the Next.js dev
# server are healthy BEFORE launching Playwright. This avoids wasting 10+
# minutes on cryptic assertion failures caused by cold/missing backends.
#
# Usage:
#   cd demo-frontend
#   BOOTSTRAP_SECRET=<secret> ./scripts/run-e2e-mortgage.sh [extra playwright args]
#
# Requirements:
#   - Docker running with LocalStack + MySQL containers
#   - All 7 services deployed to LocalStack
#   - .env populated with correct API Gateway IDs
# ──────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

info()  { echo -e "${GREEN}[Preflight]${NC} $*"; }
warn()  { echo -e "${YELLOW}[Preflight]${NC} $*"; }
fail()  { echo -e "${RED}[Preflight]${NC} $*" >&2; exit 1; }

# ─── Load .env ───────────────────────────────────────────────────────────────
ENV_FILE="$FRONTEND_DIR/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  fail ".env file not found at $ENV_FILE"
fi

# Parse .env safely (handles unquoted values with spaces, comments, blank lines)
while IFS= read -r line || [[ -n "$line" ]]; do
  # Skip blank lines and comments
  [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
  # Only export lines that look like KEY=VALUE
  if [[ "$line" =~ ^[A-Za-z_][A-Za-z0-9_]*= ]]; then
    export "${line%%#*}"   # strip inline comments, then export
  fi
done < "$ENV_FILE"

# ─── 1. Check Docker ────────────────────────────────────────────────────────
info "Checking Docker…"
if ! docker info >/dev/null 2>&1; then
  fail "Docker is not running. Start Docker Desktop first."
fi

# ─── 2. Check LocalStack container ──────────────────────────────────────────
info "Checking LocalStack container…"
if ! docker ps --format '{{.Names}}' | grep -q 'qshelter-localstack'; then
  fail "LocalStack container (qshelter-localstack) is not running.\n  Run: cd api/local-dev && docker compose up -d"
fi

# ─── 3. Check MySQL container ───────────────────────────────────────────────
info "Checking MySQL container…"
if ! docker ps --format '{{.Names}}' | grep -q 'qshelter-mysql'; then
  fail "MySQL container (qshelter-mysql) is not running.\n  Run: cd api/local-dev && docker compose up -d"
fi

# ─── 4. Check service health endpoints ──────────────────────────────────────
SERVICES=(
  "user:$NEXT_PUBLIC_USER_SERVICE_URL"
  "property:$NEXT_PUBLIC_PROPERTY_SERVICE_URL"
  "mortgage:$NEXT_PUBLIC_MORTGAGE_SERVICE_URL"
  "documents:$NEXT_PUBLIC_DOCUMENTS_SERVICE_URL"
  "payment:$NEXT_PUBLIC_PAYMENT_SERVICE_URL"
  "uploader:$NEXT_PUBLIC_UPLOADER_SERVICE_URL"
)

MAX_ATTEMPTS=12   # 12 × 5s = 60s total
POLL_INTERVAL=5

check_service() {
  local name="$1" url="$2"
  local status
  status=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 10 --max-time 15 "$url/health" 2>/dev/null || echo "000")
  [[ "$status" == "200" ]]
}

info "Warming up ${#SERVICES[@]} backend services…"
pending=("${SERVICES[@]}")
attempt=0

while [[ ${#pending[@]} -gt 0 && $attempt -lt $MAX_ATTEMPTS ]]; do
  attempt=$((attempt + 1))
  still_pending=()

  for entry in "${pending[@]}"; do
    name="${entry%%:*}"
    url="${entry#*:}"
    if check_service "$name" "$url"; then
      info "  ✓ $name ready"
    else
      still_pending+=("$entry")
    fi
  done

  pending=("${still_pending[@]+"${still_pending[@]}"}")

  if [[ ${#pending[@]} -gt 0 ]]; then
    remaining=""
    for entry in "${pending[@]}"; do remaining+="${entry%%:*} "; done
    warn "  Attempt $attempt/$MAX_ATTEMPTS — still waiting: $remaining"
    sleep $POLL_INTERVAL
  fi
done

if [[ ${#pending[@]} -gt 0 ]]; then
  remaining=""
  for entry in "${pending[@]}"; do remaining+="${entry%%:*} "; done
  fail "These services did not become healthy after ${MAX_ATTEMPTS} attempts: $remaining\n  Are all services deployed? Try: cd api/local-dev && ./scripts/setup.sh"
fi

info "All backend services healthy ✓"

# ─── 5. Check Next.js dev server ────────────────────────────────────────────
FRONTEND_URL="${NEXT_PUBLIC_APP_URL:-http://localhost:3000}"
info "Checking frontend at ${FRONTEND_URL}..."

frontend_ok=false
for i in $(seq 1 6); do
  status=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 5 --max-time 10 "$FRONTEND_URL" 2>/dev/null || echo "000")
  if [[ "$status" == "200" ]]; then
    frontend_ok=true
    break
  fi
  warn "  Frontend not ready (attempt $i/6)…"
  sleep 3
done

if [[ "$frontend_ok" != "true" ]]; then
  fail "Frontend at $FRONTEND_URL is not responding.\n  Run: cd demo-frontend && pnpm dev"
fi
info "Frontend ready ✓"

# ─── 6. Run Playwright ──────────────────────────────────────────────────────
info "═══════════════════════════════════════════"
info "  Preflight complete — launching Playwright"
info "═══════════════════════════════════════════"

cd "$FRONTEND_DIR"
exec npx playwright test full-mortgage-flow --reporter=line "$@"
