# Context Map

## Bounded Contexts

| Context | Responsibility | Kept apart by |
|---|---|---|
| [Scheduling](contexts/scheduling/context.md) | From the store manager defining a Class Type to a Session scheduled or stopped | Consistency: the user accepts that Booking learns of a Session Stop a few minutes later; a member who books in between is voided and refunded |
| [Booking](contexts/booking/context.md) | From a Class Pack issued, through a Booking and its Check-in or No-show, to a Booking Suspension | |
| [Notification](contexts/notification/context.md) | From a notice requested to an SMS sent within the provider's limit | Consistency: the requirement (7.2) states that an SMS over the limit is queued and sent later |
| Group Member System (external) | Owns the member's identity, name, phone and Member Tier | |
| Door Access System (external) | Pushes each Door Entry of a member | |
| SMS Provider (external) | Delivers SMS, at most 100 a minute | |

## Relationships

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Scheduling | Booking | Customer-Supplier | Each Session Scheduled with its start time, duration, Class Type name, initial Capacity and Credit Cost; each Session Stopped. Booking may learn of a stop a few minutes late: the voiding and refunds need not happen at the same moment as the stop (the user). After scheduling, Capacity belongs to Booking: the manager's capacity change is decided there. |
| Group Member System | Booking | Conformist | A nightly sync of each member's ID, name, phone and Member Tier |
| Door Access System | Booking | Conformist | Each Door Entry pushed as it happens |
| Booking | Notification | Customer-Supplier | A notice request for Session Booked, Booking Voided and Member Suspended, carrying a Request Key that is the same on every delivery of one event, the member's phone, when the event occurred, the facts of the text (Class Type name, Session start, end of the Booking Suspension) and the expiry (the Session's start, or the end of the Booking Suspension); it may be sent later than the event, and more than once |
| SMS Provider | Notification | Conformist | Sending an SMS through the provider's interface, at most 100 a minute |
