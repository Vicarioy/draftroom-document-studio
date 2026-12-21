# Architecture note

Draftroom is a small, dependency-free full-stack application. A Node HTTP server serves the browser client and exposes REST endpoints for documents, users, sharing, and imports. Documents are persisted in `data.json`, a deliberate choice for a time-boxed reviewer-friendly demo that requires no paid service or account.

The browser uses a `contenteditable` surface and native formatting commands for bold, italic, underline, headings, and ordered/unordered lists. Edits are debounced and saved through `PATCH /api/documents/:id`. Ownership and access checks happen on the server for every document operation. Seeded users make the sharing flow demonstrable without pretending to have production authentication.

I prioritized the full end-to-end product loop—create, edit, rename, persist, import, share, and re-open—over real-time presence, complex permissions, and a large editor framework. The main production follow-up would be to replace the JSON store with PostgreSQL and add authenticated sessions, optimistic concurrency, and Playwright coverage.
