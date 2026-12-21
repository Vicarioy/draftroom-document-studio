# Draftroom

Draftroom is a focused collaborative document editor built for the Ajaia full-stack assignment. It supports document creation, rename, browser editing, basic rich text, `.txt`/`.md` import, seeded-user sharing, persistence across refresh, validation, and a small automated test suite.

## Run locally

Requires Node.js 20+.

```bash
npm start
```

Open `http://localhost:3000`. The app persists data to `data.json` (created on first run). Use the “Viewing as” switcher to demonstrate Victor’s owned documents and Amara/Daniel’s shared access.

## Test

```bash
npm test
```

## Scope and tradeoffs

I prioritized a reliable end-to-end product slice over real-time co-editing, enterprise authentication, and a large editor surface. The demo uses seeded users and a local JSON store so reviewers can run it without paid services. Rich text is stored as sanitized editor HTML; imports are limited to `.txt` and `.md` and are clearly labeled in the UI.

## Architecture

The Node HTTP server serves the static client and a small REST API. The API validates ownership and access for reads, edits, and sharing, then persists documents to `data.json`. The client uses a contenteditable editor with browser formatting commands and debounced autosave. This keeps the full stack legible while leaving a clear seam for replacing the file store with PostgreSQL and adding authentication.

## AI-native workflow note

I used an AI coding assistant to accelerate the initial UI/API scaffold, spot edge cases, and generate a first pass of documentation. I changed the generated output by keeping the dependency surface at zero, adding explicit access checks, escaping imported text, limiting supported file types, and writing a test for Markdown conversion and XSS-safe import. I verified correctness with the automated tests and a manual walkthrough of create, rename, edit, refresh persistence, import, share, and the alternate seeded-user view.

## Known limitations / next 2–4 hours

Working: core document lifecycle, formatting, import, seeded sharing, persistence, validation, tests, and responsive UI. Incomplete: real-time collaboration, richer Markdown parsing, authenticated accounts, and cloud deployment. Next I would move persistence to PostgreSQL, add session-based auth and role-aware permissions, then add Playwright coverage and a small version-history panel.
