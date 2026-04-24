#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$FRONTEND_DIR/.env"

APP_ID="${AMPLIFY_APP_ID:-d3rsdsiydtdawo}"
BRANCH="${AMPLIFY_BRANCH:-main}"
REBUILD=true
DRY_RUN=false

usage() {
  cat <<'EOF'
Sync selected NEXT_PUBLIC_* vars from demo-frontend/.env to AWS Amplify branch env vars.

Usage:
  ./scripts/sync-amplify-env.sh [options]

Options:
  --app-id <id>       Amplify App ID (default: AMPLIFY_APP_ID or d3rsdsiydtdawo)
  --branch <name>     Amplify branch (default: AMPLIFY_BRANCH or main)
  --no-rebuild        Skip triggering Amplify RELEASE build job
  --dry-run           Print update command values without applying
  -h, --help          Show help

Required tools:
  - aws CLI authenticated for target account
  - jq
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --app-id)
      APP_ID="$2"
      shift 2
      ;;
    --branch)
      BRANCH="$2"
      shift 2
      ;;
    --no-rebuild)
      REBUILD=false
      shift
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing env file: $ENV_FILE" >&2
  exit 1
fi

if ! command -v aws >/dev/null 2>&1; then
  echo "aws CLI not found" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "jq not found" >&2
  exit 1
fi

trim_quotes() {
  local value="$1"
  value="${value#\"}"
  value="${value%\"}"
  echo "$value"
}

read_env_value() {
  local key="$1"
  local line
  line="$(grep -E "^${key}=" "$ENV_FILE" | tail -n 1 || true)"
  if [[ -z "$line" ]]; then
    echo ""
    return
  fi
  local raw="${line#*=}"
  trim_quotes "$raw"
}

USER_URL="$(read_env_value NEXT_PUBLIC_USER_SERVICE_URL)"
PROPERTY_URL="$(read_env_value NEXT_PUBLIC_PROPERTY_SERVICE_URL)"
MORTGAGE_URL="$(read_env_value NEXT_PUBLIC_MORTGAGE_SERVICE_URL)"
DOCUMENTS_URL="$(read_env_value NEXT_PUBLIC_DOCUMENTS_SERVICE_URL)"
PAYMENT_URL="$(read_env_value NEXT_PUBLIC_PAYMENT_SERVICE_URL)"
NOTIFICATION_URL="$(read_env_value NEXT_PUBLIC_NOTIFICATION_SERVICE_URL)"
UPLOADER_URL="$(read_env_value NEXT_PUBLIC_UPLOADER_SERVICE_URL)"
GOOGLE_CLIENT_ID="$(read_env_value NEXT_PUBLIC_GOOGLE_CLIENT_ID)"

required=(
  "$USER_URL"
  "$PROPERTY_URL"
  "$MORTGAGE_URL"
  "$DOCUMENTS_URL"
  "$PAYMENT_URL"
  "$NOTIFICATION_URL"
  "$UPLOADER_URL"
  "$GOOGLE_CLIENT_ID"
)

for v in "${required[@]}"; do
  if [[ -z "$v" ]]; then
    echo "One or more required NEXT_PUBLIC_* values are missing in $ENV_FILE" >&2
    exit 1
  fi
done

env_csv="NEXT_PUBLIC_USER_SERVICE_URL=${USER_URL},NEXT_PUBLIC_PROPERTY_SERVICE_URL=${PROPERTY_URL},NEXT_PUBLIC_MORTGAGE_SERVICE_URL=${MORTGAGE_URL},NEXT_PUBLIC_DOCUMENTS_SERVICE_URL=${DOCUMENTS_URL},NEXT_PUBLIC_PAYMENT_SERVICE_URL=${PAYMENT_URL},NEXT_PUBLIC_NOTIFICATION_SERVICE_URL=${NOTIFICATION_URL},NEXT_PUBLIC_UPLOADER_SERVICE_URL=${UPLOADER_URL},NEXT_PUBLIC_GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}"

echo "[Amplify Sync] appId=$APP_ID branch=$BRANCH"
echo "[Amplify Sync] Updating NEXT_PUBLIC_* variables from $ENV_FILE"

if [[ "$DRY_RUN" == true ]]; then
  echo "[Amplify Sync] Dry run only. Payload:"
  echo "$env_csv"
  exit 0
fi

aws amplify update-branch \
  --app-id "$APP_ID" \
  --branch-name "$BRANCH" \
  --environment-variables "$env_csv" >/dev/null

echo "[Amplify Sync] Environment variables updated."

if [[ "$REBUILD" == true ]]; then
  job_json="$(aws amplify start-job --app-id "$APP_ID" --branch-name "$BRANCH" --job-type RELEASE --output json)"
  job_id="$(echo "$job_json" | jq -r '.jobSummary.jobId // empty')"
  echo "[Amplify Sync] Release build started (jobId=${job_id:-unknown})."
else
  echo "[Amplify Sync] Rebuild skipped (--no-rebuild)."
fi
