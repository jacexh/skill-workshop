# Context Map

## Bounded Contexts

| Context | Responsibility |
|---|---|
| [Booking](contexts/booking/context.md) | From an owner asking for a slot to the end of the visit |
| [Billing](contexts/billing/context.md) | From a finished visit to a paid invoice |
| Payment Provider (external) | Charges the owner |

## Relationships

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Booking | Billing | Customer-Supplier | Visit Completed |
| Payment Provider | Billing | Conformist | Card Charging |
