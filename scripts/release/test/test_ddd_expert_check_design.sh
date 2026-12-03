#!/usr/bin/env bash
# The design checker accepts a consistent design and names each seeded defect.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
CHECK="$ROOT/plugins/ddd-expert/scripts/check-design.mjs"
FIXTURE="$ROOT/scripts/release/test/fixtures/ddd-expert-design"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

node "$CHECK" "$FIXTURE" >/dev/null || { echo "the consistent fixture must pass"; exit 1; }

# expect_error <name> <file> <sed expression> <text the report must contain>
expect_error() {
  local dir="$WORK/$1"
  cp -r "$FIXTURE" "$dir"
  sed -i "$3" "$dir/$2"
  local out
  if out="$(node "$CHECK" "$dir")"; then echo "$1: the defect was not reported"; exit 1; fi
  grep -qF "$4" <<<"$out" || { echo "$1: expected \"$4\" in:"; echo "$out"; exit 1; }
}

A=contexts/booking/appointment.md
B=contexts/booking.md
expect_error dead-end        "$A" 's/^Final: Cancelled, Missed, Completed/Final: Cancelled, Missed/' 'state "Completed" has no way out'
expect_error unreachable     "$A" 's/^| Booked | Check in | | Arrived |/| Booked | Check in | | Waiting |/' 'state "Arrived" cannot be reached'
expect_error same-guard      "$A" 's/^| Booked | Cancel | | Cancelled | Appointment Cancelled |/&\n| Booked | Cancel | | Missed | Appointment Missed |/' 'need a different guard each'
expect_error unused-command  "$A" 's/^| Booked | Cancel | | Cancelled | Appointment Cancelled |/&\n| Arrived | Reschedule | | Booked | |/' 'command "Reschedule" serves no journey step'
expect_error unowned-step    "$B" '/^| pet-owner 2a |/d' 'step "pet-owner 2a" is in no Journey Steps table'
expect_error unknown-step    "$B" 's/^| pet-owner 2 |/| pet-owner 9 |/' 'names "pet-owner 9", which is no journey step'
expect_error replay-rejected "$A" 's/^| Arrived | Start visit |/| Booked | Start visit |/' '"Appointment: Start visit" is not accepted in state Arrived'
expect_error refusal-guard   "$A" 's/^| (new) | Book | The slot has a free place |/| (new) | Book | |/' 'needs a guard'
expect_error wrong-event     "$B" 's/^| pet-owner 2 | Check in | Pet Checked In |/| pet-owner 2 | Check in | Pet Arrived |/' 'produces "Pet Arrived"'
expect_error handler-missing contexts/billing.md '/^| Visit Completed | Booking |/d' '"Invoice: Pay" is not accepted in state (new)'
expect_error handler-event   contexts/billing.md 's/^| Visit Completed | Booking |/| Visit Finished | Booking |/' 'no state transition in Booking produces "Visit Finished"'
expect_error no-relationship context-map.md '/^| Booking | Billing |/d' 'Relationships lacks Booking > Billing'

# A precondition in a journey with no guard in the design is a warning, not an error.
cp -r "$FIXTURE" "$WORK/no-guard"
sed -i 's/^| In Visit | Complete visit | The record is written |/| In Visit | Complete visit | |/' "$WORK/no-guard/$A"
node "$CHECK" "$WORK/no-guard" | grep -qF 'step "vet 2" has a precondition' || { echo "no-guard: the warning was not reported"; exit 1; }

cmp -s "$CHECK" "$ROOT/codex-plugins/ddd-expert/scripts/check-design.mjs" || { echo "the Codex copy of the checker differs"; exit 1; }
echo "PASS ddd-expert design checker (12 seeded defects, 1 warning)"
