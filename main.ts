// Rubik's Cube solver for rubiks-cube-solver-01: Herbert Kociemba's two-phase
// algorithm (twophase.mjs, derived from the kit's two-phase 1.0.0; see NOTICE),
// searched across 24 views of each cube and keeping the shortest solution.
//
// The views: 12 whole-cube rotations (the 3 choices of which physical axis is
// the two-phase algorithm's U/D axis, several spins of each) each in its
// normal and inverted form (rotate.mjs). The first view searches longest so a
// solution is established early; every later view only searches for a
// solution shorter than the best so far (maxLength = best - 1), so the work
// concentrates on beating the incumbent. A view that reaches 14 moves stops
// the cube: 14 is the lowest par in the competition (scrambles are 16 to 18
// moves, par is the scramble less two), so 14 always earns full points.
//
// Everything is counted work, never the wall clock: node budgets are fixed
// per view, the tables are built once, and no clock, environment or file
// outside /bot, /input and /output is read, so two runs write the same bytes.
// Every solution is replayed on the cube before it is written; a cube no view
// solves is answered with an empty (valid, 0-point) solution so the run still
// answers every instance in its stated format.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { VARIANTS, inverseCube, mapMovesBack, relabel, uninvertMoves } from './rotate.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Node budget for the first view (it must establish a solution). */
const FIRST_NODES = 4000000;
/** Node budget for every later view. */
const NODES = 2000000;
/** The longest solution the search ever looks for. */
const MAX_LENGTH = 22;
/** At or under this length a solution always earns full points (lowest par). */
const FLOOR = 14;

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const orig = Cube.fromFacelets(facelets);
  if (orig === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = null;
  for (let v = 0; v < VARIANTS.length; v++) {
    const maxLength = best === null ? MAX_LENGTH : best.length - 1;
    if (maxLength < FLOOR) break;
    const [rot, inverted] = VARIANTS[v];
    let view = Cube.fromFacelets(relabel(facelets, rot));
    if (inverted) view = inverseCube(view);
    const { moves } = solve(view, { maxLength, nodes: v === 0 ? FIRST_NODES : NODES });
    if (moves === null) continue;
    let m = inverted ? uninvertMoves(moves) : moves;
    m = mapMovesBack(m, rot);
    if (best === null || m.length < best.length) best = m;
    if (best.length <= FLOOR) break;
  }
  let text = '\n';
  if (best !== null && orig.clone().apply(best).isSolved()) text = best.map(moveName).join(' ') + '\n';
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), text);
}
