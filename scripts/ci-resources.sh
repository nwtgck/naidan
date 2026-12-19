#!/bin/bash
# Docker entrypoint for npm run, or a wrapper with an explicit phase for
# commands that need a shell. Observe the whole process tree in this container.
if [[ "$1" == npm ]]; then
  phase="$3"
else
  phase="$1"
  shift
fi
# Close the private pipe on completion to request a final sample.
exec 3> >(node "${BASH_SOURCE[0]%.sh}.mjs" "$phase" >&2)
monitor=$!

# Bash also accounts for child CPU time when cgroup v2 is unavailable.
TIMEFORMAT='[ci-timing] {"kind":"command","wallSec":%3R,"userSec":%3U,"systemSec":%3S}'
time "$@" 3>&-
status=$?
exec 3>&-
wait "$monitor" 2>/dev/null || :
exit "$status"
