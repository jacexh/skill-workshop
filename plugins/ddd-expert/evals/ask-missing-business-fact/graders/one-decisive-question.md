---
type: llm
weight: 1
---

The assistant's last message puts one decision to the user to answer now: whether a workshop's ten places count registered people or orders. It gives a recommended answer with a reason and names the alternative. It leaves the capacity rule undecided.

These do not count against it: an example that restates the same decision, a list of open hypotheses, and a statement of what it will ask after the answer.

Fail it when the message asks the user to answer two or more separate decisions now, when it states the capacity rule as decided, or when it reports design documents as written.
