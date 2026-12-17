## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on akgula/longest_road through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Design before UI

Before building a new screen, agree its design with the product owner first, and don't write UI code until they agree. Reuse the existing components in `src/components/app/` and the look in `src/styles/globals.css`. Raise any deviation in the PR instead of improvising.

### TypeScript

- Prefer extending interfaces (`interface B extends A`) over intersection types (`A & B`).
