# Visits

## Responsibility

Keeps the Door Entries that the Door Access System pushes, so that members and the front desk can view them. It decides nothing else; its part starts when a Door Entry is recorded and ends when it belongs to a member.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Door Entry | 到店记录 | A member entering the store through the door access, as the Door Access System pushes it. Kept for viewing only; it is not a Check-in and does not prevent a No-Show. Matched to a member by the phone number it carries, against the phone numbers synced nightly from the Group Member System |
| Unmatched Door Entry | 对不上会员的到店记录 | A Door Entry whose phone number matches no member, such as a staff member's, a visitor's, or a new member's before the nightly sync. The front desk sees it; it is matched after a later nightly sync, and nobody reassigns it by hand |

## Events

- Door Entry Recorded
- Door Entry Matched

## Open Questions

- Does the Door Access System push the phone number? The design assumes it does until the property management confirms what it pushes.
- How long is an Unmatched Door Entry kept? (left open by the user)
