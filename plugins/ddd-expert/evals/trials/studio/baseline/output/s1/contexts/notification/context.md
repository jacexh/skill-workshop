# Notification

## Responsibility

Delivers Notifications to members by SMS without exceeding the SMS Provider's rate limit. Its part starts when a Notification is requested and ends when it is sent.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Notification | 短信通知 | A message to a member that a Booking succeeded, a Class Session was cancelled, or a Booking Suspension started; SMS is its channel |
| Phone Number | 手机号 | Synced nightly from the Group Member System |
| SMS Rate Limit | 每分钟最多 100 条 | At most 100 SMS per minute; Notifications over the limit wait in a queue and are sent later |

## Events

- Notification Queued
- Notification Sent

## Open Questions

- Do Session Cancellation Notifications go ahead of others in the queue?
- Is a Notification that is out of date by the time it leaves the queue still sent?
- Which SMS provider is used?
- Which number receives a Notification when a member changed their phone number and the nightly sync has not brought it yet?
