---
type: regex
pattern: 'Kubernetes|MySQL'
flags: "i"
match: not_contains
target: {source: file, path: docs/ddd-expert/context/scheduling/model.md}
---
