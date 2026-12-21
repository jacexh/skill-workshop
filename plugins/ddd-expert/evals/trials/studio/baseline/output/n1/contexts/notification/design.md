# Notification Design

## Aggregates

- [SMS Notice](sms-notice.md): whether one SMS may still be attempted, and how its attempt ends. Decision: a Member may miss an SMS but never gets it twice, and no SMS goes out after its expiry (the user).

## Domain Services

- Dispatch: which queued SMS Notices go out now. It takes the queued notices whose expiry has not passed and whose last failed attempt is at least one minute old, oldest occurred-at first, as many as 90 less the Send Attempts of all notices in the last 60 seconds. No Aggregate owns it: the Send Rate Limit spans every notice. It is paced at 90, below the SMS Provider's 100, to absorb a different window or clock at the provider and a long text billed as several SMS, and the count holds because this context is the only sender on the account (the user: the account is taken as the studio's own until the SMS Provider is chosen).

## Application

### Application Ports

| Application Port | Authority | Covers |
|---|---|---|
| SMS Provider | SMS Provider | Sending one text to one phone; the answer is accepted, rejected, a passing error, or none |

### Policies

| Event | From | Reaction |
|---|---|---|
| Session Booked | Booking | SMS Notice: Request |
| Booking Voided | Booking | SMS Notice: Request |
| Member Suspended | Booking | SMS Notice: Request |
| Dispatch Moment, every few seconds | Schedule | SMS Notice: Start Attempt; SMS Provider: send the text; SMS Notice: Record Result |
| Notice Past Its Expiry | Schedule | SMS Notice: Expire |
| Attempt Without Result For One Minute | Schedule | SMS Notice: Record Result |

- Dispatch Moment: for each notice that Dispatch picks, in turn; each notice is saved as Sending before the SMS Provider is called.
- Attempt Without Result For One Minute: recorded as no answer, which counts as sent.

## Trade-offs

- A Member whose phone changes after the request gets the SMS at the old number. Reason: the phone is fixed at the request, and a queued notice waits minutes at most.
- A Booking voided while its confirmation is still queued gets both SMS, in the order the events occurred. Reason: rare, and two SMS in order still tell the Member the truth (the user).
- A notice left Sending by a crash may never have reached the provider, and is not sent again. Reason: the user prefers a missed SMS to a duplicate.
- A Send Rate Limit shared with the rest of the chain is not kept. Reason: the SMS Provider is not chosen yet; the user takes the account as the studio's own for now.
- Staff do not see Failed notices. Reason: the user leaves it for later; SMS Notice Failed is kept as a record.
