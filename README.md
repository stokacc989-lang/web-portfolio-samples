# Web portfolio samples

Practice samples built in December 2026 to demonstrate production-style
frontend, backend, and email-template work. These are self-directed samples,
not client projects.

## react-node/ — React + Node task board

A small full-stack sample:

- `server.mjs` — zero-dependency Node.js REST API (`/api/health`,
  `/api/tasks` with search/filter, create, and move endpoints).
- `lib.mjs` — shared pure logic (create/move/filter/summarize) used by both
  the API and the UI, so it is unit-testable in Node.
- `app.js` + `index.html` — React 18 UI (UMD build, no bundler) with add,
  search, status filter, and move actions against the API.
- `test.mjs` — Node test-runner suite covering the shared logic and the API
  end to end (health, create, list, move, 404).

Run it:

```bash
cd react-node
node --test test.mjs   # tests
node server.mjs        # API on http://localhost:4173
# then open index.html in a browser
```

## edm/ — responsive promotional email (EDM)

- `promo-email.html` — table-based, inline-styled HTML email with a hidden
  preheader, bulletproof CTA button (VML fallback for Outlook), a two-column
  product row that stacks on mobile, dark-mode adjustments, alt text on every
  image, and a compliant footer (address, unsubscribe, preferences).
- `promo-email.txt` — the plain-text alternative part for multipart sending.

## Author

Treza Junianto — Web & AI Agent Developer, Indonesia (remote).
Contact: junikovlak@gmail.com · LinkedIn: linkedin.com/in/treza-kocred
