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
    participant I as Invoice<br/>Aggregate
    K->>I: Visit Completed → Issue<br/>the owner owes the visit
    I-->>O: Invoice Issued
    O->>I: Pay
```

## Trade-offs
