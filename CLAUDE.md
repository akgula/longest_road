## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on akgula/longest_road through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Provisional code

Some UI was written before the design and is a placeholder. Don't build on it or copy its patterns. Read `docs/agents/provisional-code.md` before touching the screens: it lists what is provisional and what is settled.

### Design before UI

Before building any UI, read `docs/design/README.md` and follow it. If your ticket's screens aren't designed yet, design them with the product owner first, as its "How design works" section describes, and don't write UI code until they agree. Build to the agreed design, and raise any deviation in the PR instead of improvising.

### TypeScript

- Prefer extending interfaces (`interface B extends A`) over intersection types (`A & B`).
