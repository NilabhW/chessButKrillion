# Chession — plan for a daily chess game in the style of Krillion

## Context
The goal is a browser game with the same daily hook as **Krillion** (krillion.io). Krillion gives everyone the same 7 prompts each day ("Daily Dive"). Each prompt has many correct answers, and **rarer correct answers score more**. Players get a results screen, a share card, and a reason to come back tomorrow. Chession applies this to chess. Each prompt is a position and a task with several correct moves, such as "find a move that keeps a winning advantage". Obvious moves score little. The rare move that also works is the jackpot.

The project started from an empty folder, so this is a greenfield build. The user will decide the final UI and theme later. This plan builds a working core with a **minimal, Chess.com-like board** and keeps styling in one swappable layer.

Decisions made so far:
- **Core loop:** a daily set of 7 positions with rarity scoring.
- **Stack:** Next.js, full-stack.
- **Licensing:** may be monetized later, so only assets that allow commercial use.

## Research findings that shape the plan
- **Krillion:** 7 prompts a day, the same for everyone. One answer per prompt, with a 20–25 s timer. Answers fall into rarity tiers up to the top tier, "one in a krillion". It has an aquatic pixel-art theme, needs no login (Google login is optional), and makes money from ads plus a paid unlock. Other modes are Unlimited, Archive, Themed packs and the Puffer Party multiplayer. Its rarity scores come from a dataset and from player answers.
- **Chess.com look:** the default "Green" board is roughly **#EBECD0 light / #739552 dark**. These values come from memory because the page rendered in the browser and couldn't be read, so check them with an eyedropper. Last-move highlight is yellow, legal moves show as dots, and captures show as rings. Coordinates sit in the corner squares in the opposite square colour.
  - Their "Neo" pieces are **proprietary, so we won't use them**.
- **Free assets:**
  - Lichess puzzle database: **CC0**, about 6M positions with FEN and UCI moves.
  - Piece sets that allow commercial use: **cburnett** (GPLv2+, keep the license file and credit) or **rhosgfx** (CC0).
  - Avoid the CC BY-NC-SA sets because they forbid commercial use.

## Game design (v1)
- **Daily Dive:** 7 prompts. One move per prompt, with a timer of about 30 s (to tune). The day resets at **00:00 UTC** and puzzles are numbered (#1, #2…).
- **Prompt = position + task template.** Each task should have between 3 and 15 correct moves. Starter templates:
  1. *Find a winning move.* The evaluation after the move stays at +2.0 or better for the side to move.
  2. *Find a move that doesn't lose.* This is defence: evaluation of −0.5 or better.
  3. *Find a quiet winner.* No capture and no check, but the position is still winning.
  4. *Start a forced mate.* Any first move that leads to a forced mate within N moves.
  5. *Piece-restricted:* for example, "find a winning knight move".
- **Scoring:**
  - A wrong move scores 0 and shows the best moves.
  - A correct move scores `round(100 × (1 − share))`, where `share` is the fraction of players who picked that move. A minimum score (for example 10) applies to any correct answer.
  - Tiers have chess-flavoured names, for example *Book move → Sharp → Brilliant → Engine-approved → One in a Million*. The final names are part of the UI decisions.
- **Cold start:** before real data exists, each correct move gets **prior pseudo-counts**. The engine's top move and the "obvious" moves (captures, checks, recaptures) get large priors. Engine-approved but odd-looking moves get small priors. Real submission counts blend with these and outweigh them as players arrive.
- **Results screen:**
  - Per-prompt result: your move, its tier, and the % of players who picked it.
  - Total score.
  - An emoji share grid, for example `Chession #42 🟩🟨🟪⬛🟩🟦🟥 · 512`.
  - Streak and stats.
- **No login needed.** An anonymous player ID is kept in an httpOnly cookie. Accounts come later.

## Architecture
- **Next.js (App Router) + TypeScript**, deployed to Vercel.
- **chess.js** checks move legality on the client and the server.
- **react-chessboard** (MIT) draws the board, with pieces supplied as custom SVG components. This avoids the GPL-3 chessground code library so the code license stays flexible.
- **Postgres** (Neon or Supabase) with the **Drizzle ORM**.
- **Stockfish runs offline only.** A build-time content script runs it through the `stockfish` npm package or a native binary. No engine runs on the server at request time, because every correct answer is precomputed.
- **Anti-cheat:**
  - The client gets only the FEN, the task text and the side to move. The list of correct moves never reaches the client before an answer is submitted.
  - The server checks each move and records **one submission per player per prompt**, enforced by a unique constraint.
- **Rarity data:**
  - A `move_counts` table is incremented in the same transaction as the submission. Reads come from it, with a short cache.
  - Prompts are scored as players finish them. Late players are scored against the counts at the time they submit, and the results page re-reads live percentages.

### Data model (`src/db/schema.ts`)
- `dives` (id, date UNIQUE, number)
- `prompts` (id, dive_id, idx 0–6, fen, task_type, task_text, time_limit_s, accepted jsonb `[{uci, san, eval, prior}]`, best_line)
- `players` (id uuid, created_at), with accounts to be added later
- `submissions` (player_id, prompt_id, move_uci, correct, score, ms_taken, created_at; UNIQUE(player_id, prompt_id))
- `move_counts` (prompt_id, move_uci, count; PK(prompt_id, move_uci))
- `player_stats` (player_id, current_streak, max_streak, played, best_score, history jsonb)

### API routes (`src/app/api/…`)
- `GET /api/dive/today`: returns the dive number and 7 prompts (FEN and task only), plus the player's progress so they can resume after a refresh.
- `POST /api/dive/[number]/prompt/[idx]/answer` `{uci, msTaken}`: checks legality and correctness, writes the submission and count, and returns `{correct, score, tier, share, acceptedMoves, bestLine}`.
- `GET /api/dive/[number]/results`: returns the per-prompt results with live percentages, plus the player's stats.

### Content pipeline (`scripts/`)
- `import-lichess.ts` streams `lichess_db_puzzle.csv.zst` and keeps candidate FENs, filtered by rating band, themes and piece count.
- `analyze.ts` runs Stockfish over **every legal move** of each candidate at a fixed depth. It labels the moves for each task template and keeps a position only when the number of correct moves is within range. It also computes the priors.
- `schedule-dives.ts` builds 7 prompts per day with a varied mix: a difficulty curve, different templates, and both colours to move. It inserts dives **at least 30 days ahead**.
  - Each scheduled dive also goes to a simple review page, `/admin/preview/[date]` (behind an env-secret gate), for manual review.

### Frontend (`src/`)
- `app/page.tsx` is the Daily Dive screen with three states: intro → playing → results.
- `components/Board.tsx` wraps react-chessboard and handles click/drag input, the legal-move dots, last-move highlight, board orientation and a confirm step.
- `components/PromptHeader.tsx` shows the task text, the prompt counter (3/7) and the timer bar.
- `components/ResultCard.tsx`, `ResultsScreen.tsx` and `ShareButton.tsx` cover the results.
- `components/HowToPlay.tsx` and `StatsModal.tsx` are the help and stats modals.
- `theme/board.ts` and `theme/pieces/` form the **single swappable theme layer**: square colours, highlight colours and the piece set. The default is a Chess.com-like green board with cburnett or rhosgfx pieces.
- `lib/scoring.ts` and `lib/tasks.ts` are pure functions for scoring and task rules, shared with the scripts.

## Phases
1. **Scaffold:** Next.js + TS + ESLint + Vitest + Drizzle. Add the board theme layer and piece set.
2. **Playable prototype:** one hard-coded dive in JSON. The whole intro → 7 prompts → results flow works on the client, with mock rarity numbers.
3. **Content pipeline:** Lichess import, Stockfish analysis and the dive scheduler, producing 30+ real dives.
4. **Backend:** Postgres schema, the answer API, move counts, anonymous player cookie, and resuming mid-dive.
5. **Retention:** share grid, streaks and stats, and the how-to-play modal.
6. **UI pass, decided by the user:** theme and branding, animations, sounds, and mobile polish.
7. **Later options:**
   - Unlimited and Archive modes, plus themed packs (endgames, openings, mates).
   - Accounts and friends leaderboards.
   - A multiplayer room mode.
   - Monetization.

## Verification
- **Unit tests (Vitest):**
  - `lib/scoring.ts`: blending the priors, the minimum score and the tier boundaries.
  - `lib/tasks.ts`: correct-move rules for each template, against a set of known positions.
  - Answer checking that rejects illegal moves and duplicate submissions.
- **Pipeline check:** run `analyze.ts` on about 20 positions and spot-check the correct-move lists on a board in the admin preview.
- **End-to-end (Playwright):** play a full dive, check that a refresh resumes at the same prompt, and check that a second attempt is blocked. Check the results percentages and the share-text format.
- **Manual:** run `npm run dev` and play on desktop and a phone-sized viewport. Compare the board colours against Chess.com with an eyedropper.
