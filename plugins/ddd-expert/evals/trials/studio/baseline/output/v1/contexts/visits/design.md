# Visits Design

## Aggregates

- [Door Entry](door-entry.md): whether a pushed entry is kept, and to which member it belongs. Decision: no rule reads more than one entry, so each entry is its own Aggregate; the user keeps an entry that matches no member as unmatched and matches it after the nightly sync.

## Domain Services

None: every decision of this context reads one Door Entry.

## Application

### Query Repositories

None reads across Aggregates. The Door Entry Query Repository serves a member's own entries in the app and the day's entries for the front desk, unmatched ones included.

### Application Ports

| Application Port | Authority | Covers |
|---|---|---|
| Group Member System | Group Member System | Finding the member whose phone number it is, from the phone numbers synced every night |

### Policies

| Event | From | Reaction |
|---|---|---|
| Door Entry Pushed | Door Access System | Door Entry: Record Door Entry |
| Members Synced | Group Member System | Door Entry: Match Door Entry |

## Trade-offs

- An entry pushed under a phone number that has passed to another member before the nightly sync belongs to the former member and is not corrected. Reason: the user takes a wrong entry up with the property management; the front desk does not reassign entries.
- No Policy of another context reacts to Door Entry Recorded or Door Entry Matched. Reason: a Door Entry is not a Check-in and no rule reads it.
- Every nightly sync tries to match every unmatched entry, without a time limit. Reason: how long an unmatched entry is kept is left open by the user.
