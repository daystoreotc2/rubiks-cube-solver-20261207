// Whole-cube relabellings and the inverse cube (original work for this entry).
//
// The two-phase search treats the U/D axis as special. The same scrambled cube
// looks like a different search problem under each of the 24 whole-cube
// rotations (3 choices of which physical axis is the U/D axis, 8 rotations
// each), and under inversion (the inverse cube's solution, reversed and
// inverted move by move, solves the cube). Searching several of these variants
// with a shared best length finds shorter solutions than any single view.
//
// A relabelling is a rotation of the cube: the facelet in slot s moves to slot
// rho[s] and its colour letter is renamed by the same rotation's face map
// sigma (old face -> new face). Colours are renamed so the centres still name
// their own faces, which is what Cube.fromFacelets requires. Slots are located
// by their facelet-centre coordinates on the surface (in thirds, so the three
// facelets of one corner cubie do not collide), and a rotation is a signed
// permutation of those coordinates.

import { Cube } from './cube.mjs';

export const FACES = 'URFDLB';

/** Facelet-centre coordinates (x, y, z) in thirds, faces in U R F D L B order. */
function slotCoords(f, i, j) {
  switch (f) {
    case 0: return [2 * (j - 1), 3, 2 * (i - 1)]; // U: rows run B -> F, cols L -> R
    case 1: return [3, 2 * (1 - i), 2 * (1 - j)]; // R: rows run U -> D, cols F -> B
    case 2: return [2 * (j - 1), 2 * (1 - i), 3]; // F: rows run U -> D, cols L -> R
    case 3: return [2 * (j - 1), -3, 2 * (1 - i)]; // D: rows run F -> B, cols L -> R
    case 4: return [-3, 2 * (1 - i), 2 * (j - 1)]; // L: rows run U -> D, cols B -> F
    case 5: return [2 * (1 - j), 2 * (1 - i), -3]; // B: rows run U -> D, cols R -> L
  }
  throw new Error('no face ' + f);
}

const coordToSlot = new Map();
for (let f = 0; f < 6; f++) {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) coordToSlot.set(slotCoords(f, i, j).join(','), 9 * f + 3 * i + j);
  }
}
const faceOfSlot = (s) => (s / 9) | 0;

/** The relabelling {rho, sigma} of the rotation R acting on coordinates. */
function makeRotation(R) {
  const rho = new Array(54);
  for (let s = 0; s < 54; s++) {
    const f = faceOfSlot(s);
    const i = ((s % 9) / 3) | 0;
    const j = s % 3;
    const [x, y, z] = slotCoords(f, i, j);
    const [x2, y2, z2] = R(x, y, z);
    const t = coordToSlot.get([x2, y2, z2].join(','));
    if (t === undefined) throw new Error('rotation has no slot for ' + [x2, y2, z2]);
    rho[s] = t;
  }
  const sigma = new Array(6);
  for (let f = 0; f < 6; f++) {
    const [x, y, z] = slotCoords(f, 1, 1); // a face's centre is its normal
    const [x2, y2, z2] = R(x, y, z);
    sigma[f] = faceOfSlot(coordToSlot.get([x2, y2, z2].join(',')));
  }
  return { rho, sigma };
}

/** All 24 rotations, generated from quarter turns about the R and U axes. */
function allRotations() {
  const rotX = (x, y, z) => [x, -z, y]; // U -> F
  const rotY = (x, y, z) => [z, y, -x]; // F -> R
  const compose = (A, B) => (x, y, z) => A(...B(x, y, z));
  const seen = new Map();
  const out = [];
  const queue = [(x, y, z) => [x, y, z]];
  while (queue.length > 0) {
    const R = queue.shift();
    const rot = makeRotation(R);
    const key = rot.sigma.join(',');
    if (seen.has(key)) continue;
    seen.set(key, true);
    out.push(rot);
    queue.push(compose(rotX, R), compose(rotY, R));
  }
  if (out.length !== 24) throw new Error('expected 24 rotations, got ' + out.length);
  return out;
}

const ROTS24 = allRotations();
/** Which old face becomes the new U face: the rotation's U/D axis. */
const axisOf = (rot) => rot.sigma.indexOf(0);
ROTS24.sort((a, b) => axisOf(a) - axisOf(b) || a.sigma.join(',').localeCompare(b.sigma.join(',')));

/** The identity rotation (sigma 0,1,2,3,4,5), for the first variant. */
export const IDENTITY = ROTS24.find((r) => r.sigma.join(',') === '0,1,2,3,4,5');

/**
 * The search variants: 12 rotations (every other of the 24, so the 3 axes and
 * several spins of each are covered) each in its normal and inverted form,
 * in rotation order — the identity rotation first, so the first variant
 * establishes a solution. A variant is [rotation, inverted].
 */
export const VARIANTS = (() => {
  const list = [];
  for (let i = 0; i < 24; i += 2) list.push([ROTS24[i], false], [ROTS24[i], true]);
  return list;
})();

/** The facelet string of the cube relabelled by `rot`. */
export function relabel(str, rot) {
  const out = new Array(54);
  for (let s = 0; s < 54; s++) out[rot.rho[s]] = FACES[rot.sigma[FACES.indexOf(str[s])]];
  return out.join('');
}

/** A move list on the relabelled cube, mapped back to the original faces. */
export function mapMovesBack(moves, rot) {
  const inv = new Array(6);
  for (let f = 0; f < 6; f++) inv[rot.sigma[f]] = f;
  return moves.map((m) => inv[(m / 3) | 0] * 3 + (m % 3));
}

/** The inverse cube: undoing `c` is doing `inverseCube(c)`. */
export function inverseCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** One move inverted (a quarter turn the other way; a half turn is its own). */
export const invertMove = (m) => ((m / 3) | 0) * 3 + (m % 3 === 0 ? 2 : m % 3 === 2 ? 0 : 1);

/** A solution of the inverse cube, as a solution of the cube itself. */
export function uninvertMoves(moves) {
  return moves.map(invertMove).reverse();
}
