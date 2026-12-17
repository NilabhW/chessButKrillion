# Chession

A daily chess game in the spirit of rare-answer trivia games. Each day
everyone gets the same 7 positions. Every position has a task with several
correct moves, and **the rarer your correct move, the more it scores**.

See [docs/PLAN.md](docs/PLAN.md) for the full design and phase plan.

## Status

**Phase 1 (scaffold)**: Next.js app, themed board component, piece set,
chess helpers, database schema and test suite. The home page is a sandbox
board where you can play both sides.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm test` | Vitest in watch mode |
| `npm run test:run` | Run the test suite once |
| `npm run typecheck` | Generate Next route types, then `tsc --noEmit` |
| `npm run test:e2e` | Playwright browser tests (desktop + mobile Chromium) |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run db:generate` / `db:migrate` | Drizzle migrations (needs `DATABASE_URL`, from phase 4) |

## Layout

```
src/
  app/            Next.js App Router pages
  components/     Board (react-chessboard wrapper), PlaygroundBoard
  lib/chess.ts    chess.js helpers: legal targets, move resolution, check
  theme/          board colours, square highlights, piece sets (swappable)
  db/             Drizzle schema and lazy Postgres client
public/pieces/    piece SVGs, one folder per set with its LICENSE.md
```

## Credits and licences

- Pieces: **cburnett** by Colin M.L. Burnett, GPL-2.0-or-later, via
  [lichess-org/lila](https://github.com/lichess-org/lila). See
  `public/pieces/cburnett/LICENSE.md`.
- Board rendering: [react-chessboard](https://github.com/Clariity/react-chessboard) (MIT).
- Rules: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause).
- Planned puzzle source: the [Lichess puzzle database](https://database.lichess.org/) (CC0).
