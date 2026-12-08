---
name: ddd-golang-integration-message
description: Go House Style for the Integration Message chain, from protobuf contract through publication and Kafka to the receiving Message Handler.
---

# Go Integration Message

## Applies When

Load this guide when Go code publishes, sends, or receives an Integration
Message. Use `github.com/go-jimu/components/message`, and
`github.com/go-jimu/components/event/outbox/publish` for a must-run publication;
[ddd-collaboration.md](ddd-collaboration.md) holds the shared ownership
contract.

```text
proto/<owner>/integration/v1  ->  infrastructure/publication  ->  Kafka  ->  transport/messagehandler  ->  Application
```

## Publication

A context's published Integration Messages leave from
`infrastructure/publication`, one translation per message, and nothing else
publishes. A translation subscribes, in the background, to the context's own
Domain Event, maps it explicitly into the context's generated contract, with the
ordering identity as `Key` and the event's occurrence time; the payload holds
the stable identities and facts the contract promises, and sends it through the
Message Publisher, `message.Publisher`. Like an Event Handler, it is best-effort
unless the project or the user requires the message to survive a process stop
([Domain Event](ddd-golang-domain-event.md#handler-kinds)).

A best-effort publication binds with `event.Bind`, publishes once, and logs a
failure it suppresses:

```go
// internal/business/user/infrastructure/publication/publication.go
type Publication struct{ publisher message.Publisher }

func (p *Publication) UserRegistered(ctx context.Context, created domain.UserCreated) {
	payload := &userintegrationv1.UserRegisteredV1{UserId: created.UserID, OccurredAt: timestamppb.New(created.OccurredAt)}
	msg, err := message.New(message.KindOf(payload), payload,
		message.WithKey(created.UserID), message.WithOccurredAt(created.OccurredAt))
	if err == nil {
		err = p.publisher.Publish(ctx, msg)
	}
	if err != nil {
		logging.FromContext(ctx).WarnContext(ctx, "publish UserRegisteredV1 failed", logging.Error(err))
	}
}
```

A must-run publication binds a translation that returns `publish.Outgoing` with
`publish.Bind`, under a stable handler name that keys its records. The Relay
publishes it at least once, with the event's Delivery key as the message ID, and
the translation follows "Translation" in
`go doc github.com/go-jimu/components/event/outbox/publish`. A message that must
follow another must-run handler's success announces that handler's result: the
handler dispatches a new Domain Event in the transaction that calls
`outbox.MarkDone`, and the publication translates that event.

## Sending to Another Context

A message that asks another context to act uses the receiver's contract. The use
case calls the Application Port named after the receiver, and its
[ACL](ddd-golang-anti-corruption-layer.md) builds the receiver's message with
`message.New` and publishes it through `message.Publisher`.

## Message Handler Shape

A Message Handler under `transport/messagehandler/` takes one generated
payload and delegates to one Application use case:

```go
// internal/business/notification/transport/messagehandler/user_registered.go
type UserRegisteredHandler struct{ app *application.Application }

func (h *UserRegisteredHandler) Handle(
	ctx context.Context, msg message.Message, payload *userintegrationv1.UserRegisteredV1,
) error {
	return h.app.SendWelcomeNotification(ctx, application.SendWelcomeNotification{
		UserID:    payload.GetUserId(),
		Reference: msg.ID(),
	})
}
```

The receiver module binds it with
`message.Bind(payloads, subscriber, h.Handle)`, which registers the payload
type. A payload that breaks the published contract fails the same way on every
delivery, so its error wraps `message.ErrPermanent`; an Application error
returns as is. Redelivery reaches the use case with the same message ID: pass it
on as the business reference, or use `message/inbox` when the effect must apply
once per message. The Inbox is built once in `internal/pkg` with the
`github.com/go-jimu/contrib/message/inbox/xorm` store and the database's
`Transactor`, its purge loop joins the Group, and its table ships as a migration
of the store's schema. A Message Handler whose use case opens no `Within` binds
through `Inbox.Middleware`; a use case that opens its own calls `JoinTx` inside
it.

## Kafka

Only `internal/pkg/messagebus` imports
`github.com/go-jimu/contrib/message/kafka` and `github.com/twmb/franz-go`, and
it owns brokers, topics, consumer groups, offsets, commit behavior, client
options, and an explicit failure policy from validated configuration. It gives
the consumer the shared payload registry that `message.Bind` fills.

The consumer is an entry point: Runtime adapts it with `lifecycle.Adapt` into
the Group ([Shutdown](ddd-golang-runtime.md#shutdown)), so its Start returns
once it reaches a broker and its Shutdown lets running handlers finish and
commit. The shared client opens in its constructor's Fx hook, pinging the
brokers, and closes in the stop hook after the Group has stopped the
dispatchers, because publications publish through it; closing it leaves the
consumer group.

The publication's `Key` is the ordering scope; use a stable identity, and
include a monotonic version or sequence only when the consumer contract carries
that meaning. With OpenTelemetry, the client carries trace context in record
headers, so a consumer's handlers continue the producer's trace.

## Verification

Use real generated Protobuf values and `message.Message`. Test contract
compatibility, each translation from a real event, that every published message
is bound, Port mapping, Message Handler binding, one Application delegation, and
returned disposition; these tests stay provider-neutral. Kafka integration
evidence covers client options, payload resolution, serialization, keying,
configured failure policy, startup on a reachable broker, exit surfacing, and
bounded shutdown.
