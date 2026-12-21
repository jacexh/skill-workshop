# Notification

## Responsibility

Decides when each SMS Notice goes out, so that the SMS Provider's limit is never exceeded. It starts with a notice requested by Booking and ends with the SMS sent.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| SMS Notice | 短信通知 | One message to one Member's phone: booking confirmed, Session stopped, Booking suspended, or Booking Suspension lifted. |
| Send Rate Limit | 每分钟最多发送 100 条 | No more than 100 SMS Notices go to the SMS Provider in any minute. |
| Send Queue | 排队稍后发送 | SMS Notices over the Send Rate Limit wait and are sent later. |

## Events

- SMS Notice Queued
- SMS Notice Sent

## Open Questions

- Is the 100-a-minute quota shared with the rest of the chain?
- Is a queued notice dropped once its Session has started? Are there quiet hours?
- Is a failed send retried?
