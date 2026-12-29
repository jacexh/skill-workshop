# Visiting the clinic

## The visit is paid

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
