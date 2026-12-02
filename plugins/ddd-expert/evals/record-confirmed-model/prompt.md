---
name: record-confirmed-model
tags: [event-storming, recording]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We finished the workshop for the clinic's Scheduling context last week and I confirmed everything, so just record it, don't re-interview me. One context for now, Scheduling: it owns doctors' bookable days and appointment confirmations. Two aggregates. Schedule is one doctor's working day of Slots, and it must never have two confirmed appointments in one Slot. Waitlist is the per-doctor queue of patients who want an earlier Slot; a patient appears at most once on a doctor's Waitlist. What we agreed: a Slot that already has a confirmed appointment rejects another confirmation. Only reception or the patient who owns it can cancel an appointment, and nobody can cancel after the Slot's start time. When an appointment is cancelled its Slot becomes free again. When a Slot becomes free, the first patient on that doctor's Waitlist should be offered it, and if we can't reach them reception follows up by phone. Reception needs to see a doctor's free Slots for a day before confirming, and a patient needs to see their own confirmed appointments, newest first. Confirmation has to come back within 300 ms, we promised the clinics that. Billing is someone else's problem, Scheduling doesn't own invoices. Oh and it all runs on our Kubernetes cluster with MySQL.
