// =====================================================================
//  DövrəLab — dövrə həlledicisi (Modified Nodal Analysis)
//  * Məftillər və breadboard daxili əlaqələri ideal birləşmədir (union-find)
//  * Mənbələr Norton ekvivalenti ilə (gərginlik + daxili müqavimət)
//  * LED-lər iterativ (parça-xətti diod modeli)
//  * PWM: zaman dilimləri üzrə orta qiymət
// =====================================================================
import { DEFS, BB_GROUPS, pinWorld } from './components.js';

const GMIN = 1e-9;

function solveLinear(A, b, n) {
  for (let c = 0; c < n; c++) {
    let p = c, m = Math.abs(A[c][c]);
    for (let r = c + 1; r < n; r++) { const v = Math.abs(A[r][c]); if (v > m) { m = v; p = r; } }
    if (m < 1e-18) continue;
    if (p !== c) { const t = A[p]; A[p] = A[c]; A[c] = t; const tb = b[p]; b[p] = b[c]; b[c] = tb; }
    const piv = A[c][c], Ac = A[c];
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / piv;
      if (f === 0) continue;
      const Ar = A[r];
      for (let k = c; k < n; k++) Ar[k] -= f * Ac[k];
      b[r] -= f * b[c];
    }
  }
  const x = new Float64Array(n);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = Math.abs(A[r][r]) < 1e-18 ? 0 : s / A[r][r];
  }
  return x;
}

export class Circuit {
  constructor() {
    this.dirty = true;
    this.net = null;
    this.V = null;
    this.warnings = [];
    this.mainArduinoId = null;
  }

  /** Netlist qur: hansı pinlər eyni düyündədir. */
  build(state) {
    const parent = new Map();
    const add = (k) => { if (!parent.has(k)) parent.set(k, k); };
    const find = (k) => {
      let r = k;
      while (parent.get(r) !== r) r = parent.get(r);
      while (parent.get(k) !== r) { const n = parent.get(k); parent.set(k, r); k = n; }
      return r;
    };
    const union = (a, b) => { add(a); add(b); const ra = find(a), rb = find(b); if (ra !== rb) parent.set(ra, rb); };

    const comps = state.components;
    for (const c of comps) for (const p of DEFS[c.type].pins) add(c.id + ':' + p.name);

    for (const w of state.wires) union(w.a.c + ':' + w.a.p, w.b.c + ':' + w.b.p);

    // breadboard daxili əlaqələr + deşiklərin koordinat cədvəli
    const holes = new Map();
    for (const c of comps) {
      const d = DEFS[c.type];
      if (d.isBreadboard) {
        for (const g of BB_GROUPS) for (let i = 1; i < g.length; i++) union(c.id + ':' + g[0], c.id + ':' + g[i]);
        for (const p of d.pins) {
          const w = pinWorld(c, p.name);
          const key = Math.round(w.x / 6) + ',' + Math.round(w.y / 6);
          if (!holes.has(key)) holes.set(key, []);
          holes.get(key).push({ k: c.id + ':' + p.name, x: w.x, y: w.y, cid: c.id });
        }
      }
      if (c.type === 'arduino') {
        union(c.id + ':GND1', c.id + ':GND2');
        union(c.id + ':GND1', c.id + ':GND3');
      }
    }

    // breadboard üzərinə taxılmış komponent ayaqları
    this.plugged = new Set();
    if (holes.size) {
      for (const c of comps) {
        const d = DEFS[c.type];
        if (d.isBreadboard) continue;
        for (const p of d.pins) {
          const w = pinWorld(c, p.name);
          const gx = Math.round(w.x / 6), gy = Math.round(w.y / 6);
          let best = null, bd = 4.5;
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            const list = holes.get((gx + dx) + ',' + (gy + dy));
            if (!list) continue;
            for (const h of list) {
              const dd = Math.hypot(h.x - w.x, h.y - w.y);
              if (dd < bd) { bd = dd; best = h; }
            }
          }
          if (best) { union(c.id + ':' + p.name, best.k); this.plugged.add(best.k); }
        }
      }
    }

    // torpaq (ground) seçimi
    const ard = comps.find(c => c.type === 'arduino');
    this.mainArduinoId = ard ? ard.id : null;
    let groundRoot = null;
    if (ard) groundRoot = find(ard.id + ':GND1');
    else {
      const bat = comps.find(c => c.type === 'battery');
      if (bat) groundRoot = find(bat.id + ':minus');
    }

    const rootOf = new Map();
    for (const k of parent.keys()) rootOf.set(k, find(k));

    const index = new Map();
    let n = 0;
    for (const c of comps) {
      if (DEFS[c.type].isBreadboard) continue;
      for (const p of DEFS[c.type].pins) {
        const r = rootOf.get(c.id + ':' + p.name);
        if (r === groundRoot || index.has(r)) continue;
        index.set(r, n++);
      }
    }
    this.net = { rootOf, index, n, groundRoot };
    this.V = new Float64Array(n);
  }

  node(cid, pin) {
    const r = this.net.rootOf.get(cid + ':' + pin);
    if (r === undefined || r === this.net.groundRoot) return -1;
    const i = this.net.index.get(r);
    return i === undefined ? -2 : i;
  }

  /** Hər hansı pinin gərginliyi (torpağa nəzərən); bağlı deyilsə null. */
  voltageAt(cid, pin) {
    if (!this.net || !this.V) return null;
    const r = this.net.rootOf.get(cid + ':' + pin);
    if (r === undefined) return null;
    if (r === this.net.groundRoot) return 0;
    const i = this.net.index.get(r);
    return i === undefined ? null : this.V[i];
  }

  /** İki pin eyni düyündədirmi? */
  sameNet(a, b) {
    if (!this.net) return false;
    const ra = this.net.rootOf.get(a), rb = this.net.rootOf.get(b);
    return ra !== undefined && ra === rb;
  }

  _solveOnce(state, ctx) {
    const n = this.net.n;
    const comps = state.components;
    let V = new Float64Array(n);
    const nonlinear = comps.filter(c => DEFS[c.type].iterate);
    for (let iter = 0; iter < 40; iter++) {
      const A = Array.from({ length: n }, () => new Float64Array(n));
      const b = new Float64Array(n);
      ctx.A = A; ctx.b = b;
      for (let i = 0; i < n; i++) A[i][i] += GMIN;
      for (const c of comps) { const d = DEFS[c.type]; if (d.stamp) d.stamp(ctx, c); }
      V = solveLinear(A, b, n);
      ctx.Vcur = V;
      let changed = false;
      for (const c of nonlinear) if (DEFS[c.type].iterate(ctx, c)) changed = true;
      if (!changed) break;
    }
    return V;
  }

  /** Bir kadr üçün tam simulyasiya (PWM orta qiyməti daxil). */
  simulate(state, runtime) {
    if (this.dirty || !this.net) { this.build(state); this.dirty = false; }
    const n = this.net.n;
    const self = this;
    const warnings = new Set();
    const ctx = {
      runtime,
      A: null, b: null, Vcur: null, phase: 0.5,
      n: (c, p) => self.node(c.id, p),
      isMainArduino: (c) => c.id === self.mainArduinoId,
      pwmHigh: (pwm) => pwm / 255 > ctx.phase,
      G(a, b, g) {
        if (a === -2 || b === -2) return;
        const A = ctx.A;
        if (a >= 0) A[a][a] += g;
        if (b >= 0) A[b][b] += g;
        if (a >= 0 && b >= 0) { A[a][b] -= g; A[b][a] -= g; }
      },
      I(a, i) { if (a >= 0) ctx.b[a] += i; },
      src(p, m, V, r) { ctx.G(p, m, 1 / r); ctx.I(p, V / r); ctx.I(m, -V / r); },
      v(c, p) { const i = self.node(c.id, p); return i >= 0 ? ctx.Vcur[i] : 0; },
      warn: (msg) => warnings.add(msg),
    };

    // PWM dilimləri
    const duties = new Set();
    if (runtime && runtime.active) {
      for (const p of runtime.pins) if (p.mode === 'OUTPUT' && p.pwm != null && p.pwm > 0 && p.pwm < 255) duties.add(p.pwm / 255);
    }
    const bounds = [0, ...[...duties].sort((a, b) => a - b), 1];

    const Vavg = new Float64Array(n);
    const acc = new Map();
    for (let s = 0; s < bounds.length - 1; s++) {
      const lo = bounds[s], hi = bounds[s + 1], w = hi - lo;
      if (w <= 1e-9) continue;
      ctx.phase = (lo + hi) / 2;
      const V = this._solveOnce(state, ctx);
      ctx.Vcur = V;
      for (let i = 0; i < n; i++) Vavg[i] += w * V[i];
      for (const c of state.components) {
        const d = DEFS[c.type];
        if (!d.measure) continue;
        const m = d.measure(ctx, c);
        if (!m) continue;
        let a = acc.get(c);
        if (!a) { a = {}; acc.set(c, a); }
        for (const k in m) a[k] = (a[k] || 0) + w * m[k];
      }
    }
    for (const c of state.components) c._m = acc.get(c) || null;
    this.V = Vavg;
    this.warnings = [...warnings];
  }
}
