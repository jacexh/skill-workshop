# Billing

## Journey Steps

| Step | Command | Event |
|---|---|---|
| pet-owner 3 | Pay | Invoice Paid |
| product 1 | Issue | Invoice Issued |

## Aggregates

- [Invoice](billing/invoice.md)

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
