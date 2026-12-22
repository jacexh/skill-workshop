# Process

## Business

One small animal clinic with three vets; its first system.

## Scenarios

### Visiting the clinic

An owner has a pet seen; it ends paid, cancelled, or missed.

| After | Who | Behaviour | State | Perceived by |
|---|---|---|---|---|
| | Owner | Book a slot | Appointment Booked | Front Desk |
| Appointment Booked | Front Desk | Check the pet in | Pet Checked In | Vet |
| Pet Checked In | Vet | See the pet | Visit Completed | Product |
| Visit Completed | Product | Bill the visit | Invoice Issued | Owner |
| Invoice Issued | Owner | Pay the invoice | Invoice Paid | Finance |

Otherwise:

| After | Who | Behaviour | State | Perceived by |
|---|---|---|---|---|
| Appointment Booked | Owner | Cancel the appointment | Appointment Cancelled | Front Desk |
| Appointment Booked | Front Desk | Give up on an owner who is thirty minutes late | Appointment Missed | Owner |

Ends: Invoice Paid, Appointment Cancelled, Appointment Missed

### Keeping vaccinations at hand

The front desk wants to know what a pet is vaccinated against.

| After | Who | Behaviour | State | Perceived by |
|---|---|---|---|---|
| | Vaccine Registry (external) | Report a vaccination | Vaccination Reported | Front Desk |

Ends: Vaccination Reported

## Departures

## Open Questions
