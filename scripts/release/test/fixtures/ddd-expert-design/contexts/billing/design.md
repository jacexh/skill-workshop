# Billing Design

## Aggregates

- [Invoice](invoice.md): whether an invoice may be paid. Decision: an invoice is paid once.

## Domain Services

None.

## Application

### Application Ports

| Application Port | Authority | Covers |
|---|---|---|
| Card Charging | Payment Provider | Charging an invoice |

### Event Handlers

| Event | From | Reaction |
|---|---|---|
| Visit Completed | Booking | Invoice: Issue |

## Trade-offs
