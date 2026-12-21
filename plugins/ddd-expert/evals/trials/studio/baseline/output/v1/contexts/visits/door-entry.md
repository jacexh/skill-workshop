# Door Entry

## Description

One entry into the store as the Door Access System reports it, identified by the phone number and the time of entry that it pushes. Its life starts when the push is recorded and ends when the entry belongs to a member; an entry whose phone number matches no member, such as a staff member's, a visitor's, or a new member's before the nightly sync, is kept as unmatched and matched after a later sync. No rule reads more than one entry, so each entry is its own Aggregate.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Record Door Entry | No entry with the same phone number and time of entry is recorded yet; a repeated push is ignored | Keeps the entry with its time of entry, as belonging to the member whose phone number it is, or as unmatched when the phone number matches no member | Door Entry Recorded |
| Match Door Entry | The entry is unmatched, and its phone number now matches a member | Makes the entry belong to that member | Door Entry Matched |

## States

| From | Command | When | To |
|---|---|---|---|
| (new) | Record Door Entry | The phone number matches a member | Matched |
| (new) | Record Door Entry | The phone number matches no member | Unmatched |
| Unmatched | Match Door Entry | | Matched |

Final: Matched
Open: Unmatched (how long an entry that matches no member is kept)

## Invariants

- There is at most one Door Entry per phone number and time of entry.
- A Door Entry that belongs to a member never moves to another member; the user: a wrong entry is taken up with the property management, not corrected here, so the front desk does not reassign entries.
