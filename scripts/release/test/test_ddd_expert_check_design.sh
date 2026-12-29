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
S=scenarios.md
# A design written with an earlier version still passes: v1.22 has no scenarios, and v1.24 has a file per scenario that names the events in its legs.
cp -r "$FIXTURE" "$WORK/v1.22" && rm "$WORK/v1.22/$S"
cp -r "$FIXTURE" "$WORK/v1.24" && mkdir "$WORK/v1.24/scenarios" && mv "$WORK/v1.24/$S" "$WORK/v1.24/scenarios/visiting-the-clinic.md"
sed -i 's/^## Events/## Relies on/' "$WORK/v1.24/$B" "$WORK/v1.24/$C"
printf '\n## Legs\n\n| After | Context | Leg | Outcomes |\n|---|---|---|---|\n| | Booking | Has the pet seen | Visit Completed, Appointment Missed |\n| Visit Completed | Billing | Has the owner pay | Invoice Paid |\n' >>"$WORK/v1.24/scenarios/visiting-the-clinic.md"
for v in v1.22 v1.24; do
  node "$CHECK" "$WORK/$v" >/dev/null || { echo "a design written with $v must pass"; node "$CHECK" "$WORK/$v"; exit 1; }
done
# The diagrams are drawn only on request.
cp -r "$FIXTURE" "$WORK/draw"
node "$CHECK" "$WORK/draw" >/dev/null && [ ! -e "$WORK/draw/diagrams.md" ] || { echo "nothing is drawn without --draw"; exit 1; }
node "$CHECK" "$WORK/draw" --draw >/dev/null
grep -qF 'Booked --> Arrived: Check in' "$WORK/draw/diagrams.md" && grep -qF 'flowchart LR' "$WORK/draw/diagrams.md" || { echo "the context was not drawn"; exit 1; }

# The diagrams of the scenarios against the map, the events, and the designs of the contexts.
expect_error scenario-part    "$S" 's/participant P as Payment Provider/participant P as Card Network/' 'a diagram shows "Card Network", which the design does not have'
expect_error handed-event     "$S" 's/K->>B: Visit Completed/K->>B: Visit Finished/' 'a diagram has Booking hand "Visit Finished" to Billing, which is no event of Booking'
expect_error handed-unrelated context-map.md '/^| Vaccine Registry | Booking |/d' 'Relationships lacks Vaccine Registry > Booking, which a diagram in scenarios.md shows'
expect_error handed-unmade    "$A" 's/| Visit Completed |$/| |/' 'no command of Booking leaves "Visit Completed" behind, which scenarios.md hands to Billing'
expect_error handed-untaken   "$CD" '/^| Visit Completed | Booking |/d' 'no Policy takes in "Visit Completed", which Booking hands to Billing'
# The commands against the Policies.
expect_error issuer-missing  "$A" 's/^| Cancel | Owner |/| Cancel | |/' 'Commands does not say who issues "Cancel"'
expect_error issuer-no-policy "$A" 's/^| Cancel | Owner |/| Cancel | Policy |/' '"Cancel" is issued by a Policy, and none in'
expect_error issuer-unsaid   "$A" 's/^| Send reminder | Policy |/| Send reminder | Front Desk |/' 'calls "Send reminder", and Issued by does not say so'
# The diagrams of a design against its commands and Policies.
expect_error drawn-part      "$CD" 's/as Invoice<br/as Bill<br/' 'a diagram shows "Bill", which the design does not have'
expect_error drawn-command   "$CD" 's/O->>I: Pay/O->>I: Settle/' 'which has no command "Settle"'
expect_error drawn-issuer    "$CD" 's/actor O as Owner/actor O as Vet/' 'a diagram has Vet issue "Pay" of Invoice, and Issued by does not say so'
expect_error drawn-policy    "$CD" 's/Visit Completed → Issue/Visit Completed → Pay/' 'lead to Invoice: Pay, and no Policy does so'
expect_error drawn-no-event  "$CD" 's/Visit Completed → Issue/Issue/' 'without the event that leads to it'
expect_error drawn-event     "$CD" "s/I->>P: Charge the owner's card/I->>P: Invoice Closed → charge the card/" 'which none of its commands leaves behind'
# Each state table against itself and against the commands.
expect_error dead-end        "$A" 's/^Final: Cancelled, Completed/Final: Cancelled/' 'state "Completed" has no way out'
expect_error unreachable     "$A" 's/^| Booked | Check in | | Arrived |/| Booked | Check in | | Waiting |/' 'state "Arrived" cannot be reached'
expect_error same-when       "$A" 's/^| Booked | Cancel | | Cancelled |/&\n| Booked | Cancel | | Missed |/' 'need a different When each'
expect_error inner-dead-end  "$A" 's/^Final: Sent/Final: Planned/' 'state "Sent" has no way out'
expect_error state-command   "$A" 's/^| Missed | Reinstate | | Booked |/| Missed | Restore | | Booked |/' 'States uses command "Restore"'
# The commands against the events of their context.
expect_error event-unlisted  "$B" '/^- Pet Checked In$/d' 'Domain Event "Pet Checked In" is not in Events of Booking'
expect_error events-missing  "$C" '/^## Events$/d' 'section "Events" is missing'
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

expect_warning event-unmade  "$A" 's/| Reminder Sent |$/| |/' 'no command of Booking leaves "Reminder Sent" behind yet'
expect_warning not-taken-in  "$BD" '/^| Vaccination Reported |/d' 'no Policy takes in "Vaccination Reported"'
expect_warning not-drawn     "$CD" '/^```mermaid/,/^```$/d' 'no sequence diagram shows how its Aggregates work together'
expect_warning no-diagram    "$S" '/^### A vaccination/,$d' 'no sequence diagram shows how "Keeping vaccinations at hand" runs'
expect_warning not-shown     "$S" '/ B\b\|K->>B\|B->>P\|B-->>O/d' 'no diagram shows Billing'
expect_warning not-handed    "$S" '/K->>B: Visit Completed/d' 'a Policy reacts to "Visit Completed" of Booking, and no scenario shows it reach Billing'

cmp -s "$CHECK" "$ROOT/codex-plugins/ddd-expert/scripts/check-design.mjs" || { echo "the Codex copy of the checker differs"; exit 1; }
echo "PASS ddd-expert design checker (28 seeded defects, 8 judgment warnings)"
