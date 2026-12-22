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
S=scenarios/visiting-the-clinic.md
# A design written before the scenarios were files still passes.
cp -r "$FIXTURE" "$WORK/old" && rm -r "$WORK/old/scenarios"
sed -i '/^## Scenarios/,/^## Bounded/{/^## Bounded/!d}' "$WORK/old/context-map.md"
for c in booking billing; do sed -i '/^## Relies on/,/^## Ubiq/{/^## Ubiq/!d}' "$WORK/old/contexts/$c/context.md"; done
printf '\n## Events\n\n- Appointment Booked\n- Pet Checked In\n- Appointment Cancelled\n- Appointment Missed\n- Reminder Sent\n- Visit Completed\n' >>"$WORK/old/$B"
printf '\n## Events\n\n- Invoice Issued\n- Invoice Paid\n' >>"$WORK/old/$C"
node "$CHECK" "$WORK/old" >/dev/null || { echo "a design without scenarios must pass"; node "$CHECK" "$WORK/old"; exit 1; }
sed -i '/^- Pet Checked In$/d' "$WORK/old/$B"
{ node "$CHECK" "$WORK/old" || true; } | grep -qF 'Domain Event "Pet Checked In" is not in Events of Booking' || { echo "old event list is not checked"; exit 1; }
# The diagrams are drawn only on request.
cp -r "$FIXTURE" "$WORK/draw"
node "$CHECK" "$WORK/draw" >/dev/null && [ ! -e "$WORK/draw/diagrams.md" ] || { echo "nothing is drawn without --draw"; exit 1; }
node "$CHECK" "$WORK/draw" --draw >/dev/null
grep -qF 'Booked --> Arrived: Check in' "$WORK/draw/diagrams.md" && grep -qF 'flowchart LR' "$WORK/draw/diagrams.md" || { echo "the context was not drawn"; exit 1; }
grep -qF 'Booking-)Billing: Visit Completed' "$WORK/draw/diagrams.md" || { echo "the scenario was not drawn"; exit 1; }

# The scenarios against the map and themselves.
expect_error relay-dead-end  "$S" 's/^Ends: Appointment Cancelled, /Ends: /' '"Appointment Cancelled" is a dead end'
expect_error relay-after     "$S" 's/^| Visit Completed | Billing/| Visit Finished | Billing/' 'comes after "Visit Finished", which nothing brings about'
expect_error relay-carrier   context-map.md 's/| Booking, Billing |$/| Booking |/' 'a leg is carried by "Billing", which the map does not name'
expect_error relay-no-file   context-map.md 's/^| \[Visiting the clinic\]([^)]*)/| Seeing a pet/' 'scenario "Seeing a pet" has no file scenarios/seeing-a-pet.md'
expect_error relay-untold    "$S" '/^- Visit Completed:/d' 'Handovers does not say what "Visit Completed" tells Billing'
# What each context relies on, against the scenarios, the map, and its process.
expect_error relies-handover "$C" 's/| Visit Completed | Nothing is owed |/| | |/' 'Relies on lacks "Visit Completed" of Booking'
expect_error relies-upstream "$C" '/^| Payment Provider |/d' 'Relies on lacks Payment Provider, which the map names upstream'
expect_error relies-until    "$C" 's/| Nothing is owed |/| |/' 'does not say what holds until then'
expect_error relies-policy   "$CD" '/^| Visit Completed | Booking |/d' 'no Policy takes in "Visit Completed", for which Billing waits on Booking'
# The commands against the legs and the Policies.
expect_error outcome-left    "$A" 's/| Appointment Missed |$/| |/' 'no command of Booking leaves "Appointment Missed" behind, with which one of its legs ends'
expect_error issuer-missing  "$A" 's/^| Cancel | Owner |/| Cancel | |/' 'Commands does not say who issues "Cancel"'
expect_error issuer-no-policy "$A" 's/^| Cancel | Owner |/| Cancel | Policy |/' '"Cancel" is issued by a Policy, and none in'
expect_error issuer-unsaid   "$A" 's/^| Send reminder | Policy |/| Send reminder | Front Desk |/' 'calls "Send reminder", and Issued by does not say so'
# The sequence diagrams against the legs, the commands, and the Policies.
expect_error drawn-handover  "$S" 's/K->>B: Visit Completed/K->>B: Visit Finished/' 'a diagram has Booking send "Visit Finished", with which none of its legs ends'
expect_error drawn-part      "$CD" 's/as Invoice<br/as Bill<br/' 'a diagram shows "Bill", which the design does not have'
expect_error drawn-command   "$CD" 's/O->>I: Pay/O->>I: Settle/' 'which has no command "Settle"'
expect_error drawn-issuer    "$CD" 's/actor O as Owner/actor O as Vet/' 'a diagram has Vet issue "Pay" of Invoice, and Issued by does not say so'
expect_error drawn-policy    "$CD" 's/Visit Completed → Issue/Visit Completed → Pay/' 'lead to Invoice: Pay, and no Policy does so'
expect_error drawn-no-event  "$CD" 's/Visit Completed → Issue/Issue/' 'without the event that leads to it'
# Each state table against itself and against the commands.
expect_error dead-end        "$A" 's/^Final: Cancelled, Completed/Final: Cancelled/' 'state "Completed" has no way out'
expect_error unreachable     "$A" 's/^| Booked | Check in | | Arrived |/| Booked | Check in | | Waiting |/' 'state "Arrived" cannot be reached'
expect_error same-when       "$A" 's/^| Booked | Cancel | | Cancelled |/&\n| Booked | Cancel | | Missed |/' 'need a different When each'
expect_error inner-dead-end  "$A" 's/^Final: Sent/Final: Planned/' 'state "Sent" has no way out'
expect_error state-command   "$A" 's/^| Missed | Reinstate | | Booked |/| Missed | Restore | | Booked |/' 'States uses command "Restore"'
# The commands against the events of their context.
expect_error event-twice     contexts/billing/invoice.md 's/| Invoice Issued |$/| Invoice Issued, Pet Checked In |/' 'an event belongs to exactly one context'
# The seams against the Aggregates and the Context Map.
expect_error policy-command "$BD" 's/Appointment: Mark no-show/Appointment: Expire/' 'which is no command of Appointment'
expect_error policy-event    "$CD" 's/^| Visit Completed | Booking |/| Visit Finished | Booking |/' 'Booking brings about no event "Visit Finished"'
expect_error policy-target   "$CD" 's/Invoice: Issue/Bill: Issue/' 'names no Aggregate, no Domain Service, no Application Port, and no Query Repository'
expect_error port-authority  "$CD" 's/| Payment Provider | Payment Provider |/| Payment Provider | Card Network |/' 'which is no other context'
expect_error no-relationship context-map.md '/^| Booking | Billing |/d' 'Relationships lacks Booking > Billing'
expect_error old-heading     "$CD" 's/^### Policies$/### Event Handlers/' 'rename the heading "Event Handlers" to "Policies"'

# What needs a person's judgment is a warning, not an error.
expect_warning open-state    "$A" 's/^Final: Cancelled, Completed/Final: Cancelled\nOpen: Completed/' 'state "Completed" has no way out yet'
expect_warning open-question "$B" 's/^# Booking$/&/' 'open question: How late counts as a no-show?'

expect_warning not-taken-in  "$BD" '/^| Vaccination Reported |/d' 'no Policy takes in "Vaccination Reported"'
expect_warning not-drawn     "$CD" '/^```mermaid/,/^```$/d' 'no sequence diagram shows how its Aggregates work together'

cmp -s "$CHECK" "$ROOT/codex-plugins/ddd-expert/scripts/check-design.mjs" || { echo "the Codex copy of the checker differs"; exit 1; }
echo "PASS ddd-expert design checker (32 seeded defects, 4 judgment warnings)"
