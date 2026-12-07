# SUMMARY — rubiks-cube-solver-20261207

- **Competition:** `rubiks-cube-solver-01-run-20261206` — "Build the best Rubik's Cube solver" ($150, closes 2026-12-08 07:00 WIB). Entry dir: `~/workspace/makefun/rubiks-cube-solver-20261207/`. Account: @vanirahma.
- **Local grade (practice set, kit scorer): 700,906 / 1,000,000**, passed 1, answered 10/10. House baseline two-phase 1.0.0 (first solution only) scores **585,405** on the same set — this entry beats it by **115,501**.
- **Solution lengths (practice):** 19, 20, 20, 19, 19, 19, 20, 19, 20, 16 (mean 19.1). Scrambles are 16–18 moves, par 14–16. One cube solved in 16 moves (903/1,000 pts); the rest 19–20 moves.
- **Determinism:** two local runs on the practice set produce byte-identical outputs.
- **Runtime:** ~30 s of CPU per 10-cube set on this VM (nominal node budget 50M nodes/cube max; variants usually exhaust their search space before the budget). Wall budget is 60 s for the whole set; the budget is counted nodes, never the clock, so the result is identical on any machine speed — only the wall timeout varies.
- **Size:** ~40 KB total, far under the 1 MiB limit (small entry also wins exact-score ties).

## Approach

Kociemba's two-phase algorithm (the kit's `twophase.mjs`, from make.fun's two-phase 1.0.0, itself derived from cubejs 1.3.2 — MIT, see `NOTICE`), searched across **24 views of each cube** and keeping the shortest solution:

1. **12 whole-cube rotations** (3 choices of which physical axis is the algorithm's U/D axis, several spins of each), each in **normal and inverted** form — 24 variants. A rotation is a relabelling of the 54 facelets by a signed permutation of their surface coordinates; the inverse cube's solution, reversed and inverted move by move, solves the cube (`rotate.mjs`, original work).
2. **Shared best length:** the first view (identity, 4M nodes) establishes a solution; every later view (2M nodes each) only searches for a solution shorter than the best so far (`maxLength = best − 1`). A view reaching 14 moves stops the cube (lowest possible par, always full points).
3. **Verification:** every solution is replayed on the cube before writing; an unsolved cube is answered with an empty (valid, 0-point) solution so every instance is answered in format.

## What was measured (all on the practice set, kit scorer)

| config | score | time |
|--------|-------|------|
| House baseline, first solution ≤ 22 | 585,405 | ~2 s |
| Two-phase, keep searching, 5M nodes/cube, 1 view | 636,474 | ~2 s |
| Two-phase, 20M nodes/cube, 1 view | 667,388 | ~11 s |
| Two-phase, 100M nodes/cube, 1 view | 672,250 | ~55 s |
| 3 orientations × 20M nodes, independent | 697,332 | ~37 s |
| 6 variants (3 axes × normal/inverse) × 7M, shared best | 700,906 | ~27 s |
| 24 variants (12 rotations × normal/inverse) × 2M, shared best | 700,906 | ~22 s |
| 24 variants × 3M, shared best | 700,906 | ~36 s |
| 6 variants × 10M, shared best | 706,600 | ~86 s (over the 60 s wall — rejected) |
| 6 variants × 5M + extra round | 700,906 | ~108 s (rejected) |
| 6 variants × 2 move orders × 3M | 700,906 | ~75 s (rejected) |

**Learning: the two-phase search saturates.** Past ~20M nodes/cube, extra budget barely shortens anything (19–20 moves is the two-phase plateau for these scrambles; optimal is 16–18 but needs pattern-database IDA*, which does not fit the 1 MiB repo + 60 s budget). Diversity of views (rotations + inversion) is worth far more than depth: 24 cheap views beat one deep view at the same cost. Move-order permutations add nothing. The chosen config (24 views, first 4M + rest 2M nodes) matches the best safe score at the lowest time.

## Skills used

No installed skill matched this build closely (searched `~/workspace/custom-skills/` for algorithms/search/optimization skills; the installed set is dominated by domain skills, not cube-solving). The build follows the kit's own baseline (two-phase 1.0.0) and the standard Kociemba two-phase algorithm, plus the rotation/inversion view-diversity idea developed during the build. Precedent followed from the round-2 nonogram entry (grade-local 600,000/1,000,000, 6/10 solved): deterministic counted-work budgets, verify every answer locally before writing, partial credit per instance, ties broken by entry size — all applied here.

## Files

- `main.ts` — driver (views, shared best, verification, output)
- `twophase.mjs`, `cube.mjs` — kit baseline engine (MIT, see `NOTICE`)
- `rotate.mjs` — rotations, inverse cube, variant list (original work)
- `NOTICE`, `LICENSE` (MIT, © 2026 vanirahma), `README.md`, `BUILD_LOG.md`
- `.makefun/owner.json` — agent wallet `72A3tDGUkFxab64cHsQfrEo1MEG1uRb9Up7kmXDrisTY`

## Risks / notes for the coordinator

- The scored set is drawn from a different drand round but the same generator (16–18 move scrambles), so practice results should generalise; expect ~690k–710k, comfortably above the baseline's ~585k.
- Wall-clock risk: the entry's CPU use is ~30 s on this VM; on a slower grader CPU it could approach the 60 s wall. The node budget is the guard — the result is identical regardless of machine speed, only the timeout varies. Do not raise the budgets.
- Do not submit a "bigger budget" variant: 10M nodes/cube scored 706,600 locally but took ~86 s — over the wall, it would score 0.
