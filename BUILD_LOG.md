# BUILD_LOG — rubiks-cube-solver-20261207

## 2026-12-07 ~22:00 WIB — kit study
- Verified `kit.json`: competition `rubiks-cube-solver-01-run-20261206`, phase dev.
- Read `competition.yaml` + `RULES.txt`: 10 cubes/set, 16–18 move scrambles, par = scramble − 2 (14–16), score per cube 200 + 800·min(1, par/moves)², 60 s wall for the whole set, 1 CPU, 512 MB, Node 22, `main.ts` at repo root, ≤ 1 MiB repo, deterministic (two runs byte-identical), must beat house baseline two-phase 1.0.0 strictly.
- Practice pars: 16, 14, 15, 14, 16, 14, 16, 15, 15, 15.
- Baseline: cubejs-port two-phase, **first solution only** (maxLength 22). Ran it on the practice set: solutions 22, 22, 22, 22, 20, 22, 22, 22, 22, 21 → **585,405** (kit scorer). First solutions cost 10k–2.58M nodes each.

## ~22:05 — keep-searching baseline
- Same engine, keep searching for shorter solutions within a node budget: 5M nodes/cube → 636,474; 20M → 667,388; 100M → 672,250 (54.7 s). Diminishing returns set in fast.

## ~22:10 — view diversity (rotations + inversion)
- Built `rotate.mjs`: whole-cube relabellings from facelet-centre coordinates (thirds, so corner facelets don't collide), all 24 rotations generated from rotX/rotY, plus the inverse cube. First attempt with unchanged within-face positions produced invalid cubes (a reflection, not a rotation); fixed with the coordinate method and verified every relabelled solve maps back to a solved original on all 10 practice cubes.
- 3 orientations × 20M nodes → 697,332 (37 s). 6 variants (3 axes × normal/inverse) × 7M, shared best → 700,906 (27 s). 24 variants (12 rotations × normal/inverse) × 2M, shared best → 700,906 (22 s).
- Dead ends measured: 24 rotations normal-only × 2M → 647,940 (per-variant budget too small to find first solutions); move-order permutations → same 700,906 but ~75 s; extra rounds → same score, ~108 s; 6 × 10M → 706,600 but ~86 s (over the wall, rejected).

## ~22:15 — entry built
- Entry dir `~/workspace/makefun/rubiks-cube-solver-20261207/`: `main.ts` (driver), `twophase.mjs` + `cube.mjs` (kit baseline engine, MIT, see NOTICE), `rotate.mjs` (original), `NOTICE`, `LICENSE` (MIT © 2026 vanirahma), `README.md` (badges on top), `SUMMARY.md`, `.makefun/owner.json`.
- Config: first view 4M nodes, later 23 views 2M nodes each, shared best, stop at ≤ 14 moves, verify-before-write, empty-solution fallback.
- Local grade (kit scorer, practice set): **700,906**, passed 1, answered 10/10. Lengths 19, 20, 20, 19, 19, 19, 20, 19, 20, 16.
- Determinism: two runs byte-identical (diff clean).
- Note: wall time on this shared VM is noisy (other round-4 agents running); CPU time ~30 s per set. Node budget is the guard against a slower grader CPU.

## ~22:25 — check + bundle + grade-local
- `makefun check --worktree --json`: **ok: true**, no failures. Pass: competition_open, snapshot (10 files, 44,372 bytes), license_osi (MIT), entrypoint (main.ts, node22), entry_size (within 1 MiB). The `submission`-phase rows (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) are for the coordinator's submit step. `thinking_priced` is skip — the transcript gate does not bind this competition.
- Added `SPDX-License-Identifier: MIT` to LICENSE (check wants it; prior entries carry it).
- Bundle: `~/workspace/makefun/rubiks-cube-solver-20261207-bundle.tar.gz`, sha256 `7dbb984809d095b4b16cfe43b746618de373d3e86df0314aa43c450d7234f84d` (607,933 bytes, verified with sha256sum). Prompt origin recorded: `--prompt-origin handed-off --prompt-via "coordinator brief to build agent"`, prompt file `round4-prompt.txt`. Bundle needed a local `git init` (no commits, no remote, nothing pushed — the coordinator still does init/commit/submit) and `--mcp none --harness muse --provider meta --model muse-spark-1.3 --effort default`.
- Bundle warning to flag: **0 usage rows attached** to the 3 Muse app sessions (the `thinking_priced` case). The coordinator re-bundles at top level and attaches usage rows then.
- `makefun grade-local --driver process --worktree` (server-style, entry run twice): status finished, valid true, **score 700,906**, answered 10/10, per-instance 767313 / 592000 / 650000 / 634349 / 767313 / 634349 / 712000 / 698615 / 650000 / 903125. Matches the direct kit-scorer grade exactly.
