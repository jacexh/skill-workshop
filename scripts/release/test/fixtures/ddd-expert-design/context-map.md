# Context Map

## Scenarios

| Scenario | Who wants what, and every way it may end | Carried by |
|---|---|---|
| [Visiting the clinic](scenarios/visiting-the-clinic.md) | An owner has a pet seen; it ends paid, cancelled, or missed | Booking, Billing |
| Keeping vaccinations at hand | The front desk wants to know what a pet is vaccinated against | Booking |

## Bounded Contexts

| Context | Responsibility | Kept apart by |
|---|---|---|
| [Booking](contexts/booking/context.md) | From an owner asking for a slot to the end of the visit | |
| [Billing](contexts/billing/context.md) | From a finished visit to a paid invoice | Purpose: the front desk asks whether the pet was seen, finance asks whether the visit was paid |
| Payment Provider (external) | Charges the owner | |
| Vaccine Registry (external) | Records each pet's vaccinations | |

## Relationships

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Booking | Billing | Customer-Supplier | Knowing when a visit is completed |
| Payment Provider | Billing | Conformist | The answer whether the card was charged |
| Vaccine Registry | Booking | Conformist | The vaccinations of each pet as it last reported them |
