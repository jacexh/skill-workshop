---
name: using-house-style
description: Use when writing backend code in Go, Python, or TypeScript, with or without a DDD design.
---

This skill holds the House Style: the libraries, layering, and conventions for backend code. It decides how the code is written. What the code must do comes from the request, and from the design files when `docs/ddd-expert/` covers that code.

## Process

1. Follow the project's own decisions and existing conventions first. House Style fills what they leave open.

2. Open the router of the language and read its baseline: [Go](ddd-golang.md), [Python](ddd-python.md), or [TypeScript](ddd-typescript.md).

3. From the router's reference map, load the smallest set of guides that covers the code you touch.

4. Load [ddd-core.md](ddd-core.md) for object shapes and layer boundaries shared by every language, [ddd-collaboration.md](ddd-collaboration.md) for a published API, Domain Event, or Integration Message, and [database.md](database.md) for MySQL persistence, SQL, or schema work.
