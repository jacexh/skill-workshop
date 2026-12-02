#!/usr/bin/env bash
# Validate the ddd-expert rule coverage report: Rule and Policy citations in test files.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
REPORT="$ROOT/plugins/ddd-expert/scripts/rule-coverage.mjs"

fail() {
  echo "FAIL $1" >&2
  exit 1
}

cmp -s "$REPORT" "$ROOT/codex-plugins/ddd-expert/scripts/rule-coverage.mjs" ||
  fail "Claude and Codex rule coverage reports should match"
node --check "$REPORT"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/code/domain" "$tmp/code/tests" "$tmp/code/node_modules/lib"
cat >"$tmp/model.md" <<'EOF'
# Scheduling Model

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| Schedule | One doctor working day of bookable Slots. | One confirmed Appointment per Slot. |
| Waitlist | One doctor's queue of Patients. | A Patient appears one time. |

## Business Rules

### Schedule

- **Single occupancy:** If a Slot holds a confirmed Appointment, then the Schedule rejects another confirmation.
- **Release before start:** If the Slot start time has passed, then the Schedule rejects cancellation.

### Waitlist

- **One entry per Patient:** A Patient appears at most one time on a Waitlist.

## Policies

- **Offer freed Slot:** When a Slot becomes free, Waitlist offers it to the first Patient. If the offer fails, then reception calls the Patient.
EOF
cat >"$tmp/code/domain/schedule_test.go" <<'EOF'
package domain

// Rule: Single occupancy
func TestConfirm(t *testing.T) {}

/* Rules: Release before start, Renamed rule */
func TestRelease(t *testing.T) {}
EOF
printf '# Policy: Offer freed Slot\ndef test_offer(): pass\n' >"$tmp/code/tests/test_offer.py"
# Production code and dependencies are not test files.
printf '// Rule: One entry per Patient\n' >"$tmp/code/domain/waitlist.go"
printf '// Rule: One entry per Patient\n' >"$tmp/code/node_modules/lib/x.test.ts"

output="$(node "$REPORT" "$tmp/model.md" --tests "$tmp/code")" || fail "report failed without --rule"
for line in 'Schedule: 2 of 2 cited by a test' 'Waitlist: 0 of 1 cited by a test' '  no test: "One entry per Patient"' \
  'Policies: 1 of 1 cited by a test' '3 of 4 Business Rules and Policies are cited in 2 test files'; do
  printf '%s\n' "$output" | grep -Fxq -- "$line" || { printf '%s\n' "$output" >&2; fail "report did not print: $line"; }
done
printf '%s\n' "$output" | grep -Fq 'schedule_test.go:6 cites "Renamed rule", which is not a Business Rule or Policy in the Model' ||
  fail "report did not note a citation of an unknown rule"

node "$REPORT" "$tmp/model.md" --tests "$tmp/code" --rule "Single occupancy" --rule "Offer freed Slot" >/dev/null ||
  fail "report failed for cited rules"
if output="$(node "$REPORT" "$tmp/model.md" --tests "$tmp/code" --rule "One entry per Patient" 2>&1)"; then
  fail "report accepted an uncited required rule"
fi
printf '%s\n' "$output" | grep -Fq 'uncovered: "One entry per Patient" is cited by no test' ||
  fail "uncited required rule was not reported: $output"
if output="$(node "$REPORT" "$tmp/model.md" --tests "$tmp/code" --rule "No such rule" 2>&1)"; then
  fail "report accepted a required rule the Model does not hold"
fi
printf '%s\n' "$output" | grep -Fq -- '--rule "No such rule" is not a Business Rule or Policy in the Model' ||
  fail "unknown required rule was not reported: $output"

# One test file can be named directly, and a missing path is a usage failure.
node "$REPORT" "$tmp/model.md" --tests "$tmp/code/domain/schedule_test.go" | grep -Fq 'cited in 1 test files' ||
  fail "report did not read a named test file"
if node "$REPORT" "$tmp/model.md" --tests "$tmp/missing" >/dev/null 2>&1; then fail "report accepted a missing tests path"; fi
if node "$REPORT" "$tmp/model.md" >/dev/null 2>&1; then fail "report accepted a call without --tests"; fi

echo "PASS ddd-expert rule coverage report: Rule and Policy citations"
