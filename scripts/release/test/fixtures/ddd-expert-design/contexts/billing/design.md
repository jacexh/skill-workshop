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

## Trade-offs
