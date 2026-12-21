# Notification

## Responsibility

Decides when each SMS Notice goes out, so that the SMS Provider's limit is never exceeded. It starts with a notice requested by Booking and ends with the SMS sent.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| SMS Notice | 短信通知 | One message to one Member's phone: booking confirmed, Session stopped, or Booking suspended. |
| Send Rate Limit | 每分钟最多发送 100 条 | No more than 100 SMS Notices go to the SMS Provider in any minute. |
| Send Queue | 排队稍后发送 | SMS Notices over the Send Rate Limit wait and are sent later. |
| Request Key | 请求键 | The source event and the Notice Kind, the same on every delivery from Booking; one key is one SMS Notice. |
| Send Attempt | 发送尝试 | One call to the SMS Provider for one SMS Notice; at most three, each counted against the Send Rate Limit. |

## Events

- SMS Notice Queued
- SMS Notice Sent
- SMS Notice Failed
- SMS Notice Expired

## Open Questions

- Is the 100-a-minute quota shared with the rest of the chain? To be confirmed once the SMS Provider is chosen; the design takes the account as the studio's own ([design](design.md#trade-offs)).
