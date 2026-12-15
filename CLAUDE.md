## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on akgula/longest_road through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Provisional code

The UI so far is a placeholder written before the design. Don't build on it or copy its patterns. Read `docs/agents/provisional-code.md` before touching the screens.

### Code style

- Don't write code comments. Make the code clear through naming and structure instead.
- Exception: a short comment is OK only when it explains *why* something
  non-obvious is required (an external API quirk, a known bug workaround) and links to the source.
- Never use a comment to justify a workaround. If something feels like a hack, fix the root cause or stop and ask me.
- No TODO/FIXME comments. Mention open issues in your summary instead.

### TypeScript

- Never use `any`. Use a precise type, a generic, or `unknown` narrowed with a type guard.
- Don't use `as` type assertions. Fix the types so the compiler can infer or narrow them instead. `as const` is allowed.
- Prefer extending interfaces (`interface B extends A`) over intersection types (`A & B`).