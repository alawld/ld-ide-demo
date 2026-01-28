#!/bin/sh
set -e

if [ -n "$LD_ACCESS_TOKEN" ]; then
  ldcli config --set access-token "$LD_ACCESS_TOKEN"
fi

ldcli dev-server start --cors-enabled true --port "${LD_DEV_SERVER_PORT:-8765}" &

if [ -n "$LD_PROJECT_KEY" ]; then
  attempts=0
  until ldcli dev-server add-project --project "$LD_PROJECT_KEY" --source "${LD_SOURCE_ENV:-test}" >/dev/null 2>&1; do
    attempts=$((attempts + 1))
    if [ "$attempts" -ge 10 ]; then
      echo "Unable to add project after ${attempts} attempts."
      break
    fi
    sleep 1
  done
fi

npm start
