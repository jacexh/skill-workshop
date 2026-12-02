---
type: regex
pattern: '^### Waitlist\s*$'
flags: "m"
match: contains
target: {source: file, path: docs/ddd-expert/context/scheduling/model.md}
---
