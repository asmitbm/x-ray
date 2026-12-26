const GPU_KIT = () => ({ BEAM_TUNE, SCATTER, beamHalton, beamBins, beamFrame, beamRay, beamOpens, beamExposure, beamArcDir, beamBlend, beamFold, beamTilt });
export function prepareXray(prims) {
  const prepared = beamMeasure(beamPrepare(prims, muOf, photoOf));
  prepared.ready = xrayGpu.ready(prepared, GPU_KIT());
  return beamPack(prepared);
}
export async function mountXray({ stage, prims, prepared: given = null, views, kv: kv0 = 60, fits, viewBox, parts = [], tune = {}, preferSvg = false, explode = null, energy = null, root = document, look: firstLook = null, remember = true, viewNames = {}, pose = null, overlay = null, density = 2, foot = 0, fill = false, tours = Infinity, riso = null }) {
  const host = root === document ? document.body : root;
  const svg = stage.querySelector("svg");
  let canvas = stage.querySelector("canvas");
  const readout = root.querySelector("[data-readout]");
  const slider = root.querySelector("[data-kv]");
  const kvValue = root.querySelector("[data-kv-value]");
  const buttons = [...root.querySelectorAll(".xr-view")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const theme = host.dataset.theme === "print" ? "print" : "film";
  const labelOf = Object.fromEntries(parts.map((p) => [p.part, p.label]));
  const apartButton = root.querySelector("[data-apart]");
  const assemblyKeys = [...root.querySelectorAll(".xr-assembly-key")];
  const assemblyOf = {};
  if (explode) for (const a of explode.assemblies) for (const part of a.parts) assemblyOf[part] = a;
  const blast = explode ? explodeInit(explode.order) : null;
  let shifts = {}, hotAssembly = null, fitScale = null, fitCentre = null;
  const toKv = (v) => (energy ? 60 * Math.pow(v / energy.ref, energy.exponent / 2.2) : v);
  const fromKv = (v) => (energy ? energy.ref * Math.pow(v / 60, 2.2 / energy.exponent) : v);
  const lo = toKv(energy ? energy.min : 35), hi = toKv(energy ? energy.max : 110);
  const amount = (v) => (energy ? fromKv(v).toFixed(1) : String(Math.round(v)));
  const unit = energy ? energy.unit : "kV";
  let view = views[0], kv = kv0, soft = kv0, target = kv0, hot = null;
  const swing = energy ? Math.min(kv0 - lo, hi - kv0) * 0.8 : Math.max(6, Math.min(22, kv0 - 35, 110 - kv0));
  const HOLD = tours < Infinity ? 1 : 5, SWAY = tours < Infinity ? 8 : 14, CREEP = 0.03;
  const cost = [8, 8], gaps = [];
  let every = 1, seen = 0, late = false, strain = 0, retry = 0, flight = 0, raised = false, skip = 0, gone = false, paused = false, held = false, burst = 4, ease = 1, floor = 0.8, roof = 1, rate = 0, rated = "film", thin = false, moving = false, pace = 1 / 60, smooth = 0, frame = 0, last = 0, clock = 0, touring = !still.matches && tours > 0, visible = false, lull = 0, dirty = true, fresh = false;
  const engine = new URLSearchParams(location.search).get("engine");
  const wants = preferSvg || !canvas || engine === "svg" ? [] : ["webgpu", "webgl"].filter((e) => !engine || e === engine);
  let shapes = typeof prims === "function" ? null : prims, beam = null, prepared = null, quat = null, quatTarget = null, rock = 0, partBoxes = [];
  const scaleBase = Math.min(...views.map((v) => fits[v].scale));
  const centre = [0, 0, 0];
  const homeRows = (name) => beamLeanRows(name, beamLeanOf(pose, name));
  const covered = () => !!overlay?.covers();
  const hideStill = () => { svg.setAttribute("aria-hidden", "true"); svg.style.visibility = "hidden"; svg.style.position = "absolute"; };
  const showStill = () => { svg.removeAttribute("aria-hidden"); svg.style.visibility = ""; svg.style.position = ""; };
  const gpuReady = wants.includes("webgpu") && typeof xrayGpu !== "undefined" && (await xrayGpu.supported());
  const glReady = wants.includes("webgl") && typeof beamSupported === "function" && beamSupported();
  if (gpuReady || glReady) {
    const own = async () => beamMeasure(beamPrepare((shapes ??= await prims()), muOf, photoOf));
    prepared = gpuReady && given ? given : await own();
    quat = beamQuatFromRows(homeRows(view));
    quatTarget = quat.slice();
    partBoxes = prepared.boxes;
    for (let k = 0; k < 3; k++) centre[k] = (Math.min(...partBoxes.map((b) => b.min[k])) + Math.max(...partBoxes.map((b) => b.max[k]))) / 2;
    hideStill();
    if (gpuReady) {
      try { beam = await xrayGpu.mount(canvas, prepared, { tune }, GPU_KIT()); }
      catch (error) { console.warn("x-ray: vgpu beam unavailable, trying WebGL", error); if (glReady) prepared = await own(); const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; }
    }
    if (!beam && glReady) {
      try { beam = beamMount(canvas, prepared, { theme, tune, preserve: true }); }
      catch (error) { console.warn("x-ray: WebGL beam unavailable, using SVG", error); }
    }
    if (beam) {
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", svg.getAttribute("aria-label") || "");
      stage.setAttribute("data-beam", beam.kind ?? "webgl");
    } else showStill();
  }
  if (!beam) {
    shapes ??= await prims();
    if (canvas) canvas.remove();
    stage.setAttribute("data-beam", "svg");
  }
  const beamGroup = svg.querySelector(".xr-beam");
  const defs = svg.querySelector("defs");
  const fixedDefs = [...defs.querySelectorAll("filter")].map((n) => n.outerHTML).join("");
  let drawn = { kv: NaN, view: "" };
  const lookButtons = [...root.querySelectorAll(".xr-look")];
  const hasDepth = !!beam && beam.kind === "webgpu";
  const kept = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  let look = hasDepth && (firstLook ?? kept("xray-look")) === "depth" ? "depth" : "film";
  function setLook(id, keep = remember) {
    look = hasDepth && id === "depth" ? "depth" : "film";
    host.dataset.look = look;
    for (const b of lookButtons) b.setAttribute("aria-pressed", String(b.dataset.look === look));
    if (keep) { try { localStorage.setItem("xray-look", look); } catch {} }
    if (rate) setPace({ w: canvas.width, h: canvas.height });
    dirty = true;
  }
  if (!hasDepth) for (const g of root.querySelectorAll(".xr-looks")) g.hidden = true;
  const palButtons = [...root.querySelectorAll(".xr-pal")];
  const stored = () => { try { return localStorage.getItem("xray-palette"); } catch { return null; } };
  const duo = riso ?? JSON.parse(root.querySelector("[data-riso]")?.dataset.riso ?? "null") ?? {};
  let palette = paletteColours(PALETTES.some((p) => p.id === stored()) ? stored() : "film", theme, duo.paper);
  const inked = () => (palette.mode === "riso" ? duo.parts ?? [] : []);
  function setPalette(id, keep = remember) {
    palette = paletteColours(id, theme, duo.paper);
    host.dataset.palette = palette.id;
    stage.style.setProperty("--xray-film", palette.css.film);
    stage.style.setProperty("--xray-ink", palette.css.ink);
    stage.style.setProperty("--xray-accent", palette.css.accent);
    for (const b of palButtons) b.setAttribute("aria-pressed", String(b.dataset.palette === palette.id));
    if (keep) { try { localStorage.setItem("xray-palette", palette.id); } catch {} }
    dirty = true;
  }
  stage.style.setProperty("--xr-ar", String(viewBox[0] / viewBox[1]));
  const asked = (v) => (typeof v === "function" ? v() : v);
  const reachOf = (rows, moved = {}) => {
    const b = [Infinity, -Infinity, Infinity, -Infinity];
    for (const box of partBoxes) {
      const s = moved[box.part] ?? [0, 0, 0];
      for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) {
        const p = [x + s[0], y + s[1], z + s[2]], u = rows[0][0] * p[0] + rows[0][1] * p[1] + rows[0][2] * p[2], v = rows[1][0] * p[0] + rows[1][1] * p[1] + rows[1][2] * p[2];
        b[0] = Math.min(b[0], u); b[1] = Math.max(b[1], u); b[2] = Math.min(b[2], v); b[3] = Math.max(b[3], v);
      }
    }
    return b;
  };
  const inside = (l, [x0, x1, y0, y1]) => Math.min((l.w * 0.88) / Math.max(1e-3, x1 - x0), (l.tall * 0.86) / Math.max(1e-3, y1 - y0));
  const homes = {};
  let room = 0;
  const roomFor = () => (room ||= Math.min(1, ...views.filter((v) => pose?.[v]).map((v) => (inside({ w: viewBox[0], tall: viewBox[1] }, reachOf(homeRows(v))) * 1.08) / scaleBase)));
  let zoom = 0, zooming = false, beat = 1 / 60;
  function layout() {
    if (!beam) return null;
    const box = stage.getBoundingClientRect();
    const most = Math.min(asked(density), devicePixelRatio || 1), dpr = most * (moving && !hasDepth ? ease : 1);
    const cssW = Math.max(1, Math.round(box.width));
    const cssH = Math.max(1, Math.round((cssW * viewBox[1]) / viewBox[0]));
    floor = Math.min(hasDepth ? 0.75 : 0.8, Math.max(0.5, Math.sqrt(1.9e6 / (cssW * cssH)) / most));
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    const w = Math.round(cssW * dpr), h = Math.round(cssH * dpr);
    beam.resize(w, h);
    const l = { w, h, dpr, tall: h - asked(foot) * dpr, scale: scaleBase * roomFor() * (w / viewBox[0]) };
    if (asked(fill)) {
      const goal = inside(l, (homes[view] ??= reachOf(homeRows(view)))) / dpr;
      zoom = zoom && !still.matches ? zoom + (goal - zoom) * (1 - Math.exp(-beat / 0.22)) : goal;
      zooming = Math.abs(zoom / goal - 1) > 0.002;
      l.scale = zoom * dpr;
    } else { zoom = 0; zooming = false; }
    return l;
  }
  const metered = new Map();
  let exposure = null, reading = 0;
  const aim = () => (stage.__camera ? { tube: stage.__camera.tube, plane: stage.__camera.plane } : { flat: !!stage.__parallel });
  function meterFor(l) {
    const open = !!(blast && blast.open), key = view + (open ? "+" : "") + (look === "depth" ? "*" : "") + (stage.__camera ? "@" : "");
    if (metered.has(key)) return metered.get(key);
    const last = [...metered.values()].pop() ?? { window: 2, toe: 2.6 };
    const rows = stage.__camera ? stage.__camera.rows : open ? beamQuatToRows(apartView()) : homeRows(view);
    const moved = open ? explodeShifts(explode, Object.fromEntries(Object.keys(blast.springs).map((id) => [id, 1]))) : {};
    const f = frameBox(rows, moved, open ? 1 : 0, l);
    const found = beam.meter({ apart: open, look, rows, scale: f.scale, offset: f.offset, kv: kv0, shifts: moved, colours: palette, dpr: l.dpr, flatSpectrum: !!energy, ...aim() });
    if (found && typeof found.then === "function") {
      metered.set(key, last);
      reading++;
      found.then((value) => { reading--; if (value) metered.set(key, value); dirty = true; run(); }, () => { reading--; });
      return last;
    }
    metered.set(key, found);
    return found;
  }
  function frameBox(rows, moved, share, l) {
    if (stage.__camera) {
      const [x0, y0, x1, y1] = stage.__camera.box, scale = Math.min(l.w / (x1 - x0), l.tall / (y1 - y0));
      return { scale, offset: [l.w / 2 - ((x0 + x1) / 2) * scale, l.tall / 2 - ((y0 + y1) / 2) * scale] };
    }
    let cx = rows[0][0] * centre[0] + rows[0][1] * centre[1] + rows[0][2] * centre[2];
    let cy = rows[1][0] * centre[0] + rows[1][1] * centre[1] + rows[1][2] * centre[2];
    let scale = l.scale;
    if (share > 1e-4) {
      const [x0, x1, y0, y1] = reachOf(rows, moved), fit = inside(l, [x0, x1, y0, y1]);
      const blend = Math.min(1, share);
      scale = Math.min(l.scale, fit) * blend + l.scale * (1 - blend);
      cx = cx * (1 - blend) + ((x0 + x1) / 2) * blend;
      cy = cy * (1 - blend) + ((y0 + y1) / 2) * blend;
    }
    return { scale, offset: [l.w / 2 - cx * scale, l.tall / 2 - cy * scale] };
  }
  function setPace(l) {
    const took = rate * l.w * l.h * (look === rated ? 1 : look === "depth" ? 2 : 0.5), most = look === "depth" ? 13 : 22;
    roof = 1;
    late = false;
    burst = took < 4.5 ? 3 : took < 7 ? 2 : 1;
    thin = took > 8;
    ease = took > most ? Math.max(floor, Math.sqrt(most / took)) : 1;
  }
  async function gauge() {
    const l = layout(), rows = homeRows(view), f = frameBox(rows, {}, 0, l), time = async () => {
      await beam.settled();
      const from = performance.now();
      beam.render({ rows, scale: f.scale, offset: f.offset, kv, hotParts: inked(), shifts: {}, colours: palette, cue: 0, exposure: meterFor(l), moving: true, quick: false, look, dpr: l.dpr, flatSpectrum: !!energy, flat: !!stage.__parallel }, 1);
      await beam.settled();
      return performance.now() - from;
    };
    rate = Math.min(await time(), await time()) / (l.w * l.h);
    rated = look;
    setPace(l);
  }
  function paintGl() {
    const l = layout();
    if (!l) return;
    const rows = stage.__camera ? stage.__camera.rows : beamQuatToRows(quat);
    const share = blast ? Math.max(0, ...Object.values(blast.springs).map((s) => Math.abs(s.share))) : 0;
    const { scale, offset } = frameBox(rows, shifts, share, l);
    const goal = meterFor(l);
    exposure = exposure && !still.matches ? { window: exposure.window + (goal.window - exposure.window) * 0.12, toe: exposure.toe + (goal.toe - exposure.toe) * 0.12, gain: (exposure.gain ?? 1) + ((goal.gain ?? 1) - (exposure.gain ?? 1)) * 0.12 } : { ...goal };
    unmetered = Math.abs(exposure.window / goal.window - 1) + Math.abs(exposure.toe - goal.toe) + Math.abs((exposure.gain ?? 1) - (goal.gain ?? 1)) > 0.01;
    const home = homeRows(view)[2];
    const off = 1 - (rows[2][0] * home[0] + rows[2][1] * home[1] + rows[2][2] * home[2]);
    const cue = 0.6 * Math.min(1, Math.max(0, (off - 0.03) / 0.25));
    if (!covered()) beam.render({ rows, scale, offset, kv, tint: tinted(), hotParts: inked(), shifts, colours: palette, cue, exposure, moving, ease, quick: moving && burst < 4, thin, look, dpr: l.dpr, flatSpectrum: !!energy, ...aim() }, burst);
    stage.__beamState = { rows, scale, offset, w: l.w, h: l.h, shifts, apart: blast ? blast.open : false, share };
    if (overlay) overlay.paint({ ...stage.__beamState, frame: beamFrame(prepared, { rows, scale, offset, shifts }, l, { ...BEAM_TUNE, ...tune }) });
  }
  function paintSvg() {
    if (drawn.kv === kv && drawn.view === view) return;
    const out = render(shapes, { view, kv, fit: fits[view] });
    defs.innerHTML = fixedDefs + out.defs;
    beamGroup.innerHTML = out.body;
    drawn = { kv, view };
    if (hot) mark(hot);
  }
  let unmetered = false;
  const tinted = () => hotAssembly?.parts ?? (hot ? [hot] : null);
  const recolour = () => { if (beam?.tint) fresh = true; else dirty = true; };
  function paint() { fresh = false; if (beam) { paintGl(); dirty = unmetered || zooming; } else { paintSvg(); dirty = false; } }
  const OPPOSITE = { above: "below", below: "above", top: "bottom", bottom: "top", back: "the front", front: "the back", right: "the left", left: "the right", rear: "the front", side: "the far side", edge: "the far edge" };
  function facing() {
    if (!beam || (blast && blast.open)) return "rest";
    const now = beamQuatToRows(touring ? quat : quatTarget)[2], home = homeRows(view)[2];
    const d = now[0] * home[0] + now[1] * home[1] + now[2] * home[2];
    return d > 0.9 ? "rest" : d < -0.9 ? "flipped" : "turned";
  }
  let faced = "rest";
  function say() {
    const f = facing();
    if (f !== faced) { faced = f; for (const b of buttons) b.setAttribute("aria-pressed", String(f === "rest" && b.dataset.view === view)); }
    const where = f === "rest" ? (viewNames[view] ?? view) + " view" : f === "flipped" ? "seen from " + (OPPOSITE[view] ?? "the far side") : "turned";
    const state = blast ? (blast.open ? "apart · " : "") + explode.assemblies.length + " assemblies · " : "";
    const head = amount(kv) + " " + unit + " · ";
    const text = hotAssembly ? head + hotAssembly.label : hot && labelOf[hot] ? head + labelOf[hot] : head + state + (views.length > 1 || f !== "rest" ? where + " · " : "") + parts.length + " parts";
    if (readout && readout.textContent !== text) readout.textContent = text;
    if (kvValue) kvValue.textContent = amount(kv);
  }
  function mark(id) {
    for (const el of root.querySelectorAll("[data-hot]")) el.removeAttribute("data-hot");
    if (!id) return;
    for (const el of root.querySelectorAll('.xr-part[data-part="' + id + '"], .xr-key[data-for="' + id + '"]')) el.setAttribute("data-hot", "");
  }
  function setHot(id) { if (hot === id && !hotAssembly) return; hot = id; hotAssembly = null; for (const k of assemblyKeys) k.removeAttribute("data-hot"); mark(id); recolour(); say(); run(); }
  function setAssembly(a) {
    hotAssembly = a; hot = null; mark(null);
    for (const k of assemblyKeys) { if (a && k.dataset.assembly === a.id) k.setAttribute("data-hot", ""); else k.removeAttribute("data-hot"); }
    if (a) for (const part of a.parts) for (const el of root.querySelectorAll('.xr-key[data-for="' + part + '"]')) el.setAttribute("data-hot", "");
    recolour(); say(); run();
  }
  function apartView() {
    const base = beamQuatFromRows(pose?.[view] ? beamViewMatrix(view) : homeRows(view));
    const v = explode.view ?? { yaw: 0.62, pitch: -0.42 };
    return beamQuatNorm(beamQuatMul(beamQuatAxis([0, 1, 0], v.yaw), beamQuatMul(beamQuatAxis([1, 0, 0], v.pitch), base)));
  }
  function takeApart(open) {
    if (!blast) return;
    held = false;
    explodeToggle(blast, explode.order, explode.spring, open);
    if (apartButton) { apartButton.setAttribute("aria-pressed", String(open)); apartButton.textContent = open ? "Put together" : "Take apart"; }
    if (beam) quatTarget = open ? apartView() : beamQuatFromRows(homeRows(view));
    touring = false; dirty = true; describe(); say(); rest(); run();
  }
  function describe() {
    stage.setAttribute("aria-valuenow", amount(target));
    stage.setAttribute("aria-valuetext", (blast && blast.open ? "taken apart, " : "") + (views.length > 1 ? view + " view at " : "") + amount(target) + " " + unit);
  }
  const sent = () => {
    if (!hasDepth) return;
    const from = performance.now(), alone = !flight, kind = +moving;
    flight++;
    beam.settled().then(() => { flight--; if (alone) cost[kind] += (performance.now() - from - cost[kind]) * 0.4; }, () => { flight--; });
  };
  const early = (now) => {
    const gap = now - seen;
    if (seen && gap > 2 && gap < 40) { gaps.push(gap); if (gaps.length > 9) gaps.shift(); }
    seen = now;
    const period = [...gaps].sort((a, b) => a - b)[gaps.length >> 1] ?? 16.7;
    every = period > 12 ? 1 : moving && late ? 3 : cost[+moving] < (every > 1 ? 4.5 : 6) ? 1 : 2;
    return last > 0 && now - last < (every - 0.5) * period;
  };
  function tick(now) {
    if (early(now) || flight > 1) { frame = visible && !paused ? requestAnimationFrame(tick) : 0; return; }
    const span = last ? (now - last) / 1000 : 0;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    beat = dt;
    last = now;
    const calm = still.matches;
    if (late && now > retry) { late = false; strain = 0; }
    if (beam && moving && span) {
      pace += (Math.min(span, 0.1) - pace) * 0.25;
      if (pace > 0.0225) { if (burst > 1) burst--; else if (!thin && look !== "depth") thin = true; else if (ease > floor) { roof = ease - 0.02; ease = Math.max(floor, ease - 0.1); } else if (!late && ++strain > 3) { late = true; retry = now + 6000; } pace = 1 / 60; smooth = 0; }
      else if (pace < 0.019) { strain = 0; smooth += span; if (smooth > 1.2 && ease < roof) { ease = Math.min(roof, ease + 0.1); smooth = 0; } else if (smooth > 8) { roof = 1; smooth = 0; } }
    }
    if (touring) {
      held = false;
      clock += dt;
      if (clock > (HOLD + SWAY) * tours) { touring = false; target = kv0; quatTarget = beamQuatFromRows(homeRows(view)); }
      const turn = Math.max(0, (clock % (HOLD + SWAY)) - HOLD) / SWAY;
      target = kv0 + swing * Math.sin(turn * Math.PI * 2);
      if (beam) rock = Math.sin(turn * Math.PI * 2) * 0.14;
    }
    const before = kv;
    soft = calm ? target : soft + (target - soft) * (1 - Math.exp(-dt / (touring ? 0.6 : 0.22)));
    if (Math.abs(target - soft) < 0.05) soft = target;
    kv = Math.round(soft * 2) / 2;
    if (kv !== before) dirty = true;
    let turning = false, flying = false;
    if (blast) {
      flying = explodeStep(blast, dt, explode.spring, calm);
      shifts = explodeShifts(explode, explodeShares(blast));
      if (flying) dirty = true;
    }
    if (beam) {
      const base = blast && blast.open ? apartView() : beamQuatFromRows(homeRows(view));
      const goal = touring && !calm ? beamQuatMul(beamQuatAxis([0, 1, 0], rock), beamQuatMul(beamQuatAxis([1, 0, 0], rock * 0.4), base)) : quatTarget;
      const away = 2 * Math.acos(Math.min(1, Math.abs(goal[0] * quat[0] + goal[1] * quat[1] + goal[2] * quat[2] + goal[3] * quat[3]))), share = Math.max(1 - Math.exp(-dt / (held ? 0.045 : 0.3)), (CREEP * dt) / Math.max(away, 1e-9));
      const next = calm || share >= 1 ? goal : beamQuatSlerp(quat, goal, share);
      const diff = Math.abs(1 - Math.abs(next[0] * quat[0] + next[1] * quat[1] + next[2] * quat[2] + next[3] * quat[3]));
      if (diff > 1e-9) { quat = beamQuatNorm(next); dirty = true; }
      const left = Math.abs(1 - Math.abs(goal[0] * quat[0] + goal[1] * quat[1] + goal[2] * quat[2] + goal[3] * quat[3]));
      turning = left > 1e-9;
      if (!turning && !touring) quat = goal.slice();
    }
    const was = moving;
    moving = dirty;
    if (was && !dirty && beam) dirty = true;
    if (fresh && !dirty) { fresh = false; if (!covered()) { if (beam.tint(tinted())) sent(); else dirty = true; } }
    if (dirty) { paint(); sent(); stage.__moved?.push(now); }
    else if (beam && !beam.done && !covered() && !flight) {
      if (skip > 0) skip--;
      else { beam.refine(hasDepth ? (cost[0] > 6 ? 1 : 2) : burst); sent(); skip = !hasDepth ? (cost[0] > 22 ? 1 : 0) : beam.share < 0.34 ? 0 : Math.min(2, Math.floor(cost[0] / 10)); }
    }
    say();
    const settled = !touring && kv === Math.round(target * 2) / 2 && !turning && !flying && !dirty && !fresh && !reading && (!beam || beam.done || covered());
    if (settled) stage.setAttribute("data-settled", "");
    frame = visible && !paused && !settled ? requestAnimationFrame(tick) : 0;
  }
  const pause = (on) => { paused = on; if (!on) run(); };
  const run = () => { if (raised && !gone && !paused && !frame && visible) { last = 0; seen = 0; late = false; strain = 0; stage.removeAttribute("data-settled"); frame = requestAnimationFrame(tick); } };
  const wander = () => { clock = 0; touring = !still.matches; run(); }, rest = () => { clearTimeout(lull); if (tours === Infinity) lull = setTimeout(wander, 5200); };
  const steer = (next) => { touring = false; target = Math.max(lo, Math.min(hi, next)); if (slider) slider.value = amount(target); describe(); rest(); run(); };
  const flip = (name) => {
    held = false;
    view = name;
    faced = "";
    if (beam) quatTarget = beamQuatFromRows(homeRows(name));
    touring = false; dirty = true; describe(); rest(); run();
  };
  let nap = 0, dozed = false;
  const watcher = new IntersectionObserver((seen) => {
    visible = seen.at(-1).isIntersecting;
    clearTimeout(nap);
    if (!visible) nap = beam?.doze ? setTimeout(() => { beam.doze(); dozed = true; }, 2500) : 0;
    else { if (dozed) { dozed = false; dirty = true; } run(); }
  }, { rootMargin: "120px 0px" });
  watcher.observe(stage);
  if (slider) slider.addEventListener("input", () => steer(toKv(Number(slider.value))));
  for (const b of buttons) b.addEventListener("click", () => flip(b.dataset.view));
  for (const b of palButtons) b.addEventListener("click", () => { setPalette(b.dataset.palette); touring = false; rest(); run(); });
  let over = null, learnt = false;
  const pickAt = (event) => {
    if (!beam || !stage.__beamState || covered()) return;
    const s = stage.__beamState;
    const box = canvas.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * s.w, py = ((event.clientY - box.top) / box.height) * s.h;
    const ray = beam.rayAt(px, py);
    if (ray) setHot(beamPick(prepared, s.rows, ray.o, s.shifts, ray.d));
    over = event;
    if (!learnt) { learnt = true; beam.learn?.().then((more) => { if (more && over && !drag) pickAt(over); }); }
  };
  let drag = null;
  stage.addEventListener("pointerdown", (event) => {
    if (!beam || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, moved: false };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (drag && beam) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      drag.x = event.clientX; drag.y = event.clientY;
      if (drag.moved) {
        held = true;
        const gain = 2.2 / Math.max(240, canvas.getBoundingClientRect().width);
        quatTarget = beamQuatNorm(beamQuatMul(beamQuatAxis([0, 1, 0], -dx * gain), beamQuatMul(beamQuatAxis([1, 0, 0], dy * gain), quatTarget)));
        touring = false; rest(); run();
        return;
      }
    }
    if (beam) { touring = false; rest(); pickAt(event); }
    else { const part = event.target.closest(".xr-part"); setHot(part ? part.dataset.part : null); touring = false; rest(); }
  });
  stage.addEventListener("pointerup", (event) => {
    if (!drag) return;
    stage.releasePointerCapture(event.pointerId);
    const tapped = !drag.moved;
    drag = null;
    if (tapped && blast) takeApart(!blast.open);
  });
  stage.addEventListener("pointercancel", () => { drag = null; });
  stage.addEventListener("pointerleave", () => { over = null; if (!drag) setHot(null); });
  for (const key of root.querySelectorAll(".xr-key")) {
    key.addEventListener("pointerenter", () => setHot(key.dataset.for));
    key.addEventListener("pointerleave", () => setHot(null));
  }
  for (const key of assemblyKeys) {
    const a = explode ? explode.assemblies.find((x) => x.id === key.dataset.assembly) : null;
    if (!a) continue;
    key.addEventListener("pointerenter", () => setAssembly(a));
    key.addEventListener("pointerleave", () => setAssembly(null));
    key.addEventListener("focus", () => setAssembly(a));
    key.addEventListener("blur", () => setAssembly(null));
    key.addEventListener("click", () => { if (blast && !blast.open) takeApart(true); setAssembly(a); });
  }
  for (const b of lookButtons) b.addEventListener("click", () => { setLook(b.dataset.look); touring = false; rest(); run(); });
  if (apartButton) apartButton.addEventListener("click", () => takeApart(!blast.open));
  stage.addEventListener("keydown", (event) => {
    const step = energy ? (hi - lo) / (event.shiftKey ? 4 : 14) : event.shiftKey ? 10 : 2;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") steer(target + step);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") steer(target - step);
    else if (event.key === "Home") steer(lo);
    else if (event.key === "End") steer(hi);
    else if ((event.key === "v" || event.key === "V") && views.length > 1) { const i = views.indexOf(view); flip(views[(i + 1) % views.length]); }
    else if (event.key === "c" || event.key === "C") { const i = PALETTES.findIndex((p) => p.id === palette.id); setPalette(PALETTES[(i + 1) % PALETTES.length].id); run(); }
    else if ((event.key === "d" || event.key === "D") && hasDepth) { setLook(look === "depth" ? "film" : "depth"); run(); }
    else if ((event.key === " " || event.key === "Enter") && blast) takeApart(!blast.open);
    else if (event.key === "Escape") { held = false; if (blast && blast.open) takeApart(false); else if (beam) quatTarget = beamQuatFromRows(homeRows(view)); touring = false; rest(); run(); }
    else return;
    event.preventDefault();
  });
  let wide = 0;
  const shapeOf = () => { const box = stage.getBoundingClientRect(); return [box.width, box.height, Math.min(asked(density), devicePixelRatio || 1), asked(foot), asked(fill), !!stage.__parallel, !!stage.__camera].join(); };
  let shape = shapeOf();
  const onResize = () => {
    const next = shapeOf();
    if (next === shape) return;
    shape = next;
    dirty = true;
    if (dozed) return;
    if (rate) { const l = layout(), now = l.w * l.h; if (Math.max(now, wide) > Math.min(now, wide) * 1.4) { wide = now; setPace(l); } }
    run();
  };
  addEventListener("resize", onResize);
  if (still.matches) touring = false;
  setPalette(palette.id, false);
  setLook(look, false);
  if (hasDepth) {
    const l = layout();
    const f = frameBox(homeRows(view), {}, 0, l);
    metered.set(view + (look === "depth" ? "*" : ""), await beam.meter({ look, rows: homeRows(view), scale: f.scale, offset: f.offset, kv: kv0, shifts: {}, colours: palette, dpr: l.dpr, flatSpectrum: !!energy, flat: !!stage.__parallel }));
    beam.lost.then((why) => {
      if (why?.reason === "destroyed") return;
      let recent = true;
      try { recent = Date.now() - Number(sessionStorage.getItem("xray-lost") ?? 0) < 60000; sessionStorage.setItem("xray-lost", String(Date.now())); } catch {}
      if (!recent) location.reload();
    });
  }
  if (hasDepth) { await gauge(); wide = canvas.width * canvas.height; }
  raised = true;
  describe();
  say();
  paint();
  run();
  stage.setAttribute("data-ready", "");
  const destroy = () => { gone = true; visible = false; cancelAnimationFrame(frame); clearTimeout(lull); clearTimeout(nap); watcher.disconnect(); removeEventListener("resize", onResize); try { beam?.destroy(); } catch {} };
  const redraw = () => { dirty = true; run(); };
  return { pause, redraw, flip, steer, setHot, takeApart, setPalette, setLook, destroy, get beam() { return beam; } };
}
