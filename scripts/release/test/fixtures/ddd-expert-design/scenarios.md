# Scenarios

## Visiting the clinic

An owner has a pet seen; it ends paid, cancelled, or missed.

### The visit is paid

```mermaid
sequenceDiagram
    actor O as Owner
    participant K as Booking
    participant B as Billing
    participant P as Payment Provider
    O->>K: Ask for a slot
    K->>B: Visit Completed<br/>what was done for the pet
    B->>P: Charge the owner's card
    B-->>O: Invoice Paid
```

### The owner does not come

```mermaid
sequenceDiagram
    actor O as Owner
    participant S as Schedule
    participant K as Booking
    O->>K: Ask for a slot
    S->>K: Thirty minutes past the slot
    K-->>O: Appointment Missed
```

- A missed appointment costs nothing (followed).

## Keeping vaccinations at hand

The front desk wants to know what a pet is vaccinated against.

### A vaccination is reported

```mermaid
sequenceDiagram
    actor F as Front Desk
    participant R as Vaccine Registry
    participant K as Booking
    R->>K: Vaccination Reported
    K-->>F: What the pet is vaccinated against
```
