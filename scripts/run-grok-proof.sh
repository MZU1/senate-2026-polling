#!/usr/bin/env bash
set -euo pipefail
set +x

mode="${1:-smoke}"
case "$mode" in
  smoke)
    echo "Mode: one synthetic xAI connectivity request (32 output tokens)."
    ;;
  evaluate)
    echo "Mode: seven synthetic xAI evaluation requests; the no-evidence case is skipped before any provider request."
    ;;
  *)
    echo "Usage: bash scripts/run-grok-proof.sh [smoke|evaluate]" >&2
    exit 2
    ;;
esac

if [[ -z "${XAI_API_KEY:-}" ]]; then
  read -r -s -p "Enter xAI API key (input hidden): " XAI_API_KEY || true
  printf "\n"
  if [[ -z "$XAI_API_KEY" ]]; then
    echo "No API key supplied; no request was sent." >&2
    exit 1
  fi
  export XAI_API_KEY
fi

if [[ "${CONFIRM_BILLABLE_REQUESTS:-}" != "true" ]]; then
  if [[ "$mode" == "smoke" ]]; then
    prompt="This sends one synthetic xAI API request and may incur usage charges. Type YES to approve: "
  else
    prompt="This sends seven synthetic xAI API requests and may incur usage charges. Type YES to approve: "
  fi
  read -r -p "$prompt" approval
  if [[ "$approval" != "YES" ]]; then
    echo "Approval not given; no request was sent."
    exit 0
  fi
fi

export XAI_MODEL="${XAI_MODEL:-grok-4.7}"

if [[ "$mode" == "smoke" ]]; then
  npm run grok:smoke-test
else
  mkdir -p .local-evidence
  ./node_modules/.bin/tsx scripts/grok-evaluation.ts > .local-evidence/grok-evaluation-live.json
  echo "Evaluation report saved to .local-evidence/grok-evaluation-live.json"
fi
