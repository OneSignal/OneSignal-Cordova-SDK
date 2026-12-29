#!/usr/bin/env bash
# Runs the calling demo with live reload: dev.sh <android|ios> [cap run options]
set -euo pipefail

PLATFORM="$1"
shift

PORT="${DEV_PORT:-5173}"
while lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

vp dev --host 127.0.0.1 --port "$PORT" --strictPort </dev/null &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT
trap 'exit 130' INT TERM

until curl -sf -o /dev/null "http://localhost:$PORT"; do
  kill -0 "$SERVER_PID" 2>/dev/null || { echo "Dev server failed to start." >&2; exit 1; }
  sleep 0.5
done

# Load over localhost, since a firewall can block the Mac's network address.
# Simulators share it; Android reaches it through adb reverse.
ARGS=(--live-reload --host localhost --port "$PORT")
if [[ "$PLATFORM" == "android" ]]; then
  ARGS+=(--forwardPorts "$PORT:$PORT")
fi

vpx cap run "$PLATFORM" "${ARGS[@]}" "$@"
