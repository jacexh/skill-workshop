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
  grep -qF "ERROR" <<<"$out" && grep -qF "$4" <<<"$out" || { echo "$1: expected \"$4\" in:"; echo "$out"; exit 1; }
}

# expect_warning <name> <file> <sed expression> <text the report must contain>
expect_warning() {
  local dir="$WORK/$1"
  cp -r "$FIXTURE" "$dir"
  sed -i "$3" "$dir/$2"
  { node "$CHECK" "$dir" || true; } | grep -F "warning" | grep -qF "$4" || { echo "$1: the warning was not reported"; exit 1; }
}

A=contexts/booking/appointment.md
B=contexts/booking/context.md
BD=contexts/booking/design.md
C=contexts/billing/context.md
CD=contexts/billing/design.md
# A design written before the process was a file of its own still passes.
cp -r "$FIXTURE" "$WORK/no-process" && rm "$WORK/no-process/process.md"
node "$CHECK" "$WORK/no-process" >/dev/null || { echo "a design without process.md must pass"; exit 1; }
# The happy paths are drawn only on request.
cp -r "$FIXTURE" "$WORK/draw"
node "$CHECK" "$WORK/draw" >/dev/null && [ ! -e "$WORK/draw/process-diagrams.md" ] || { echo "nothing is drawn without --draw"; exit 1; }
node "$CHECK" "$WORK/draw" --draw >/dev/null
grep -qF 'Owner-)Front_Desk: Appointment Booked' "$WORK/draw/process-diagrams.md" || { echo "the sequence diagram was not drawn"; exit 1; }

P=process.md
# The process against itself and against the contexts.
expect_error process-dead-end "$P" 's/^Ends: Invoice Paid, /Ends: /' '"Invoice Paid" is a dead end'
expect_error process-after    "$P" 's/^| Pet Checked In | Vet |/| Pet Weighed | Vet |/' 'comes after "Pet Weighed", which no node brings about'
expect_error process-unaware  "$P" 's/| Pet Checked In | Vet |$/| Pet Checked In | Owner |/' 'Vet acts after "Pet Checked In", but does not perceive it'
expect_error process-event    "$P" 's/Appointment Missed/Owner Absent/g' 'state "Owner Absent" is an event of no context'
# Each state table against itself and against the commands.
expect_error dead-end        "$A" 's/^Final: Cancelled, Completed/Final: Cancelled/' 'state "Completed" has no way out'
expect_error unreachable     "$A" 's/^| Booked | Check in | | Arrived |/| Booked | Check in | | Waiting |/' 'state "Arrived" cannot be reached'
expect_error same-when       "$A" 's/^| Booked | Cancel | | Cancelled |/&\n| Booked | Cancel | | Missed |/' 'need a different When each'
expect_error inner-dead-end  "$A" 's/^Final: Sent/Final: Planned/' 'state "Sent" has no way out'
expect_error state-command   "$A" 's/^| Missed | Reinstate | | Booked |/| Missed | Restore | | Booked |/' 'States uses command "Restore"'
# The commands against the events of their context.
expect_error event-unlisted  "$B" '/^- Pet Checked In$/d' 'Domain Event "Pet Checked In" is not in Events of Booking'
expect_error event-twice     "$C" 's/^- Invoice Paid$/&\n- Visit Completed/' 'an event belongs to exactly one context'
# The seams against the Aggregates and the Context Map.
expect_error policy-command "$BD" 's/Appointment: Mark no-show/Appointment: Expire/' 'which is no command of Appointment'
expect_error policy-event    "$CD" 's/^| Visit Completed | Booking |/| Visit Finished | Booking |/' 'Booking lists no event "Visit Finished"'
expect_error policy-target   "$CD" 's/Invoice: Issue/Bill: Issue/' 'names no Aggregate, no Domain Service, no Application Port, and no Query Repository'
expect_error port-authority  "$CD" 's/| Payment Provider | Payment Provider |/| Payment Provider | Card Network |/' 'which is no other context'
expect_error no-relationship context-map.md '/^| Booking | Billing |/d' 'Relationships lacks Booking > Billing'
expect_error old-heading     "$CD" 's/^### Policies$/### Event Handlers/' 'rename the heading "Event Handlers" to "Policies"'

# What needs a person's judgment is a warning, not an error.
expect_warning open-state    "$A" 's/^Final: Cancelled, Completed/Final: Cancelled\nOpen: Completed/' 'state "Completed" has no way out yet'
expect_warning event-waiting "$A" '/^| Cancel | | Gives the place back |/d' 'no command leaves "Appointment Cancelled" behind yet'
expect_warning open-question "$B" 's/^# Booking$/&/' 'open question: How late counts as a no-show?'

expect_warning not-taken-in  "$BD" '/^| Vaccination Reported |/d' 'no Policy of any context takes in "Vaccination Reported"'

cmp -s "$CHECK" "$ROOT/codex-plugins/ddd-expert/scripts/check-design.mjs" || { echo "the Codex copy of the checker differs"; exit 1; }
echo "PASS ddd-expert design checker (17 seeded defects, 4 judgment warnings)"
