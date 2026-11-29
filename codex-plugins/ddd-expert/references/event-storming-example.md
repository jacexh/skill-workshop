# EventStorming Worked Example

One discovery pass on a small clinic story, shown at the three points where the
shape matters: the board, a probe turn, and the integrated proposal. The
conversation may use the user's language; artifacts follow their templates.

## Story

> Patients request appointments online. A receptionist confirms a patient into
> a doctor's slot. Patients check in at the desk, the doctor completes the
> visit, and the billing clerk issues an invoice for the visit.

## Board after steps 1-7

```text
Scope: booking through invoicing for one clinic; excludes insurance claims.

Lane        Timeline (pivotal events marked *)
Patient     Appointment Requested ──────────────────── Patient Checked In
Reception                       Slot Confirmed*
Doctor                                                          Visit Completed*
Billing                                                                          Invoice Issued

Commands   Request Appointment -> Confirm Slot -> Check In -> Complete Visit -> Issue Invoice
Rules      R1 a slot holds one confirmed appointment (evidence: reception SOP §3)
           R2 an invoice needs a completed visit (evidence: billing code)
Hotspots   H1 can a patient cancel after check-in? (unanswered)
Candidates Aggregates: Appointment, Slot, Visit, Invoice
Lifecycles Slot: open -> confirmed -> checked in; Invoice: issued -> paid | voided
           Contexts: Scheduling (Request..Check In), Care (Visit), Billing (Invoice)
```

Slot Confirmed and Visit Completed are pivotal: responsibility passes from
reception to the doctor, then from the doctor to billing. The segments are
the first context candidates.

## Probe turn (step 8)

Candidate: Appointment as one Root, Slot as another. Decision probe on
Confirm Slot, answered from evidence first: the reception SOP accepts a
confirmation only into a free slot (R1), so the decision reads the Slot's
occupancy and changes it. True-invariant probe on R1:

> ❓ **Question** R1 spans the Appointment and its Slot. Must a slot hold at
> most one confirmed appointment every time a confirmation happens, or may
> the clinic notice a double booking and correct it afterwards?
>
> 💡 **Recommendation** **Slot occupancy and confirmation sit in one
> Aggregate rooted at the doctor's Schedule.** The SOP rejects a second
> confirmation at the desk, so R1 holds at every confirmation. The
> alternative keeps Appointment and Slot as separate Roots and corrects
> double booking afterwards; it only holds if the clinic
> tolerates a temporary double booking.

User: "It must fail immediately; a double booking is never shown to a patient."

> 🔄 **Change** Appointment + Slot as separate Roots → `Schedule` Root owning
> its Slots; a confirmed Appointment is an owned fact of a Slot. Contention
> probe: a few receptionists confirm into one doctor's day of fixed slots, so
> the boundary stays small enough.

## Probe turn (step 9)

Same-word probe on "appointment" between reception and billing, answered from
the billing code: billing works on a completed visit with service codes, never
on a slot. Different meaning, so Scheduling and Billing stay separate, and the
lifecycle-end probe places Visit Completed as the crossing point.

## Integrated proposal

- **Scope**: booking through invoicing; insurance claims excluded.
- **Bounded Contexts**: Scheduling (owns slots and confirmations; same-word
  probe separates it from Billing), Billing (owns invoices; veto probe: only
  billing may void an invoice). Care folded into Scheduling: no probe separated
  it, the doctor only records completion.
- **Aggregate Roots**: `Schedule` — a doctor's day of slots; consistency:
  one confirmed appointment per slot at confirmation time. `Invoice` —
  a billable completed visit; consistency: one invoice per completed visit.
- **Business Rules**: Single occupancy; Invoice requires completed visit;
  Invoice voiding.
- **Dependency**: Scheduling -> Billing, **Visit Completed Published Fact
  Contract**, used by the Billing Policy Open Invoice.
- **Policies**: Billing — Open Invoice.
- **Delivery constraints** (assumption sweep; Architecture Design and Codify
  input):
  reception sees the doctor's open slots before confirming; existing online
  booking links keep working.
- **Open decisions**: H1 cancellation after check-in — default: rejected;
  Tactical Design settles it when it designs cancellation.

After confirmation, the Context Map and the two Model files are written from
their templates. Business Rules then read, for example:

- **Single occupancy:** If a Slot already holds a confirmed Appointment, then
  the Schedule rejects another confirmation into that Slot.
- **Invoice voiding:** If the actor is not a billing clerk, then the Invoice
  rejects voiding.

and the Billing Model records the Policy that reacts to that contract:

- **Open Invoice:** When Scheduling publishes Visit Completed, Billing opens
  an Invoice for that Visit. If Billing cannot open the Invoice, then a billing
  clerk issues it by hand.
