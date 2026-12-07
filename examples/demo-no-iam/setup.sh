#!/usr/bin/env bash
set -euo pipefail

DEMO_DIR=$(cd "$(dirname "$0")" && pwd)
export ONESIGNAL_DISABLE_IN_APP_MESSAGES=true

cd "$DEMO_DIR"

exec ../setup.sh "$@"
