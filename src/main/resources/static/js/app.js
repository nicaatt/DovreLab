// =====================================================================
//  DövrəLab — əsas tətbiq: iş sahəsi, qarşılıqlı əlaqə, simulyasiya
// =====================================================================
import {
  DEFS, CATALOG, LED_COLORS, WIRE_COLORS, RESISTOR_VALUES, UNO_PIN_NAMES,
  pinWorld, localToWorld, fmtV, fmtI, fmtR, fmtP,
} from './components.js';
import { Circuit } from './solver.js';
import { ArduinoRuntime } from './arduino.js';
import { BlockEditor, generateCode } from './blocks.js';
import { CodeEditor } from './editor.js';
import { Graph } from './graph.js';
import { EXAMPLES } from './examples.js';

const $ = (s) => document.querySelector(s);
const SVGNS = 'http://www.w3.org/2000/svg';
const LS_KEY = 'dovrelab:autosave:v1';
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const DEFAULT_CODE = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
`;

// ---------------------------------------------------------------- state
const state = { name: 'Adsız layihə', components: [], wires: [] };
const view = { x: 40, y: 20, k: 1 };
let selection = null;          // { kind: 'comp' | 'wire', id }
let shareId = null;
let running = false;
let simStart = 0;
let undoStack = [], undoIndex = -1;

const els = new Map();
const wireEls = new Map();
const circuit = new Circuit();
const serialBuf = [];
let pinsDirty = false;

const svg = $('#canvas');
const stage = $('#stage');
const viewport = $('#viewport');
const layerBoards = $('#layerBoards');
const layerComps = $('#layerComps');
const layerWires = $('#layerWires');
const tempWire = $('#tempWire');
const tip = $('#tip');

const getComp = (id) => state.components.find((c) => c.id === id);
const getWire = (id) => state.wires.find((w) => w.id === id);

// ---------------------------------------------------------------- runtime
const runtime = new ArduinoRuntime({
  readPin(i) {
    ensureSolved();
    const id = circuit.mainArduinoId;
    if (!id) return 0;
    const v = circuit.voltageAt(id, UNO_PIN_NAMES[i]);
    const g = circuit.voltageAt(id, 'GND1');
    return (v ?? 0) - (g ?? 0);
  },
  changed() { pinsDirty = true; },
  serial(t) { serialBuf.push(t); if (serialBuf.length > 2000) serialBuf.splice(0, 1000); },
  error(msg) { flushSerial(); serialWrite(msg + '\n', 'err'); toast(msg, true); },
  toneChanged() {},
});
const sim = { running: false, runtime, isMainArduino: (c) => c.id === circuit.mainArduinoId };

function ensureSolved() {
  if (running && (pinsDirty || circuit.dirty || !circuit.net)) {
    circuit.simulate(state, runtime);
    pinsDirty = false;
  }
}

// ---------------------------------------------------------------- editors
const editor = new CodeEditor($('#codeEditor'), () => scheduleAutosave());
const blocks = new BlockEditor($('#blockEditor'), () => {
  editor.value = generateCode(blocks.data);
  $('#codeInfo').textContent = 'Kod bloklardan yaradıldı';
  scheduleAutosave();
});
const graph = new Graph($('#graphCanvas'));

// ---------------------------------------------------------------- palette
function renderPalette(filter = '') {
  const f = filter.trim().toLowerCase();
  const list = CATALOG.filter((t) => !f || (DEFS[t].name + ' ' + DEFS[t].desc).toLowerCase().includes(f));
  $('#palette').innerHTML = list.map((t) => `
    <div class="pal-item" draggable="true" data-type="${t}" title="Sürükləyin və ya klikləyin">
      <div class="pal-icon">${DEFS[t].icon}</div>
      <div class="pal-text"><div class="pal-name">${DEFS[t].name}</div><div class="pal-desc">${DEFS[t].desc}</div></div>
      <button class="pal-add" tabindex="-1">+</button>
    </div>`).join('') || `<div class="muted" style="padding:8px">Heç nə tapılmadı</div>`;
}
$('#compSearch').addEventListener('input', (e) => renderPalette(e.target.value));
$('#palette').addEventListener('click', (e) => {
  const item = e.target.closest('.pal-item');
  if (!item) return;
  const r = svg.getBoundingClientRect();
  const center = toWorld(r.left + r.width / 2, r.top + r.height / 2);
  const off = (state.components.length % 5) * 16;
  addComponent(item.dataset.type, center.x + off, center.y + off);
});
$('#palette').addEventListener('dragstart', (e) => {
  const item = e.target.closest('.pal-item');
  if (!item) return;
  e.dataTransfer.setData('application/x-dovrelab', item.dataset.type);
  e.dataTransfer.effectAllowed = 'copy';
});
stage.addEventListener('dragover', (e) => {
  if (e.dataTransfer.types.includes('application/x-dovrelab')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }
});
stage.addEventListener('drop', (e) => {
  const type = e.dataTransfer.getData('application/x-dovrelab');
  if (!type || !DEFS[type]) return;
  e.preventDefault();
  const w = toWorld(e.clientX, e.clientY);
  addComponent(type, w.x, w.y);
});

// ---------------------------------------------------------------- components
function nextId(prefix) {
  const ids = new Set(state.components.map((c) => c.id));
  let n = 1;
  while (ids.has(prefix + n)) n++;
  return prefix + n;
}
function nextWireId() {
  const ids = new Set(state.wires.map((w) => w.id));
  let n = state.wires.length + 1;
  while (ids.has('W' + n)) n++;
  return 'W' + n;
}

function addComponent(type, cx, cy, props) {
  const d = DEFS[type];
  const c = { id: nextId(d.prefix), type, x: Math.round(cx - d.w / 2), y: Math.round(cy - d.h / 2), rot: 0, props: { ...d.defaults(), ...(props || {}) } };
  state.components.push(c);
  renderComp(c);
  snapToBoard(c);
  select({ kind: 'comp', id: c.id });
  commit();
  return c;
}

function renderComp(c) {
  const d = DEFS[c.type];
  let g = els.get(c.id);
  if (!g) {
    g = document.createElementNS(SVGNS, 'g');
    g.dataset.id = c.id;
    els.set(c.id, g);
    if (d.layer === 'board') {
      // breadboard-lar ən altda
      if (d.isBreadboard) layerBoards.insertBefore(g, layerBoards.firstChild); else layerBoards.appendChild(g);
    } else layerComps.appendChild(g);
  }
  g.setAttribute('class', 'comp comp-' + c.type + (d.isBreadboard ? ' bb' : '') + (isSel('comp', c.id) ? ' selected' : ''));
  let pins = '';
  const r = d.isBreadboard ? 5 : 5.5;
  for (const p of d.pins) pins += `<circle class="pin" data-pin="${p.name}" cx="${p.x}" cy="${p.y}" r="${r}"/>`;
  g.innerHTML = `<rect class="sel-box" x="-6" y="-6" width="${d.w + 12}" height="${d.h + 12}" rx="6"/>${d.render(c)}${pins}`;
  placeComp(c);
  if (d.update) d.update(c, g, sim);
}

function placeComp(c) {
  const d = DEFS[c.type];
  const g = els.get(c.id);
  if (g) g.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${c.rot || 0} ${d.w / 2} ${d.h / 2})`);
}

function removeComponent(id) {
  state.components = state.components.filter((c) => c.id !== id);
  const g = els.get(id);
  if (g) g.remove();
  els.delete(id);
  for (const w of state.wires.filter((w) => w.a.c === id || w.b.c === id)) removeWire(w.id, true);
}

// ---------------------------------------------------------------- wires
function wirePath(a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const sag = Math.min(70, 8 + len * 0.18);
  return `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + sag} ${b.x} ${b.y}`;
}

function renderWire(w) {
  let g = wireEls.get(w.id);
  if (!g) {
    g = document.createElementNS(SVGNS, 'g');
    g.dataset.id = w.id;
    g.innerHTML = '<path class="w-hit"/><path class="w-out"/><path class="w-core"/><circle class="w-end" r="2.8" pointer-events="none"/><circle class="w-end" r="2.8" pointer-events="none"/>';
    layerWires.appendChild(g);
    wireEls.set(w.id, g);
  }
  g.setAttribute('class', 'wire' + (isSel('wire', w.id) ? ' selected' : ''));
  const ca = getComp(w.a.c), cb = getComp(w.b.c);
  if (!ca || !cb) return;
  const a = pinWorld(ca, w.a.p), b = pinWorld(cb, w.b.p);
  const d = wirePath(a, b);
  g.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
  g.querySelector('.w-core').setAttribute('stroke', w.color);
  const ends = g.querySelectorAll('.w-end');
  ends[0].setAttribute('cx', a.x); ends[0].setAttribute('cy', a.y); ends[0].setAttribute('fill', w.color);
  ends[1].setAttribute('cx', b.x); ends[1].setAttribute('cy', b.y); ends[1].setAttribute('fill', w.color);
}

function removeWire(id, silent) {
  state.wires = state.wires.filter((w) => w.id !== id);
  const g = wireEls.get(id);
  if (g) g.remove();
  wireEls.delete(id);
  if (!silent) commit();
}

function updateWiresFor(ids) {
  for (const w of state.wires) if (ids.has(w.a.c) || ids.has(w.b.c)) renderWire(w);
}

function autoColor(a, b) {
  const s = a.p + ' ' + b.p;
  if (/GND|minus|\btn\d|\bbn\d|cathode/.test(s)) return '#4b5563';
  if (/5V|3V3|plus|\btp\d|\bbp\d/.test(s)) return '#e5484d';
  return '#e07b39';
}

function renderAll() {
  layerBoards.innerHTML = ''; layerComps.innerHTML = ''; layerWires.innerHTML = '';
  els.clear(); wireEls.clear();
  for (const c of state.components) renderComp(c);
  for (const w of state.wires) renderWire(w);
  updateEmpty();
}

// ---------------------------------------------------------------- snapping
function boardHoles(exclude) {
  const holes = [];
  for (const b of state.components) {
    if (!DEFS[b.type].isBreadboard || b === exclude) continue;
    for (const p of DEFS[b.type].pins) holes.push(pinWorld(b, p.name));
  }
  return holes;
}

function snapToBoard(c) {
  const d = DEFS[c.type];
  if (d.isBreadboard || c.type === 'arduino') { c.x = Math.round(c.x); c.y = Math.round(c.y); placeComp(c); return; }
  const holes = boardHoles();
  let best = null, bd = 10;
  if (holes.length) {
    for (const p of d.pins) {
      const w = pinWorld(c, p.name);
      for (const h of holes) {
        const dd = Math.abs(h.x - w.x) + Math.abs(h.y - w.y);
        if (dd < bd) { bd = dd; best = { dx: h.x - w.x, dy: h.y - w.y }; }
      }
    }
  }
  if (best) { c.x += best.dx; c.y += best.dy; } else { c.x = Math.round(c.x); c.y = Math.round(c.y); }
  placeComp(c);
}

function attachedTo(bb) {
  const holes = DEFS.breadboard.pins.map((p) => pinWorld(bb, p.name));
  const list = [];
  for (const c of state.components) {
    if (c === bb || DEFS[c.type].layer === 'board') continue;
    const on = DEFS[c.type].pins.some((p) => {
      const w = pinWorld(c, p.name);
      return holes.some((h) => Math.abs(h.x - w.x) < 4 && Math.abs(h.y - w.y) < 4);
    });
    if (on) list.push({ c, ox: c.x, oy: c.y });
  }
  return list;
}

// ---------------------------------------------------------------- selection
const isSel = (kind, id) => selection && selection.kind === kind && selection.id === id;

function select(sel) {
  const prev = selection;
  selection = sel;
  if (prev) {
    const el = prev.kind === 'comp' ? els.get(prev.id) : wireEls.get(prev.id);
    if (el) el.classList.remove('selected');
  }
  if (sel) {
    const el = sel.kind === 'comp' ? els.get(sel.id) : wireEls.get(sel.id);
    if (el) el.classList.add('selected');
    if (sel.kind === 'comp') {
      const c = getComp(sel.id);
      if (c && c.type !== 'arduino' && c.type !== 'breadboard') setProbe('comp:' + c.id);
    }
  }
  renderInspector();
}

function deleteSelection() {
  if (!selection) return;
  if (selection.kind === 'comp') removeComponent(selection.id);
  else removeWire(selection.id, true);
  selection = null;
  renderInspector();
  commit();
}

function rotateSelection() {
  if (!selection || selection.kind !== 'comp') return;
  const c = getComp(selection.id);
  if (!c || c.type === 'breadboard') return;
  c.rot = ((c.rot || 0) + 90) % 360;
  placeComp(c);
  snapToBoard(c);
  updateWiresFor(new Set([c.id]));
  commit();
}

function duplicateSelection() {
  if (!selection || selection.kind !== 'comp') return;
  const c = getComp(selection.id);
  if (!c) return;
  const d = DEFS[c.type];
  const n = addComponent(c.type, c.x + d.w / 2 + 24, c.y + d.h / 2 + 24, { ...c.props });
  n.rot = c.rot; placeComp(n);
}

// ---------------------------------------------------------------- history
function snapshot() {
  return JSON.stringify({ components: state.components.map(cleanComp), wires: state.wires });
}
function cleanComp(c) {
  return { id: c.id, type: c.type, x: Math.round(c.x), y: Math.round(c.y), rot: c.rot || 0, props: { ...c.props } };
}
function commit() {
  circuit.dirty = true;
  const snap = snapshot();
  if (undoStack[undoIndex] !== snap) {
    undoStack = undoStack.slice(0, undoIndex + 1);
    undoStack.push(snap);
    if (undoStack.length > 120) undoStack.shift();
    undoIndex = undoStack.length - 1;
  }
  updateUndoButtons();
  updateEmpty();
  refreshGraphProbes();
  scheduleAutosave();
}
function restore(snap) {
  const d = JSON.parse(snap);
  const old = new Map(state.components.map((c) => [c.id, c]));
  state.components = d.components.map((c) => Object.assign(old.get(c.id) || {}, c));
  state.wires = d.wires;
  if (selection && !(selection.kind === 'comp' ? getComp(selection.id) : getWire(selection.id))) selection = null;
  renderAll();
  renderInspector();
  circuit.dirty = true;
  refreshGraphProbes();
  scheduleAutosave();
  updateUndoButtons();
}
function undo() { if (undoIndex > 0) restore(undoStack[--undoIndex]); }
function redo() { if (undoIndex < undoStack.length - 1) restore(undoStack[++undoIndex]); }
function updateUndoButtons() {
  $('#btnUndo').disabled = undoIndex <= 0;
  $('#btnRedo').disabled = undoIndex >= undoStack.length - 1;
}
function updateEmpty() { $('#emptyHint').classList.toggle('hidden', state.components.length > 0); }

// ---------------------------------------------------------------- view
function toWorld(cx, cy) {
  const r = svg.getBoundingClientRect();
  return { x: (cx - r.left - view.x) / view.k, y: (cy - r.top - view.y) / view.k };
}
function applyView() {
  viewport.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`);
  stage.style.backgroundSize = `${20 * view.k}px ${20 * view.k}px`;
  stage.style.backgroundPosition = `${view.x}px ${view.y}px`;
  $('#zoomLbl').textContent = Math.round(view.k * 100) + '%';
}
function zoomAt(cx, cy, k) {
  k = clamp(k, 0.25, 3);
  const r = svg.getBoundingClientRect();
  const px = cx - r.left, py = cy - r.top;
  view.x = px - ((px - view.x) * k) / view.k;
  view.y = py - ((py - view.y) * k) / view.k;
  view.k = k;
  applyView();
}
function fitView() {
  const r = svg.getBoundingClientRect();
  if (!state.components.length || !r.width) { view.x = 40; view.y = 20; view.k = 1; applyView(); return; }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of state.components) {
    const d = DEFS[c.type];
    for (const [lx, ly] of [[0, 0], [d.w, 0], [0, d.h], [d.w, d.h]]) {
      const p = localToWorld(c, lx, ly);
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
    }
  }
  const pad = 70;
  const k = clamp(Math.min(r.width / (x1 - x0 + pad * 2), r.height / (y1 - y0 + pad * 2)), 0.3, 1.4);
  view.k = k;
  view.x = r.width / 2 - ((x0 + x1) / 2) * k;
  view.y = r.height / 2 - ((y0 + y1) / 2) * k;
  applyView();
}

$('#btnZoomIn').onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, view.k * 1.2); };
$('#btnZoomOut').onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, view.k / 1.2); };
$('#btnFit').onclick = fitView;
$('#btnRotate').onclick = rotateSelection;

// ---------------------------------------------------------------- pointer
let drag = null, pan = null, wiring = null, pressedBtn = null;

function pinAt(cx, cy) {
  for (const el of document.elementsFromPoint(cx, cy)) {
    if (el.classList && el.classList.contains('pin')) {
      const g = el.closest('.comp');
      if (g) return { c: g.dataset.id, p: el.dataset.pin, el };
    }
  }
  return null;
}

function startPan(e) {
  pan = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
  svg.classList.add('panning');
  svg.setPointerCapture(e.pointerId);
}

function startWire(pin, e) {
  wiring = { c: pin.c, p: pin.p, sx: e.clientX, sy: e.clientY, dragged: false, el: pin.el };
  pin.el.classList.add('start');
  svg.classList.add('wiring');
  const a = pinWorld(getComp(pin.c), pin.p);
  tempWire.setAttribute('d', `M${a.x} ${a.y} L${a.x} ${a.y}`);
  tempWire.setAttribute('visibility', 'visible');
}

function cancelWire() {
  if (!wiring) return;
  if (wiring.el) wiring.el.classList.remove('start');
  wiring = null;
  svg.classList.remove('wiring');
  tempWire.setAttribute('visibility', 'hidden');
}

function finishWire(pin) {
  const a = { c: wiring.c, p: wiring.p }, b = { c: pin.c, p: pin.p };
  cancelWire();
  if (a.c === b.c && a.p === b.p) return;
  const dup = state.wires.some((w) => (w.a.c === a.c && w.a.p === a.p && w.b.c === b.c && w.b.p === b.p) || (w.a.c === b.c && w.a.p === b.p && w.b.c === a.c && w.b.p === a.p));
  if (dup) { toast('Bu pinlər artıq birləşdirilib'); return; }
  const w = { id: nextWireId(), a, b, color: autoColor(a, b) };
  state.wires.push(w);
  renderWire(w);
  select({ kind: 'wire', id: w.id });
  commit();
}

function interactDown(c) {
  if (c.type === 'button') { c._pressed = true; pressedBtn = c; DEFS.button.update(c, els.get(c.id)); }
  else if (c.type === 'switch') { c.props.on = !c.props.on; renderComp(c); commit(); renderInspector(); }
}

svg.addEventListener('contextmenu', (e) => e.preventDefault());

svg.addEventListener('pointerdown', (e) => {
  hideTip();
  if (e.button === 1 || e.button === 2) { if (e.button === 1) { e.preventDefault(); startPan(e); } else cancelWire(); return; }
  const w = toWorld(e.clientX, e.clientY);
  const pin = pinAt(e.clientX, e.clientY);
  if (pin) {
    e.preventDefault();
    if (wiring) finishWire(pin); else startWire(pin, e);
    return;
  }
  if (wiring) { cancelWire(); return; }
  const wireEl = e.target.closest('.wire');
  if (wireEl) { select({ kind: 'wire', id: wireEl.dataset.id }); return; }
  const compEl = e.target.closest('.comp');
  if (compEl) {
    const c = getComp(compEl.dataset.id);
    if (!c) return;
    if (running && e.target.closest('.interactive')) { select({ kind: 'comp', id: c.id }); interactDown(c); return; }
    select({ kind: 'comp', id: c.id });
    drag = { c, start: w, ox: c.x, oy: c.y, moved: false, attached: DEFS[c.type].isBreadboard ? attachedTo(c) : [] };
    svg.setPointerCapture(e.pointerId);
    return;
  }
  select(null);
  startPan(e);
});

svg.addEventListener('pointermove', (e) => {
  const w = toWorld(e.clientX, e.clientY);
  if (drag) {
    const dx = w.x - drag.start.x, dy = w.y - drag.start.y;
    if (!drag.moved && Math.hypot(dx, dy) * view.k < 3) return;
    drag.moved = true;
    drag.c.x = drag.ox + dx; drag.c.y = drag.oy + dy;
    placeComp(drag.c);
    const ids = new Set([drag.c.id]);
    for (const a of drag.attached) { a.c.x = a.ox + dx; a.c.y = a.oy + dy; placeComp(a.c); ids.add(a.c.id); }
    updateWiresFor(ids);
    circuit.dirty = true;
    return;
  }
  if (pan) {
    view.x = pan.vx + e.clientX - pan.sx;
    view.y = pan.vy + e.clientY - pan.sy;
    applyView();
    return;
  }
  if (wiring) {
    if ((e.buttons & 1) && Math.hypot(e.clientX - wiring.sx, e.clientY - wiring.sy) > 6) wiring.dragged = true;
    const c = getComp(wiring.c);
    if (c) tempWire.setAttribute('d', wirePath(pinWorld(c, wiring.p), w));
  }
  updateTip(e);
});

svg.addEventListener('pointerup', (e) => {
  if (drag) {
    if (drag.moved) {
      if (!DEFS[drag.c.type].isBreadboard) snapToBoard(drag.c);
      else {
        const dx = Math.round(drag.c.x) - drag.c.x, dy = Math.round(drag.c.y) - drag.c.y;
        drag.c.x += dx; drag.c.y += dy; placeComp(drag.c);
        for (const a of drag.attached) { a.c.x += dx; a.c.y += dy; placeComp(a.c); }
      }
      updateWiresFor(new Set([drag.c.id, ...drag.attached.map((a) => a.c.id)]));
      commit();
    }
    drag = null;
  }
  if (pan) { pan = null; svg.classList.remove('panning'); }
  if (wiring && wiring.dragged) {
    const pin = pinAt(e.clientX, e.clientY);
    if (pin && !(pin.c === wiring.c && pin.p === wiring.p)) finishWire(pin);
    else if (wiring) wiring.dragged = false;
  }
});

window.addEventListener('pointerup', () => {
  if (pressedBtn) {
    pressedBtn._pressed = false;
    const g = els.get(pressedBtn.id);
    if (g) DEFS.button.update(pressedBtn, g);
    pressedBtn = null;
  }
});

svg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const compEl = e.target.closest('.comp');
  if (running && compEl) {
    const c = getComp(compEl.dataset.id);
    const wh = c && DEFS[c.type].wheel;
    if (wh) {
      const v = clamp(c.props[wh.key] + (e.deltaY < 0 ? wh.step : -wh.step), wh.min, wh.max);
      c.props[wh.key] = Math.round(v * 1000) / 1000;
      DEFS[c.type].update(c, els.get(c.id), sim);
      if (isSel('comp', c.id)) renderInspector();
      scheduleAutosave();
      return;
    }
  }
  zoomAt(e.clientX, e.clientY, view.k * Math.exp(-e.deltaY * 0.0015));
}, { passive: false });

svg.addEventListener('pointerleave', hideTip);

function pinLabel(c, pinName) {
  const p = DEFS[c.type].pinMap[pinName];
  return p ? p.label || p.name : pinName;
}

function updateTip(e) {
  const pinEl = e.target.closest && e.target.closest('.pin');
  if (!pinEl) { hideTip(); return; }
  const c = getComp(pinEl.closest('.comp').dataset.id);
  if (!c) return;
  let html = `${esc(c.id)} · ${esc(pinLabel(c, pinEl.dataset.pin))}`;
  if (running) {
    const v = circuit.voltageAt(c.id, pinEl.dataset.pin);
    html += v == null ? ' — <span class="muted">bağlı deyil</span>' : ` — <b>${fmtV(v)}</b>`;
  }
  tip.innerHTML = html;
  const r = stage.getBoundingClientRect();
  tip.style.left = e.clientX - r.left + 14 + 'px';
  tip.style.top = e.clientY - r.top + 14 + 'px';
  tip.style.display = 'block';
}
function hideTip() { tip.style.display = 'none'; }

// ---------------------------------------------------------------- keyboard
window.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); return; }
  const tag = document.activeElement && document.activeElement.tagName;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelection(); }
  else if (e.key === 'Escape') { cancelWire(); select(null); }
  else if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
  else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelection(); }
  else if (!mod && (e.key === 'r' || e.key === 'R')) rotateSelection();
});
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;

// ---------------------------------------------------------------- inspector
function renderInspector() {
  const box = $('#inspector');
  if (!selection) {
    box.innerHTML = `
      <div class="insp-head"><div class="insp-title">Layihə · <b>${esc(state.name)}</b></div></div>
      <div class="insp-empty">Komponent və ya kabel seçin — xassələri burada görünəcək. Simulyasiya zamanı pinin üzərinə gələndə <b>gərginlik</b> göstərilir.</div>
      <div class="stats"><div class="stat"><b>${state.components.length}</b><span>komponent</span></div><div class="stat"><b>${state.wires.length}</b><span>kabel</span></div></div>`;
    return;
  }
  if (selection.kind === 'wire') {
    const w = getWire(selection.id);
    if (!w) { selection = null; renderInspector(); return; }
    const ca = getComp(w.a.c), cb = getComp(w.b.c);
    box.innerHTML = `
      <div class="insp-head"><div class="insp-title"><b>${w.id}</b> · Kabel</div><div class="insp-actions"><button class="link-btn danger" data-act="del">Sil</button></div></div>
      <div class="insp-empty" style="margin-bottom:9px">${esc(w.a.c)} · ${esc(pinLabel(ca, w.a.p))} → ${esc(w.b.c)} · ${esc(pinLabel(cb, w.b.p))}</div>
      <div class="prop"><span class="field-lbl">Rəng</span><div class="swatches">${WIRE_COLORS.map((col) => `<div class="swatch ${col === w.color ? 'active' : ''}" data-color="${col}" style="background:${col}"></div>`).join('')}</div></div>`;
    box.querySelector('[data-act=del]').onclick = deleteSelection;
    box.querySelectorAll('.swatch').forEach((s) => s.onclick = () => { w.color = s.dataset.color; renderWire(w); renderInspector(); commit(); });
    return;
  }
  const c = getComp(selection.id);
  if (!c) { selection = null; renderInspector(); return; }
  const d = DEFS[c.type];
  let html = `<div class="insp-head"><div class="insp-title"><b>${c.id}</b> · ${d.name}</div><div class="insp-actions">`;
  if (c.type !== 'breadboard') html += `<button class="link-btn" data-act="rot" title="Fırlat (R)">⟳ Fırlat</button>`;
  html += `<button class="link-btn danger" data-act="del">Sil</button></div></div>`;
  for (const p of d.props || []) {
    const v = c.props[p.key];
    html += `<div class="prop"><span class="field-lbl">${p.label}</span>`;
    if (p.type === 'swatch') {
      html += `<div class="swatches">${Object.entries(LED_COLORS).map(([k, col]) => `<div class="swatch ${k === v ? 'active' : ''}" data-key="${p.key}" data-val="${k}" title="${col.name}" style="background:${col.on}"></div>`).join('')}</div>`;
    } else if (p.type === 'resistance') {
      const opts = RESISTOR_VALUES.map((r) => `<option value="${r}" ${r === v ? 'selected' : ''}>${fmtR(r)}</option>`).join('');
      html += `<div class="row"><select class="input" data-key="${p.key}" data-num>${RESISTOR_VALUES.includes(v) ? '' : `<option value="${v}" selected>${fmtR(v)}</option>`}${opts}</select>
        <input class="input" style="width:110px" type="number" min="1" step="1" value="${v}" data-key="${p.key}" data-num title="Ω"></div>`;
    } else if (p.type === 'select') {
      html += `<select class="input" data-key="${p.key}" data-num>${p.options.map(([val, l]) => `<option value="${val}" ${val === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    } else if (p.type === 'range') {
      html += `<div class="range-row"><input type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${v}" data-key="${p.key}" data-range><span>${p.fmt(v)}</span></div>`;
    } else if (p.type === 'toggle') {
      html += `<button class="toggle-btn ${v ? 'on' : ''}" data-key="${p.key}" data-toggle>${v ? 'Açıq (ON)' : 'Bağlı (OFF)'}</button>`;
    }
    html += `</div>`;
  }
  if (d.hint) html += `<div class="insp-hint">${d.hint}</div>`;
  if (c.type === 'arduino') html += `<div class="insp-hint">Kod tabındakı proqram bu Arduino-da işləyir.</div>`;
  if (c.type === 'breadboard') html += `<div class="insp-hint">Komponentin ayaqlarını deşiklərə yaxınlaşdırın — avtomatik oturacaq. Şaquli 5-lik sütunlar və kənardakı +/− relslər daxildən birləşib.</div>`;
  if (c.type !== 'breadboard') html += `<div id="liveBox"></div>`;
  box.innerHTML = html;

  box.querySelector('[data-act=del]').onclick = deleteSelection;
  const rot = box.querySelector('[data-act=rot]');
  if (rot) rot.onclick = rotateSelection;
  const setProp = (key, val, doCommit = true) => {
    c.props[key] = val;
    renderComp(c);
    if (doCommit) commit();
  };
  box.querySelectorAll('.swatch[data-key]').forEach((s) => s.onclick = () => { setProp(s.dataset.key, s.dataset.val); renderInspector(); });
  box.querySelectorAll('select[data-key], input[type=number][data-key]').forEach((inp) => inp.onchange = () => {
    const val = Number(inp.value);
    if (!(val > 0)) return;
    setProp(inp.dataset.key, val);
    renderInspector();
  });
  box.querySelectorAll('input[data-range]').forEach((inp) => {
    const p = d.props.find((x) => x.key === inp.dataset.key);
    inp.oninput = () => { c.props[p.key] = Number(inp.value); inp.nextElementSibling.textContent = p.fmt(Number(inp.value)); d.update ? d.update(c, els.get(c.id), sim) : renderComp(c); };
    inp.onchange = () => commit();
  });
  box.querySelectorAll('[data-toggle]').forEach((b) => b.onclick = () => { setProp(b.dataset.key, !c.props[b.dataset.key]); renderInspector(); });
  updateLive(true);
}

function updateLive() {
  const box = document.getElementById('liveBox');
  if (!box || !selection || selection.kind !== 'comp') return;
  const c = getComp(selection.id);
  if (!c) return;
  if (!running) { box.innerHTML = `<div class="insp-hint">▶ Simulyasiyanı başladın — ölçmələr burada görünəcək.</div>`; return; }
  if (c.type === 'arduino') {
    const isMain = circuit.mainArduinoId === c.id;
    if (!isMain) { box.innerHTML = `<div class="insp-hint">Kod yalnız birinci Arduino-da (${circuit.mainArduinoId}) işləyir.</div>`; return; }
    let h = '<div class="pin-grid">';
    UNO_PIN_NAMES.forEach((name, i) => {
      const p = runtime.pins[i];
      const v = circuit.voltageAt(c.id, name);
      let s;
      if (p.mode === 'OUTPUT') s = p.pwm != null ? `~${p.pwm}` : (p.value ? 'H' : 'L');
      else s = v == null ? '·' : v.toFixed(1) + 'V';
      const hi = p.mode === 'OUTPUT' ? (p.value || p.pwm) : (v != null && v > 2.5);
      h += `<div class="${hi ? 'hi' : ''}" title="${p.mode}">${name.replace('D', '')}: ${s}</div>`;
    });
    box.innerHTML = h + '</div>';
    return;
  }
  const m = c._m;
  if (!m) { box.innerHTML = ''; return; }
  const cells = [];
  if (m.v != null) cells.push(['Gərginlik', fmtV(m.v)]);
  if (m.i != null) cells.push(['Cərəyan', fmtI(m.i)]);
  if (m.p != null) cells.push(['Güc', fmtP(m.p)]);
  if (c.type === 'led') cells.push(['Parlaqlıq', c._burned ? 'yanıb' : Math.round(Math.min(1, m.i / 0.012) * 100) + '%']);
  if (c.type === 'ldr') cells.push(['Müqavimət', fmtR(m.r)]);
  if (c.type === 'pot') cells.push(['Uclar arası', fmtV(m.vab)]);
  box.innerHTML = `<div class="live">${cells.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
}

// ---------------------------------------------------------------- simulation
const btnRun = $('#btnRun');
btnRun.onclick = () => (running ? stopSim() : startSim());

function startSim() {
  running = true;
  sim.running = true;
  for (const c of state.components) { c._on = false; c._burned = false; c._m = null; c._pressed = false; }
  circuit.dirty = true;
  simStart = performance.now();
  btnRun.classList.add('running');
  btnRun.querySelector('.lbl').textContent = 'Dayandır';
  $('#simStatus').classList.add('on');
  graph.reset();
  ensureAudio();
  serialWrite('— Simulyasiya başladı —\n', 'sys');
  if (state.components.some((c) => c.type === 'arduino')) runtime.start(editor.value);
  else runtime.stop();
}

function stopSim() {
  running = false;
  sim.running = false;
  runtime.stop();
  for (const c of state.components) {
    c._m = null; c._on = false; c._pressed = false;
    const d = DEFS[c.type], g = els.get(c.id);
    if (d.update && g) d.update(c, g, sim);
  }
  btnRun.classList.remove('running');
  btnRun.querySelector('.lbl').textContent = 'Simulyasiyanı başlat';
  $('#simStatus').classList.remove('on');
  $('#simStatus .txt').textContent = 'dayanıb';
  setWarnings([]);
  stopAllAudio();
  flushSerial();
  serialWrite('— Simulyasiya dayandı —\n', 'sys');
  updateLive();
}

let lastLive = 0, lastGraph = 0, lastWarn = '';
function frame(t) {
  if (running) {
    try {
      circuit.simulate(state, runtime);
      pinsDirty = false;
    } catch (err) { console.error(err); }
    for (const c of state.components) {
      const d = DEFS[c.type], g = els.get(c.id);
      if (d.update && g) d.update(c, g, sim);
    }
    setWarnings(circuit.warnings);
    updateAudio();
    if (t - lastGraph > 50) { sampleGraph(); lastGraph = t; }
    if (t - lastLive > 150) {
      updateLive(); lastLive = t;
      const s = Math.floor((performance.now() - simStart) / 1000);
      $('#simStatus .txt').textContent = `işləyir ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }
  }
  flushSerial();
  requestAnimationFrame(frame);
}

function setWarnings(list) {
  const key = list.join('|');
  if (key === lastWarn) return;
  lastWarn = key;
  $('#warnings').innerHTML = list.map((w) => `<div class="warn">⚠ ${esc(w)}</div>`).join('');
}

// ---------------------------------------------------------------- audio
let audioCtx = null, muted = false;
const voices = new Map();
function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { audioCtx = null; }
}
function updateAudio() {
  if (!audioCtx) return;
  const active = new Set();
  let freq = 1500;
  for (const f of runtime.tones.values()) { freq = f; break; }
  if (!muted) for (const c of state.components) if (c.type === 'buzzer' && c._m && c._m.v > 1.5) active.add(c.id);
  for (const id of active) {
    let v = voices.get(id);
    if (!v) {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'square'; gain.gain.value = 0.025;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      v = { osc, gain }; voices.set(id, v);
    }
    v.osc.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.005);
  }
  for (const [id, v] of voices) if (!active.has(id)) { v.osc.stop(); v.osc.disconnect(); voices.delete(id); }
}
function stopAllAudio() { for (const [, v] of voices) { try { v.osc.stop(); v.osc.disconnect(); } catch { /* */ } } voices.clear(); }
$('#btnMute').onclick = () => {
  muted = !muted;
  $('#btnMute').textContent = muted ? '🔇' : '🔊';
  $('#btnMute').classList.toggle('off', muted);
  if (muted) stopAllAudio();
};

// ---------------------------------------------------------------- graph
function refreshGraphProbes() {
  const sel = $('#graphProbe');
  const cur = sel.value;
  const opts = [];
  for (const c of state.components) {
    if (c.type === 'breadboard') continue;
    if (c.type === 'arduino') {
      for (const n of UNO_PIN_NAMES) opts.push([`pin:${c.id}:${n}`, `${c.id} · ${n} pini (V)`]);
      continue;
    }
    opts.push([`comp:${c.id}`, `${c.id} · ${DEFS[c.type].name} — gərginlik (V)`]);
    if (['led', 'resistor', 'ldr', 'motor', 'buzzer', 'battery'].includes(c.type)) opts.push([`compi:${c.id}`, `${c.id} · ${DEFS[c.type].name} — cərəyan (mA)`]);
  }
  sel.innerHTML = opts.length ? opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('') : '<option value="">Komponent yoxdur</option>';
  if (opts.some(([v]) => v === cur)) sel.value = cur;
}
function setProbe(v) {
  const sel = $('#graphProbe');
  if ([...sel.options].some((o) => o.value === v) && sel.value !== v) { sel.value = v; graph.reset(); }
}
$('#graphProbe').onchange = () => graph.reset();

function probeValue() {
  const v = $('#graphProbe').value;
  if (!v) return null;
  const [kind, id, pin] = v.split(':');
  const c = getComp(id);
  if (!c) return null;
  if (kind === 'pin') {
    const x = circuit.voltageAt(id, pin), g = circuit.voltageAt(id, 'GND1');
    return x == null ? 0 : x - (g || 0);
  }
  if (!c._m) return 0;
  if (kind === 'compi') return (c._m.i || 0) * 1000;
  return c._m.v || 0;
}
function sampleGraph() {
  const val = probeValue();
  if (val == null) return;
  graph.push(performance.now(), val);
  const isI = $('#graphProbe').value.startsWith('compi');
  $('#graphValue').textContent = isI ? val.toFixed(2) + ' mA' : val.toFixed(2) + ' V';
  if ($('.panel[data-panel=graph]').classList.contains('active')) graph.draw();
}

// ---------------------------------------------------------------- serial
function flushSerial() {
  if (!serialBuf.length) return;
  const text = serialBuf.join('');
  serialBuf.length = 0;
  serialWrite(text);
}
function serialWrite(text, cls) {
  const out = $('#serialOut');
  const atBottom = out.scrollTop + out.clientHeight >= out.scrollHeight - 24;
  if (cls) { const s = document.createElement('span'); s.className = cls; s.textContent = text; out.appendChild(s); }
  else out.appendChild(document.createTextNode(text));
  while (out.childNodes.length > 500) out.removeChild(out.firstChild);
  if (atBottom) out.scrollTop = out.scrollHeight;
}
$('#btnSerialClear').onclick = () => { $('#serialOut').innerHTML = ''; };
$('#serialForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#serialInput').value;
  if (!v) return;
  if (!running) { toast('Əvvəlcə simulyasiyanı başladın', true); return; }
  runtime.sendSerial(v + '\n');
  serialWrite('> ' + v + '\n', 'sys');
  $('#serialInput').value = '';
});

// ---------------------------------------------------------------- tabs / examples
document.querySelectorAll('.tab').forEach((t) => t.onclick = () => {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === t.dataset.tab));
  if (t.dataset.tab === 'graph') requestAnimationFrame(() => graph.draw());
});

function renderExamples() {
  $('#examplesList').innerHTML = EXAMPLES.map((ex, i) => `
    <button class="ex" data-i="${i}">
      <div class="ex-top"><span class="ex-title">${ex.title}</span><span class="ex-level">${ex.level}</span></div>
      <div class="ex-desc">${ex.desc}</div>
    </button>`).join('');
  $('#examplesList').onclick = (e) => {
    const b = e.target.closest('.ex');
    if (!b) return;
    if (state.components.length && !confirm('Hazırkı layihə nümunə ilə əvəz olunacaq. Davam edilsin?')) return;
    shareId = null;
    history.replaceState(null, '', location.pathname);
    loadProject(EXAMPLES[+b.dataset.i].build());
    toast(`"${EXAMPLES[+b.dataset.i].title}" yükləndi — ▶ ilə başladın`);
  };
}

// ---------------------------------------------------------------- persistence
function serialize() {
  return {
    version: 1,
    name: state.name,
    components: state.components.map(cleanComp),
    wires: state.wires.map((w) => ({ id: w.id, a: { ...w.a }, b: { ...w.b }, color: w.color })),
    code: editor.value,
    blocks: blocks.getData(),
  };
}

function loadProject(data) {
  if (running) stopSim();
  state.name = data.name || 'Adsız layihə';
  $('#projectName').value = state.name;
  state.components = (data.components || []).filter((c) => DEFS[c.type]).map((c) => ({
    id: String(c.id), type: c.type, x: +c.x || 0, y: +c.y || 0, rot: +c.rot || 0,
    props: { ...DEFS[c.type].defaults(), ...(c.props || {}) },
  }));
  const byId = new Map(state.components.map((c) => [c.id, c]));
  state.wires = (data.wires || []).filter((w) => {
    const a = byId.get(w.a && w.a.c), b = byId.get(w.b && w.b.c);
    return a && b && DEFS[a.type].pinMap[w.a.p] && DEFS[b.type].pinMap[w.b.p];
  }).map((w) => ({ id: String(w.id), a: { ...w.a }, b: { ...w.b }, color: w.color || autoColor(w.a, w.b) }));
  editor.value = data.code != null ? data.code : DEFAULT_CODE;
  $('#codeInfo').textContent = 'Arduino C/C++ · setup() və loop()';
  blocks.setData(data.blocks);
  selection = null;
  renderAll();
  undoStack = []; undoIndex = -1;
  commit();
  renderInspector();
  requestAnimationFrame(fitView);
}

let autosaveTimer = null;
function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ shareId, data: serialize() })); } catch { /* dolu */ }
  }, 500);
}

$('#projectName').addEventListener('input', (e) => { state.name = e.target.value.trim() || 'Adsız layihə'; scheduleAutosave(); if (!selection) renderInspector(); });
$('#projectName').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });

async function api(method, url, body) {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    let msg = 'Server xətası (' + res.status + ')';
    try { const j = await res.json(); if (j.message) msg = j.message; } catch { /* */ }
    const err = new Error(msg); err.status = res.status; throw err;
  }
  return res.status === 204 ? null : res.json();
}

async function saveToServer() {
  const body = { name: state.name, data: serialize() };
  let p = null;
  if (shareId) {
    try { p = await api('PUT', `/api/projects/${encodeURIComponent(shareId)}`, body); }
    catch (e) { if (e.status !== 404) throw e; shareId = null; }
  }
  if (!p) p = await api('POST', '/api/projects', body);
  shareId = p.shareId;
  history.replaceState(null, '', '?p=' + shareId);
  scheduleAutosave();
  return p;
}

async function doSave() {
  try {
    await saveToServer();
    toast('Layihə yadda saxlanıldı ✓');
  } catch (e) {
    scheduleAutosave();
    toast('Serverə yazmaq alınmadı: ' + e.message + ' (brauzerdə saxlanıldı)', true);
  }
}
$('#btnSave').onclick = doSave;

$('#btnShare').onclick = async () => {
  try {
    const p = await saveToServer();
    const url = `${location.origin}${location.pathname}?p=${p.shareId}`;
    showModal('Linklə paylaş', `
      <div class="muted">Bu linki açan hər kəs dövrəni və kodu görəcək:</div>
      <div class="share-row"><input class="input" id="shareUrl" readonly value="${esc(url)}"><button class="btn btn-run" id="btnCopy">Kopyala</button></div>`);
    const inp = $('#shareUrl');
    inp.select();
    $('#btnCopy').onclick = async () => {
      try { await navigator.clipboard.writeText(url); } catch { inp.select(); document.execCommand('copy'); }
      toast('Link kopyalandı');
    };
  } catch (e) {
    toast('Paylaşmaq alınmadı: ' + e.message, true);
  }
};

$('#btnClear').onclick = () => {
  if (!state.components.length) return;
  if (!confirm('Bütün komponentlər və kabellər silinsin?')) return;
  if (running) stopSim();
  state.components = []; state.wires = []; selection = null;
  renderAll(); renderInspector(); commit();
};

$('#btnProjects').onclick = async () => {
  showModal('Layihələr', '<div class="muted">Yüklənir...</div>');
  try {
    const list = await api('GET', '/api/projects');
    const items = list.map((p) => `
      <div class="proj" data-id="${esc(p.shareId)}">
        <div class="proj-main"><div class="proj-name">${esc(p.name)}</div>
        <div class="proj-meta">${p.componentCount} komponent · ${new Date(p.updatedAt).toLocaleString('az-AZ')}${p.shareId === shareId ? ' · açıqdır' : ''}</div></div>
        <button class="link-btn danger" data-del="${esc(p.shareId)}">Sil</button>
      </div>`).join('');
    $('#modalBody').innerHTML = `
      <div class="row" style="margin-bottom:12px"><button class="btn" id="btnNewProj">+ Yeni layihə</button></div>
      <div class="proj-list">${items || '<div class="muted">Hələ saxlanılmış layihə yoxdur.</div>'}</div>`;
    $('#btnNewProj').onclick = () => {
      hideModal();
      shareId = null;
      history.replaceState(null, '', location.pathname);
      loadProject({ name: 'Adsız layihə', components: [], wires: [], code: DEFAULT_CODE });
    };
    $('#modalBody').querySelectorAll('.proj').forEach((el) => el.onclick = async (e) => {
      const del = e.target.closest('[data-del]');
      if (del) {
        e.stopPropagation();
        if (!confirm('Layihə silinsin?')) return;
        await api('DELETE', `/api/projects/${encodeURIComponent(del.dataset.del)}`);
        if (del.dataset.del === shareId) { shareId = null; history.replaceState(null, '', location.pathname); }
        el.remove();
        return;
      }
      hideModal();
      await openShared(el.dataset.id);
    });
  } catch (e) {
    $('#modalBody').innerHTML = `<div class="muted">Server əlçatan deyil: ${esc(e.message)}</div>`;
  }
};

async function openShared(id) {
  try {
    const p = await api('GET', `/api/projects/${encodeURIComponent(id)}`);
    shareId = p.shareId;
    history.replaceState(null, '', '?p=' + shareId);
    loadProject({ ...p.data, name: p.name });
    toast(`"${p.name}" yükləndi`);
    return true;
  } catch (e) {
    toast('Layihə açılmadı: ' + e.message, true);
    return false;
  }
}

// ---------------------------------------------------------------- modal / toast
function showModal(title, html) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  $('#modal').classList.remove('hidden');
}
function hideModal() { $('#modal').classList.add('hidden'); }
$('#modalClose').onclick = hideModal;
$('#modal').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal') hideModal(); });

function toast(msg, isErr) {
  const t = document.createElement('div');
  t.className = 'toast' + (isErr ? ' err' : '');
  t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), isErr ? 4500 : 2600);
}

window.addEventListener('resize', () => graph.draw());

// ---------------------------------------------------------------- init
async function init() {
  renderPalette();
  renderExamples();
  applyView();
  renderInspector();
  requestAnimationFrame(frame);

  const p = new URLSearchParams(location.search).get('p');
  if (p && (await openShared(p))) return;

  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (saved && saved.data) {
      shareId = saved.shareId || null;
      loadProject(saved.data);
      return;
    }
  } catch { /* pozulmuş yaddaş */ }
  loadProject(EXAMPLES[0].build());
}
init();
