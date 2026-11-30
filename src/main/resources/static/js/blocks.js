// =====================================================================
//  DövrəLab — blok proqramlaşdırma (Scratch üslubunda)
//  Bloklar sürüklənib setup / loop bölmələrinə atılır və avtomatik
//  Arduino koduna çevrilir.
// =====================================================================

const PINS = Array.from({ length: 14 }, (_, i) => [i, String(i)]);
const PWM_PINS = [3, 5, 6, 9, 10, 11].map(p => [p, '~' + p]);
const ANALOG = Array.from({ length: 6 }, (_, i) => [i, 'A' + i]);
const HL = [['HIGH', 'YÜKSƏK'], ['LOW', 'AŞAĞI']];

export const BLOCK_DEFS = {
  dwrite: {
    cat: 'out', label: 'pin {pin} → {val}',
    fields: { pin: { type: 'select', opts: PINS, def: 13 }, val: { type: 'select', opts: HL, def: 'HIGH' } },
    gen: f => `digitalWrite(${f.pin}, ${f.val});`, outPins: f => [f.pin],
  },
  awrite: {
    cat: 'out', label: 'PWM pin {pin} = {val}',
    fields: { pin: { type: 'select', opts: PWM_PINS, def: 9 }, val: { type: 'num', def: 128, min: 0, max: 255 } },
    gen: f => `analogWrite(${f.pin}, ${f.val});`, outPins: f => [f.pin],
  },
  pinmode: {
    cat: 'out', label: 'pin {pin} rejimi {mode}',
    fields: {
      pin: { type: 'select', opts: PINS, def: 2 },
      mode: { type: 'select', opts: [['OUTPUT', 'ÇIXIŞ'], ['INPUT', 'GİRİŞ'], ['INPUT_PULLUP', 'GİRİŞ+PULLUP']], def: 'INPUT_PULLUP' },
    },
    gen: f => `pinMode(${f.pin}, ${f.mode});`, modePins: f => [f.pin],
  },
  delay: {
    cat: 'ctrl', label: 'gözlə {ms} ms',
    fields: { ms: { type: 'num', def: 500, min: 0 } },
    gen: f => `delay(${f.ms});`,
  },
  repeat: {
    cat: 'ctrl', label: 'təkrarla {n} dəfə', body: true,
    fields: { n: { type: 'num', def: 5, min: 1 } },
  },
  if_d: {
    cat: 'ctrl', label: 'əgər pin {pin} = {val}', body: true, else: true,
    fields: { pin: { type: 'select', opts: PINS, def: 2 }, val: { type: 'select', opts: HL, def: 'LOW' } },
    inPins: f => [f.pin],
  },
  if_a: {
    cat: 'in', label: 'əgər {ch} {op} {val}', body: true, else: true,
    fields: {
      ch: { type: 'select', opts: ANALOG, def: 0 },
      op: { type: 'select', opts: [['>', '>'], ['<', '<'], ['>=', '≥'], ['<=', '≤'], ['==', '=']], def: '<' },
      val: { type: 'num', def: 400, min: 0, max: 1023 },
    },
  },
  a2pwm: {
    cat: 'in', label: '{ch} → PWM pin {pin}',
    fields: { ch: { type: 'select', opts: ANALOG, def: 0 }, pin: { type: 'select', opts: PWM_PINS, def: 9 } },
    gen: f => `analogWrite(${f.pin}, analogRead(A${f.ch}) / 4);`, outPins: f => [f.pin],
  },
  serial_t: {
    cat: 'ser', label: 'Serial yaz {text}',
    fields: { text: { type: 'text', def: 'Salam!' } },
    gen: f => `Serial.println("${String(f.text).replace(/["\\]/g, '\\$&')}");`, serial: true,
  },
  serial_a: {
    cat: 'ser', label: 'Serial yaz {ch} dəyəri',
    fields: { ch: { type: 'select', opts: ANALOG, def: 0 } },
    gen: f => `Serial.println(analogRead(A${f.ch}));`, serial: true,
  },
  tone: {
    cat: 'snd', label: 'səs pin {pin} {freq} Hz',
    fields: { pin: { type: 'select', opts: PINS, def: 8 }, freq: { type: 'num', def: 440, min: 31, max: 10000 } },
    gen: f => `tone(${f.pin}, ${f.freq});`,
  },
  notone: {
    cat: 'snd', label: 'səsi kəs pin {pin}',
    fields: { pin: { type: 'select', opts: PINS, def: 8 } },
    gen: f => `noTone(${f.pin});`,
  },
};

const CAT_NAMES = { out: 'Çıxış', ctrl: 'İdarə', in: 'Sensor', ser: 'Serial', snd: 'Səs' };

let uid = 1;
const newId = () => 'b' + (uid++) + Math.random().toString(36).slice(2, 6);

export function makeBlock(type, fields = {}) {
  const def = BLOCK_DEFS[type];
  const f = {};
  for (const [k, fd] of Object.entries(def.fields || {})) f[k] = fields[k] ?? fd.def;
  const b = { id: newId(), type, f };
  if (def.body) b.body = [];
  if (def.else) b.else = [];
  return b;
}

export function generateCode(data) {
  const outPins = new Set(), inPins = new Set(), modePins = new Set();
  let serial = false;
  const walk = (list) => list.forEach(b => {
    const d = BLOCK_DEFS[b.type];
    if (!d) return;
    d.outPins && d.outPins(b.f).forEach(p => outPins.add(+p));
    d.inPins && d.inPins(b.f).forEach(p => inPins.add(+p));
    d.modePins && d.modePins(b.f).forEach(p => modePins.add(+p));
    if (d.serial) serial = true;
    if (b.body) walk(b.body);
    if (b.else) walk(b.else);
  });
  walk(data.setup); walk(data.loop);

  let depth = 0;
  const gen = (list, ind) => list.map(b => {
    const d = BLOCK_DEFS[b.type];
    const pad = '  '.repeat(ind);
    if (b.type === 'repeat') {
      const v = 'i' + (depth++ || '');
      const s = `${pad}for (int ${v} = 0; ${v} < ${b.f.n}; ${v}++) {\n${gen(b.body, ind + 1)}${pad}}\n`;
      depth--;
      return s;
    }
    if (b.type === 'if_d' || b.type === 'if_a') {
      const cond = b.type === 'if_d' ? `digitalRead(${b.f.pin}) == ${b.f.val}` : `analogRead(A${b.f.ch}) ${b.f.op} ${b.f.val}`;
      let s = `${pad}if (${cond}) {\n${gen(b.body, ind + 1)}${pad}}`;
      if (b.else.length) s += ` else {\n${gen(b.else, ind + 1)}${pad}}`;
      return s + '\n';
    }
    return pad + d.gen(b.f) + '\n';
  }).join('');

  let setup = '';
  if (serial) setup += '  Serial.begin(9600);\n';
  for (const p of [...outPins].sort((a, b) => a - b)) if (!modePins.has(p)) setup += `  pinMode(${p}, OUTPUT);\n`;
  for (const p of [...inPins].sort((a, b) => a - b)) if (!modePins.has(p) && !outPins.has(p)) setup += `  pinMode(${p}, INPUT);\n`;
  setup += gen(data.setup, 1);
  return `// Bloklardan avtomatik yaradılıb\nvoid setup() {\n${setup}}\n\nvoid loop() {\n${gen(data.loop, 1)}}\n`;
}

// ---------------------------------------------------------------------
export class BlockEditor {
  constructor(root, onChange) {
    this.root = root;
    this.onChange = onChange;
    this.data = { setup: [], loop: [] };
    root.innerHTML = `
      <div class="blk-palette"></div>
      <div class="blk-workspace">
        <div class="blk-root"><div class="blk-hat hat-setup">▶ Başlanğıcda <span>setup</span></div><div class="blk-list" data-root="setup"></div></div>
        <div class="blk-root"><div class="blk-hat hat-loop">⟳ Həmişə təkrarla <span>loop</span></div><div class="blk-list" data-root="loop"></div></div>
      </div>`;
    this.palette = root.querySelector('.blk-palette');
    this.ws = root.querySelector('.blk-workspace');
    this.lists = new Map();
    this.drag = null;
    this.marker = document.createElement('div');
    this.marker.className = 'blk-marker';
    this.renderPalette();
    this.render();
    this.bindDnD();
  }

  getData() { return JSON.parse(JSON.stringify(this.data)); }
  setData(d) {
    this.data = d && d.setup && d.loop ? JSON.parse(JSON.stringify(d)) : { setup: [], loop: [] };
    this.render();
  }
  isEmpty() { return !this.data.setup.length && !this.data.loop.length; }

  renderPalette() {
    const groups = {};
    for (const [type, d] of Object.entries(BLOCK_DEFS)) (groups[d.cat] ||= []).push(type);
    let html = '';
    for (const [cat, types] of Object.entries(groups)) {
      html += `<div class="blk-pal-group"><div class="blk-pal-title">${CAT_NAMES[cat]}</div>`;
      for (const t of types) {
        const label = BLOCK_DEFS[t].label.replace(/\{(\w+)\}/g, (m, k) => {
          const fd = BLOCK_DEFS[t].fields[k];
          const dv = fd.opts ? (fd.opts.find(o => o[0] == fd.def) || [0, fd.def])[1] : fd.def;
          return `<i>${dv}</i>`;
        });
        html += `<div class="blk-chip cat-${BLOCK_DEFS[t].cat}" draggable="true" data-new="${t}">${label}</div>`;
      }
      html += `</div>`;
    }
    this.palette.innerHTML = html + `<div class="blk-trash">🗑 Silmək üçün bura atın</div>`;
  }

  render() {
    this.lists.clear();
    for (const rootName of ['setup', 'loop']) {
      const el = this.ws.querySelector(`.blk-list[data-root="${rootName}"]`);
      this.fillList(el, this.data[rootName]);
    }
  }

  fillList(el, arr) {
    el.innerHTML = '';
    this.lists.set(el, arr);
    if (!arr.length) el.innerHTML = `<div class="blk-empty">blokları bura sürükləyin</div>`;
    for (const b of arr) el.appendChild(this.blockEl(b));
  }

  blockEl(b) {
    const d = BLOCK_DEFS[b.type];
    const el = document.createElement('div');
    el.className = `blk cat-${d.cat}`;
    el.draggable = true;
    el.dataset.id = b.id;
    const row = document.createElement('div');
    row.className = 'blk-row';
    const parts = d.label.split(/(\{\w+\})/);
    for (const part of parts) {
      const m = part.match(/^\{(\w+)\}$/);
      if (!m) { if (part) row.appendChild(document.createTextNode(part)); continue; }
      const key = m[1], fd = d.fields[key];
      let input;
      if (fd.type === 'select') {
        input = document.createElement('select');
        for (const [v, l] of fd.opts) {
          const o = document.createElement('option');
          o.value = v; o.textContent = l;
          if (String(v) === String(b.f[key])) o.selected = true;
          input.appendChild(o);
        }
      } else {
        input = document.createElement('input');
        input.type = fd.type === 'num' ? 'number' : 'text';
        if (fd.min != null) input.min = fd.min;
        if (fd.max != null) input.max = fd.max;
        input.value = b.f[key];
        input.style.width = fd.type === 'num' ? '58px' : '92px';
      }
      input.addEventListener('change', () => {
        let v = input.value;
        if (fd.type === 'num') {
          v = Number(v) || 0;
          if (fd.min != null) v = Math.max(fd.min, v);
          if (fd.max != null) v = Math.min(fd.max, v);
          input.value = v;
        } else if (fd.type === 'select' && typeof fd.def === 'number') v = Number(v);
        b.f[key] = v;
        this.changed();
      });
      input.addEventListener('mousedown', e => e.stopPropagation());
      input.addEventListener('dragstart', e => { e.preventDefault(); e.stopPropagation(); });
      row.appendChild(input);
    }
    const del = document.createElement('button');
    del.className = 'blk-del';
    del.title = 'Sil';
    del.textContent = '×';
    del.addEventListener('click', () => { this.removeBlock(b.id); this.render(); this.changed(); });
    row.appendChild(del);
    el.appendChild(row);
    if (d.body) {
      const inner = document.createElement('div');
      inner.className = 'blk-list blk-inner';
      el.appendChild(inner);
      this.fillList(inner, b.body);
    }
    if (d.else) {
      const lbl = document.createElement('div');
      lbl.className = 'blk-else';
      lbl.textContent = 'yoxsa';
      el.appendChild(lbl);
      const inner = document.createElement('div');
      inner.className = 'blk-list blk-inner';
      el.appendChild(inner);
      this.fillList(inner, b.else);
    }
    const end = document.createElement('div');
    if (d.body) { end.className = 'blk-foot'; el.appendChild(end); }
    return el;
  }

  find(id, lists = [this.data.setup, this.data.loop]) {
    for (const arr of lists) {
      for (let i = 0; i < arr.length; i++) {
        const b = arr[i];
        if (b.id === id) return { arr, i, b };
        const sub = [];
        if (b.body) sub.push(b.body);
        if (b.else) sub.push(b.else);
        const r = sub.length ? this.find(id, sub) : null;
        if (r) return r;
      }
    }
    return null;
  }

  removeBlock(id) {
    const r = this.find(id);
    if (r) r.arr.splice(r.i, 1);
    return r ? r.b : null;
  }

  contains(block, arr) {
    if (block.body === arr || block.else === arr) return true;
    for (const sub of [block.body, block.else]) if (sub) for (const c of sub) if (this.contains(c, arr)) return true;
    return false;
  }

  changed() { this.onChange && this.onChange(); }

  bindDnD() {
    this.root.addEventListener('dragstart', e => {
      const chip = e.target.closest('[data-new]');
      const blk = e.target.closest('.blk');
      if (chip) this.drag = { kind: 'new', type: chip.dataset.new };
      else if (blk) { this.drag = { kind: 'move', id: blk.dataset.id }; blk.classList.add('dragging'); }
      else return;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'block');
      e.stopPropagation();
    });
    this.root.addEventListener('dragend', () => {
      this.drag = null;
      this.marker.remove();
      this.root.querySelectorAll('.dragging').forEach(x => x.classList.remove('dragging'));
    });
    this.root.addEventListener('dragover', e => {
      if (!this.drag) return;
      const list = e.target.closest('.blk-list');
      const trash = e.target.closest('.blk-palette');
      if (trash && this.drag.kind === 'move') { e.preventDefault(); this.marker.remove(); this.palette.classList.add('trash-hot'); return; }
      this.palette.classList.remove('trash-hot');
      if (!list) { this.marker.remove(); return; }
      e.preventDefault();
      const idx = this.indexAt(list, e.clientY);
      const kids = [...list.children].filter(c => c.classList.contains('blk'));
      if (idx < kids.length) list.insertBefore(this.marker, kids[idx]);
      else list.appendChild(this.marker);
    });
    this.root.addEventListener('dragleave', e => {
      if (!this.root.contains(e.relatedTarget)) { this.marker.remove(); this.palette.classList.remove('trash-hot'); }
    });
    this.root.addEventListener('drop', e => {
      if (!this.drag) return;
      e.preventDefault();
      this.palette.classList.remove('trash-hot');
      const trash = e.target.closest('.blk-palette');
      if (trash) {
        if (this.drag.kind === 'move') { this.removeBlock(this.drag.id); this.render(); this.changed(); }
        return;
      }
      const list = e.target.closest('.blk-list');
      if (!list) return;
      const arr = this.lists.get(list);
      if (!arr) return;
      const kids = [...list.children].filter(c => c.classList.contains('blk') && !c.classList.contains('dragging'));
      let idx = this.indexAt(list, e.clientY, true);
      let block;
      if (this.drag.kind === 'new') block = makeBlock(this.drag.type);
      else {
        const r = this.find(this.drag.id);
        if (!r) return;
        if (this.contains(r.b, arr)) return; // öz içinə atmaq olmaz
        if (r.arr === arr && r.i < idx) idx--;
        r.arr.splice(r.i, 1);
        block = r.b;
      }
      arr.splice(Math.min(idx, arr.length), 0, block);
      void kids;
      this.marker.remove();
      this.render();
      this.changed();
    });
  }

  indexAt(list, y) {
    const kids = [...list.children].filter(c => c.classList.contains('blk'));
    for (let i = 0; i < kids.length; i++) {
      const r = kids[i].querySelector('.blk-row').getBoundingClientRect();
      if (y < r.top + r.height / 2) return i;
    }
    return kids.length;
  }
}
