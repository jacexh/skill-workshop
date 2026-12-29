# Billing Design

## Aggregates

- [Invoice](invoice.md): whether an invoice may be paid. Decision: an invoice is paid once.

## Domain Services

None.

## Application

### Application Ports

| Application Port | Authority | Covers |
|---|---|---|
| Payment Provider | Payment Provider | Charging an invoice |

### Policies

| Event | From | Reaction |
|---|---|---|
| Visit Completed | Booking | Invoice: Issue |

## Sequences

### The visit is paid

```mermaid
sequenceDiagram
    actor O as Owner
    participant K as Booking<br/>context
    box rgba(128,128,128,0.15) Billing
        participant I as Invoice<br/>Aggregate
    end
    participant P as Payment Provider
    K->>I: Visit Completed → Issue<br/>the owner owes the visit
    K-->>I: What was done for the pet
    I-->>O: Invoice Issued
    O->>I: Pay
    I->>P: Charge the owner's card
```

## Trade-offs
