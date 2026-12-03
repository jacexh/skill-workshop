---
name: walk
description: Collect how the business runs by walking its user journeys with the user, before domain modeling starts.
disable-model-invocation: true
---

This skill walks the user journeys of the business with the user and records each as a Cockburn use case. It collects how the business runs. Bounded Contexts are left to `map`, and Aggregates to `design`.

A journey is one thing that a Role sets out to get done, from the moment the Role starts it until it has a final outcome. Everything that anyone does along the way is part of it: the product's own reactions, the answers of external systems, the people who step in. A reaction to an event of a journey is a step or an extension of that journey; it becomes a journey of its own only when a Role starts it for a purpose of its own.

Read the [workflow contract](../../references/workflow.md) for how to ask and when to look a fact up instead.

## Process

1. Explore the specs, docs, and code to learn what is already known. For an existing product, recover the journeys from its entry points (screens, endpoints, scheduled jobs), then ask the user only about what the evidence leaves open or contradicts.

2. List the Roles: people, scheduled triggers, external systems, and the product itself. For each Role that starts something, list the journeys it starts. Check with the user that no Role and no journey is missing, and write the list to `docs/ddd-expert/roles.md`, so that a later session knows what is left to walk.

3. Walk one journey at a time with the user: the main success scenario first, then the precondition and the extensions of each stretch of it, until every step has both, answered or recorded as an open question. Ask about what the business does, and turn each conclusion of your own about it into the next question: a journey that you fill in yourself reads like a textbook and hides what this business does differently. The state transitions and events follow from the user's answers, so derive and name them yourself, and show them so that the user can correct them.

4. Write the journey to `docs/ddd-expert/user-journeys/<journey>.md` as soon as its main success scenario is walked, and again after its extensions, using the template below. The interview often spans sessions, and an unwritten answer is lost. Name the file by a short English name of the journey. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert` and correct what it reports about the file, then mark the journey as walked in `roles.md`.

5. When every journey is walked, show the user the open questions and parked items. The user decides whether to keep collecting or to start `map`.

<roles-template>

# Roles

| Role | Kind | Journeys it starts |
|---|---|---|
| 会员 | person | 借书 (walked: `user-journeys/borrow.md`), 缴纳罚款 |
| 定时 | schedule | 催还逾期图书 |
| 支付服务商 | external system | |

</roles-template>

<journey-template>

# <Journey>

Started by: the Role. Done when: the final outcome that the Role cares about.

## Main Success Scenario

A numbered list of steps in the user's own words, one sentence each: who does what to what. Every participant's steps are here, in the order they happen. Under a step, add the lines that apply. Keep the labels `Precondition:`, `State:`, `Effect:`, `Event:`, `When <event>:`, and `Open question:` in English whatever the language of the sentences, because the design checker reads them.

- Precondition: what must hold before the step.
- State: the state transition the step causes, as `<subject>: <from> → <to>`, one line for each subject that changes state.
- Effect: a change that is not a state, such as an amount.
- Event: the fact that the step produces, named in the user's language. A step of another journey that reacts to it, or that needs what it brought into being, begins `When <event>:`. Journeys link to each other through event names only.

<step-example>
1. 会员在柜台借一本书。
   - Precondition: 会员没有逾期未还的书。
   - State: 借阅: — → 借出中
   - Effect: 会员可借数量减一。
   - Event: 图书已借出
</step-example>

## Extensions

Every way a step leaves the main success scenario, numbered by the step it leaves, with the same lines. An extension that follows an earlier extension begins `When <event>:` with the event of that extension. Record an open question as an extension of the step it concerns.

<extension-example>
- 1a. 这本书已被别的会员预约：柜台拒绝借出。
- 1b. Open question: 罚款没缴清的会员还能借书吗？
</extension-example>

## Rules

Confirmed facts that hold across several steps, one line each.

<rule-example>
- 每位会员同时最多借五本书。
</rule-example>

## Parked

Things that surfaced but belong to no journey and are not decided, such as a pricing rule, a compliance policy, or a speed or audit requirement. One line each, numbered `P1`, `P2`. They are the material for later trade-offs, so leave them unresolved.

<parked-example>
- P1. 罚款能不能分期缴。
</parked-example>

</journey-template>
