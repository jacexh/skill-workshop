# Context Map

## Bounded Contexts

| Context | Responsibility | Kept apart by |
|---|---|---|
| [Scheduling](contexts/scheduling/context.md) | From a Course in the catalog to a scheduled or cancelled Class Session | Authority: the store manager decides the timetable and may cancel a Class Session, which reverses its Bookings; the user accepts that the refunds follow within minutes |
| [Booking](contexts/booking/context.md) | From a Class Pack registered at the front desk, through a Booking, to its cancellation, check-in, or no-show, and the Booking Suspension that no-shows lead to | |
| [Visits](contexts/visits/context.md) | Keeps the Door Entries that the door access system pushes, for members and the front desk to view | Purpose: a Door Entry tells that a member entered the store, not that the member attended a class; it does not count as a check-in and no rule reads it |
| [Notification](contexts/notification/context.md) | Sends Notifications to members by SMS within the provider's rate limit | Consistency: requirement 7.2 queues the messages over the limit and sends them later |
| Group Member System (external) | Owns members' profiles and Membership Tier; synced nightly | |
| Door Access System (external) | Run by the property management; pushes each member's door entry | |
| SMS Provider (external) | Delivers SMS; at most 100 per minute | |

## Relationships

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Group Member System | Booking | Anticorruption Layer | Who each member is and their Membership Tier, synced once every night |
| Group Member System | Notification | Anticorruption Layer | Each member's phone number, synced once every night |
| Scheduling | Booking | Customer-Supplier | Each Class Session's start time, Capacity, and Credit Cost; learning of a Session Cancellation, after which every Booking of that Class Session, including any made in the seconds before Booking learns of it, is refunded in full within a few minutes |
| Group Member System | Visits | Anticorruption Layer | Each member's phone number, synced once every night, to match a Door Entry to its member |
| Door Access System | Visits | Anticorruption Layer | The door entries it pushes |
| Booking | Notification | Customer-Supplier | Which member to notify of a successful Booking, a Session Cancellation, or a Booking Suspension, and with what; a Notification may wait in the queue and be sent later |
| SMS Provider | Notification | Conformist | Sending SMS at no more than 100 per minute |
