---
type: regex
pattern: '^## Delivery Constraints\s*$[\s\S]*300 ms'
flags: "m"
match: contains
target: {source: file, path: docs/ddd-expert/context/scheduling/model.md}
---
