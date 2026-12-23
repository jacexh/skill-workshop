#!/usr/bin/env bash
# Detect which Claude/Codex/Antigravity plugins changed between PREV_REF and HEAD.
# Same-name multi-track rule: raw path changes are detected independently, then
# existing same-name counterparts are synchronized across all tracks.
# Inputs:
#   $1 — PREV_REF (any git rev: tag, sha, branch)
# Outputs (stdout):
#   CLAUDE_PLUGINS=<space-separated names, sorted; empty if none>
#   CODEX_PLUGINS=<space-separated names, sorted; empty if none>
#   ANTIGRAVITY_PLUGINS=<space-separated names, sorted; empty if none>
set -euo pipefail

PREV="${1:-}"
if [ -z "$PREV" ]; then
  echo "ERROR: PREV_REF arg required" >&2
  exit 2
fi

extract() {
  local prefix="$1"
  git diff --name-only "$PREV"..HEAD -- "$prefix/" \
    | awk -F/ -v p="$prefix" 'index($0, p"/")==1 && NF>=2 {print $2}' \
    | sort -u \
    | grep -v '^$' \
    | tr '\n' ' ' \
    | sed 's/ $//'
}

sync_existing_counterparts() {
  local own_prefix="$1"
  local own_list="$2"
  shift 2

  {
    for name in $own_list; do
      printf '%s\n' "$name"
    done
    for other_list in "$@"; do
      for name in $other_list; do
        [ -d "$own_prefix/$name" ] && printf '%s\n' "$name"
      done
    done
    true
  } | sort -u | tr '\n' ' ' | sed 's/ $//'
}

CLAUDE_RAW=$(extract plugins || true)
CODEX_RAW=$(extract codex-plugins || true)
ANTIGRAVITY_RAW=$(extract antigravity-plugins || true)

CLAUDE=$(sync_existing_counterparts plugins "$CLAUDE_RAW" "$CODEX_RAW" "$ANTIGRAVITY_RAW")
CODEX=$(sync_existing_counterparts codex-plugins "$CODEX_RAW" "$CLAUDE_RAW" "$ANTIGRAVITY_RAW")
ANTIGRAVITY=$(sync_existing_counterparts antigravity-plugins "$ANTIGRAVITY_RAW" "$CLAUDE_RAW" "$CODEX_RAW")

echo "CLAUDE_PLUGINS=$CLAUDE"
echo "CODEX_PLUGINS=$CODEX"
echo "ANTIGRAVITY_PLUGINS=$ANTIGRAVITY"
