# SMS Notice

## Description

One SMS to one Member's phone, identified by the Request Key that Booking gives (the source event and the Notice Kind); a repeated request with the same key finds the existing SMS Notice and changes nothing. Its life starts when the request is queued and ends Sent, Failed, or Expired. It holds what a send needs together: the Notice Kind, the phone, the text composed at the request, when the event occurred, when the notice expires, and its Send Attempts. That nothing goes out twice and nothing goes out stale is decided here; whether it may go out now under the Send Rate Limit is decided by [Dispatch](design.md#domain-services).

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Request | | Takes the notice with its kind, phone, occurred-at and expiry, composes its text, and queues it | SMS Notice Queued |
| Start Attempt | The notice is queued, its expiry has not passed, and at least one minute has passed since its last failed attempt | Records a Send Attempt with its time before the SMS Provider is called; the notice is being sent | |
| Record Result | The notice is being sent | Accepted by the SMS Provider, or no answer: sent. Rejected: failed. A passing provider error: back in the queue, or failed when it was the third attempt | SMS Notice Sent, SMS Notice Failed |
| Expire | The notice is queued and its expiry has passed | Ends the notice unsent | SMS Notice Expired |

- No answer, either a timeout of the call or a notice still being sent one minute after its attempt started, counts as sent: a Member may miss an SMS but never gets it twice (the user).
- A rejection is not retried; a passing provider error is retried up to three attempts in all, each at least one minute after the failed one, since a few minutes late does no harm (the user).
- Expiry by Notice Kind, given by Booking with the request (the user): Session Booked at the Session's start, Booking Voided at the Session's original start, Member Suspended at the end of the Booking Suspension. No quiet hours (the user).

## States

| From | Command | When | To |
|---|---|---|---|
| (new) | Request | | Queued |
| Queued | Start Attempt | | Sending |
| Sending | Record Result | Accepted, or no answer | Sent |
| Sending | Record Result | Rejected, or a provider error on the third attempt | Failed |
| Sending | Record Result | A provider error before the third attempt | Queued |
| Queued | Expire | | Expired |

Final: Sent, Failed, Expired

## Invariants

- An SMS Notice has at most three Send Attempts.
- The phone and the text do not change after the request.

## Inner Concepts

- Send Attempt (Value Object): one call to the SMS Provider, with its start time and result. Each counts against the Send Rate Limit, whatever its result. At most three per notice.
- Notice Kind (Value Object): Session Booked, Booking Voided, or Member Suspended; it decides the text and which moment the expiry is.
