## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on akgula/longest_road through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Provisional code

The UI so far is a placeholder written before the design. Don't build on it or copy its patterns. Read `docs/agents/provisional-code.md` before touching the screens.

### TypeScript

- Prefer extending interfaces (`interface B extends A`) over intersection types (`A & B`).
