# Invoice

## State Transitions

| From | Command | Guard | To | Domain Event |
|---|---|---|---|---|
| (new) | Issue | | Unpaid | Invoice Issued |
| Unpaid | Pay | | Paid | Invoice Paid |

Final: Paid
