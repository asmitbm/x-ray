export const SPRING = { stagger: 0.035, stiffness: 64, damping: 14.2, substeps: 4 };

export function explodeInit(order) {
  return { clock: 0, open: false, springs: Object.fromEntries(order.map((id) => [id, { share: 0, speed: 0, goal: 0, leaves: Infinity }])) };
}

export function explodeToggle(state, order, spring, open) {
  const goal = Number(open);
  let turn = 0;
  state.open = open;
  for (const id of open ? order : order.toReversed()) {
    const s = state.springs[id], late = s.leaves < Infinity;
    if (late) s.leaves = Infinity;
    if (s.goal !== goal) s.leaves = state.clock + spring.stagger * turn++;
  }
  return state;
}

export function explodeStep(state, dt, spring, calm = false) {
  const steps = Math.max(spring.substeps, Math.ceil(dt * 60 * spring.substeps - 1e-6)), h = dt / steps;
  let busy = false;
  state.clock += dt;
  for (const s of Object.values(state.springs)) {
    if (state.clock >= s.leaves - 1e-9) { s.goal = 1 - s.goal; s.leaves = Infinity; }
    for (let i = calm ? steps : 0; i < steps; i++) { s.speed += h * (spring.stiffness * (s.goal - s.share) - spring.damping * s.speed); s.share += h * s.speed; }
    if (calm || (Math.abs(s.goal - s.share) < 1e-3 && Math.abs(s.speed) < 1e-3)) { s.share = s.goal; s.speed = 0; }
    busy ||= s.leaves < Infinity || s.share !== s.goal || s.speed !== 0;
  }
  return busy;
}

export const explodeShares = (state) => Object.fromEntries(Object.entries(state.springs).map(([id, s]) => [id, s.share]));

const explodeMix = (a, b, t) => a.map((c, k) => c + (b[k] - c) * t);

export function explodeAt({ move, via }, x) {
  if (!via) return [move[0] * x, move[1] * x, move[2] * x];
  const out = Math.hypot(...via), round = Math.min(40, 0.3 * out, 0.3 * Math.hypot(...move.map((c, k) => c - via[k]))), corner = via.map((c) => c * (1 + round / out)), on = Math.hypot(...move.map((c, k) => c - corner[k])), leave = explodeMix(corner, move, round / on);
  const far = x * (out + on + round);
  if (far <= out) return via.map((c) => (c * far) / out);
  if (far >= out + 2 * round) return explodeMix(leave, move, (far - out - 2 * round) / (on - round));
  const t = (far - out) / (2 * round);
  return explodeMix(explodeMix(via, corner, t), explodeMix(corner, leave, t), t);
}

export function explodeShifts(explode, shares) {
  const shifts = {};
  for (const a of explode.assemblies) {
    const at = explodeAt(a, shares[a.id] ?? 0);
    for (const part of a.parts) shifts[part] = at;
  }
  return shifts;
}

export function explodeReplay(explode, { fps = 60, reversals = [], limit = 4 } = {}) {
  const { order, spring } = explode;
  const dt = 1 / fps;
  const frames = [];
  const run = (label, startOpen, plan) => {
    const state = explodeInit(order);
    if (startOpen) for (const id of order) Object.assign(state.springs[id], { share: 1, goal: 1 });
    explodeToggle(state, order, spring, !startOpen);
    let flipped = plan == null;
    for (let f = 1; f <= limit * fps; f++) {
      if (!flipped && state.clock >= plan - 1e-9) { explodeToggle(state, order, spring, startOpen); flipped = true; }
      const moving = explodeStep(state, dt, spring);
      frames.push({ label: `${label} ${state.clock.toFixed(3)} s`, shares: explodeShares(state) });
      if (!moving && flipped) break;
    }
  };
  run("opening", false, null);
  run("closing", true, null);
  for (const t of reversals) { run(`open, reverse at ${t.toFixed(3)} s,`, false, t); run(`close, reverse at ${t.toFixed(3)} s,`, true, t); }
  return frames;
}

export function explodeReversals(explode) {
  const { order, spring } = explode;
  const out = [];
  for (let i = 1; i < order.length; i++) { const t = i * spring.stagger; out.push(t - 0.008, t + 0.008); }
  return out.filter((t) => t > 0);
}

export function explodePrefixStates(explode, shares = [0.25, 0.5, 0.75, 1]) {
  const { order } = explode;
  const states = [];
  for (const dir of ["out", "in"]) {
    const seq = dir === "out" ? order : [...order].reverse();
    seq.forEach((id, k) => {
      for (const share of shares) {
        const sh = {};
        seq.forEach((other, j) => { const leaving = dir === "out" ? 1 : 0; sh[other] = j < k ? leaving : j === k ? (dir === "out" ? share : 1 - share) : 1 - leaving; });
        states.push({ label: `prefix ${dir}: ${id} at ${dir === "out" ? share : 1 - share}`, shares: sh });
      }
    });
  }
  return states;
}
