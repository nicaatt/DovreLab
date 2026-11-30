// =====================================================================
//  DövrəLab — Arduino (C/C++ alt çoxluğu) → JavaScript transpiler və
//  brauzerdə işləyən runtime. delay() real vaxtla işləyir, UI donmur.
// =====================================================================

const TYPE_RE = '(?:unsigned\\s+long\\s+long|unsigned\\s+long|unsigned\\s+int|unsigned\\s+char|unsigned\\s+short|long\\s+long|long\\s+int|unsigned|signed|long|int|short|float|double|bool|boolean|byte|char|String|word|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|size_t)';
const INT_TYPE_RE = /^(unsigned|signed|long|int|short|byte|word|uint|int\d|size_t)/;

const NO_AWAIT = new Set(['if', 'for', 'while', 'switch', 'return', 'catch', 'function', 'typeof', 'await', 'async',
  'new', 'do', 'else', 'case', '__i', '__y', '__arr', 'let', 'const', 'var', 'in', 'of']);

const STOP = { stop: true };

/** Mötərizənin bağlanan yerini tap. */
function matchParen(s, i, open = '(', close = ')') {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === open) depth++;
    else if (s[j] === close) { depth--; if (depth === 0) return j; }
  }
  return -1;
}

export function transpile(src) {
  // 1) şərhləri sil, sətirləri maskala
  const strings = [];
  let code = '';
  for (let i = 0; i < src.length;) {
    const ch = src[i], nx = src[i + 1];
    if (ch === '/' && nx === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (ch === '/' && nx === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') code += '\n'; i++; }
      i += 2; continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== ch && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
      strings.push(src.slice(i, j + 1));
      code += `__STR${strings.length - 1}__`;
      i = j + 1; continue;
    }
    code += ch; i++;
  }

  // 2) preprocessor
  code = code.replace(/^[ \t]*#[ \t]*define[ \t]+([A-Za-z_]\w*)[ \t]*(.*)$/gm, (m, name, val) => `const ${name} = ${val.trim() || '1'};`);
  code = code.replace(/^[ \t]*#.*$/gm, '');

  // 3) prototipləri sil
  code = code.replace(new RegExp(`^[ \\t]*(?:static\\s+|inline\\s+)*(?:void|${TYPE_RE})\\s*[*&]?\\s+[A-Za-z_]\\w*\\s*\\([^)]*\\)\\s*;`, 'gm'), '');

  // 4) funksiya tərifləri
  code = code.replace(new RegExp(`\\b(?:static\\s+|inline\\s+)*(?:void|${TYPE_RE})\\s*[*&]?\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*\\{`, 'g'), (m, name, params) => {
    const ps = params.trim() === '' || params.trim() === 'void' ? [] : params.split(',').map(p => {
      const parts = p.replace(/\[\s*\w*\s*\]/g, '').replace(/=.*$/, '').split(/[\s*&]+/).filter(Boolean);
      return parts[parts.length - 1];
    });
    return `async function ${name}(${ps.join(', ')}) {`;
  });

  // 5) tip çevirmələri (cast)
  code = code.replace(/\(\s*(?:unsigned\s+)?(?:int|long|byte|short|word|uint8_t|uint16_t|uint32_t|int16_t|int32_t)\s*\)/g, '~~');
  code = code.replace(/\(\s*(?:float|double)\s*\)/g, '+');

  // 6) dəyişən elanları
  const intVars = new Set();
  code = code.replace(new RegExp(`\\b(?:const\\s+|static\\s+|volatile\\s+)*(${TYPE_RE})\\s+([A-Za-z_]\\w*)`, 'g'), (m, type, name) => {
    if (INT_TYPE_RE.test(type)) intVars.add(name);
    return `let ${name}`;
  });

  // 7) massivlər
  code = code.replace(/let\s+([A-Za-z_]\w*)\s*((?:\[\s*[\w+\-*]*\s*\])+)\s*(=?)/g, (m, name, dims, eq) => {
    if (eq) return `let ${name} =`;
    const ds = [...dims.matchAll(/\[\s*([\w+\-*]*)\s*\]/g)].map(x => x[1] || '0');
    return `let ${name} = __arr(${ds.join(', ')})`;
  });
  // {..} başlanğıc dəyərlərini [..] et
  {
    let out = '', i = 0;
    const re = /let\s+[A-Za-z_]\w*\s*=\s*\{/g;
    let m;
    while ((m = re.exec(code))) {
      const start = m.index + m[0].length - 1;
      const end = matchParen(code, start, '{', '}');
      if (end < 0) break;
      out += code.slice(i, start) + code.slice(start, end + 1).replace(/\{/g, '[').replace(/\}/g, ']');
      i = end + 1;
      re.lastIndex = end + 1;
    }
    code = out + code.slice(i);
  }

  // 8) tam ədəd dəyişənlərinə mənimsətmə → kəsr hissəni at
  for (const name of intVars) {
    const re = new RegExp(`(^|[^\\w.])(${name})\\s*([+\\-*/%]?)=(?!=)([^;{}]*);`, 'g');
    code = code.replace(re, (m, pre, n, op, expr) => {
      if (/^\s*\[/.test(expr) || /new |__arr\(/.test(expr)) return m;
      const opens = (expr.match(/\(/g) || []).length, closes = (expr.match(/\)/g) || []).length;
      if (opens !== closes) return m;
      const rhs = op ? `${n} ${op} (${expr.trim()})` : expr.trim();
      return `${pre}${n} = __i(${rhs});`;
    });
  }

  // 9) dövrlərə yield əlavə et ki, brauzer donmasın
  {
    let out = '';
    let i = 0;
    const re = /\b(while|for)\s*\(|\bdo\s*\{/g;
    let m;
    while ((m = re.exec(code))) {
      if (m[0].startsWith('do')) {
        const pos = m.index + m[0].length;
        out += code.slice(i, pos) + ' await __y();';
        i = pos; continue;
      }
      const open = m.index + m[0].length - 1;
      const close = matchParen(code, open);
      if (close < 0) break;
      let k = close + 1;
      while (k < code.length && /\s/.test(code[k])) k++;
      if (code[k] === '{') {
        out += code.slice(i, k + 1) + ' await __y();';
        i = k + 1;
      } else if (code[k] === ';') {
        // do { } while (..);  — toxunma
        const before = code.slice(0, m.index).trimEnd();
        let isDoWhile = false;
        if (m[1] === 'while' && before.endsWith('}')) {
          let depth = 0, j = before.length - 1;
          for (; j >= 0; j--) {
            if (before[j] === '}') depth++;
            else if (before[j] === '{') { depth--; if (depth === 0) break; }
          }
          isDoWhile = /\bdo\s*$/.test(before.slice(0, j));
        }
        if (isDoWhile) { out += code.slice(i, k + 1); i = k + 1; }
        else { out += code.slice(i, k) + '{ await __y(); }'; i = k + 1; }
      } else {
        // tək ifadəli gövdə
        let depth = 0, e = k;
        for (; e < code.length; e++) {
          const ch = code[e];
          if (ch === '(' || ch === '[' || ch === '{') depth++;
          else if (ch === ')' || ch === ']' || ch === '}') depth--;
          else if (ch === ';' && depth === 0) break;
        }
        out += code.slice(i, k) + '{ await __y(); ' + code.slice(k, e + 1) + ' }';
        i = e + 1;
      }
      re.lastIndex = i;
    }
    code = out + code.slice(i);
  }

  // 10) bütün funksiya çağırışlarını await et
  code = code.replace(/(?<![\w$.])(?<!function\s+)(?<!new\s+)([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(/g, (m, name) => {
    if (NO_AWAIT.has(name)) return m;
    return `await ${m}`;
  });

  // 11) sətirləri bərpa et
  code = code.replace(/__STR(\d+)__/g, (m, i) => strings[+i]);
  return code;
}

// ---------------------------------------------------------------------
const chan = new MessageChannel();
const queue = [];
chan.port1.onmessage = () => { const r = queue.shift(); if (r) r(); };
const macrotask = () => new Promise(r => { queue.push(r); chan.port2.postMessage(0); });

export class ArduinoRuntime {
  /**
   * io: { readPin(i) -> volt, changed(), serial(text), error(msg), toneChanged() }
   */
  constructor(io) {
    this.io = io;
    this.gen = 0;
    this.active = false;
    this.serialIn = [];
    this.reset();
  }

  reset() {
    this.pins = Array.from({ length: 20 }, () => ({ mode: 'INPUT', value: 0, pwm: null }));
    this.tones = new Map();
  }

  stop() {
    this.gen++;
    this.active = false;
    this.reset();
    this.io.toneChanged && this.io.toneChanged();
  }

  sendSerial(text) {
    for (const ch of text) this.serialIn.push(ch);
  }

  async start(source) {
    this.stop();
    const gen = ++this.gen;
    this.active = true;
    this.serialIn = [];
    const t0 = performance.now();
    let lastYield = performance.now();
    const self = this;
    const io = this.io;
    const check = () => { if (gen !== self.gen) throw STOP; };
    const P = (p) => {
      p = Math.trunc(Number(p));
      if (!(p >= 0 && p <= 19)) throw new Error('Yanlış pin nömrəsi: ' + p);
      return p;
    };
    const fmt = (v, f) => {
      if (typeof v === 'number') {
        if (f === 16) return Math.trunc(v).toString(16).toUpperCase();
        if (f === 2) return Math.trunc(v).toString(2);
        if (f === 8) return Math.trunc(v).toString(8);
        if (typeof f === 'number' && f >= 0 && f < 10 && f !== 2 && f !== 8) return v.toFixed(f);
        return Number.isInteger(v) ? String(v) : v.toFixed(2);
      }
      if (typeof v === 'boolean') return v ? '1' : '0';
      return String(v);
    };
    const yieldNow = async () => {
      check();
      if (performance.now() - lastYield > 10) {
        await macrotask();
        lastYield = performance.now();
        check();
      }
    };
    const sleep = (ms) => new Promise(r => setTimeout(r, Math.max(0, ms)));

    const api = {
      HIGH: 1, LOW: 0, INPUT: 'INPUT', OUTPUT: 'OUTPUT', INPUT_PULLUP: 'INPUT_PULLUP', LED_BUILTIN: 13,
      A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19,
      DEC: 10, HEX: 16, BIN: 2, OCT: 8, PI: Math.PI, TWO_PI: Math.PI * 2, HALF_PI: Math.PI / 2,
      __i: (v) => (typeof v === 'number' ? Math.trunc(v) : v),
      __y: yieldNow,
      __arr: function arr(...dims) {
        const [d, ...rest] = dims;
        return Array.from({ length: d }, () => (rest.length ? arr(...rest) : 0));
      },
      pinMode(p, mode) {
        check(); p = P(p);
        self.pins[p].mode = mode;
        if (mode !== 'OUTPUT') { self.pins[p].pwm = null; }
        io.changed();
      },
      digitalWrite(p, v) {
        check(); p = P(p);
        const pin = self.pins[p];
        pin.value = v ? 1 : 0;
        pin.pwm = null;
        if (pin.mode === 'INPUT' && v) pin.mode = 'INPUT_PULLUP';
        else if (pin.mode === 'INPUT_PULLUP' && !v) pin.mode = 'INPUT';
        io.changed();
      },
      digitalRead(p) {
        check(); p = P(p);
        const pin = self.pins[p];
        if (pin.mode === 'OUTPUT') return pin.value;
        return io.readPin(p) > 2.5 ? 1 : 0;
      },
      analogRead(p) {
        check(); p = P(p);
        if (p < 14) p += 14;
        const v = io.readPin(p);
        return Math.max(0, Math.min(1023, Math.round((v / 5) * 1023)));
      },
      analogWrite(p, v) {
        check(); p = P(p);
        v = Math.max(0, Math.min(255, Math.round(Number(v) || 0)));
        const pin = self.pins[p];
        pin.mode = 'OUTPUT';
        if (v === 0) { pin.value = 0; pin.pwm = null; }
        else if (v === 255) { pin.value = 1; pin.pwm = null; }
        else { pin.value = 1; pin.pwm = v; }
        io.changed();
      },
      async delay(ms) {
        check();
        await sleep(Number(ms) || 0);
        lastYield = performance.now();
        check();
      },
      async delayMicroseconds(us) { check(); if (us > 2000) await sleep(us / 1000); else await yieldNow(); check(); },
      millis: () => Math.floor(performance.now() - t0),
      micros: () => Math.floor((performance.now() - t0) * 1000),
      map: (x, a, b, c, d) => Math.trunc(((x - a) * (d - c)) / (b - a) + c),
      constrain: (x, a, b) => Math.min(Math.max(x, a), b),
      random: (a, b) => (b === undefined ? Math.floor(Math.random() * a) : Math.floor(a + Math.random() * (b - a))),
      randomSeed: () => {},
      abs: Math.abs, min: Math.min, max: Math.max, pow: Math.pow, sqrt: Math.sqrt, sq: (x) => x * x,
      sin: Math.sin, cos: Math.cos, tan: Math.tan, floor: Math.floor, ceil: Math.ceil, round: Math.round,
      isnan: Number.isNaN, isDigit: (c) => /[0-9]/.test(c), isAlpha: (c) => /[A-Za-z]/.test(c),
      bitRead: (v, b) => (v >> b) & 1,
      sizeof: (x) => (Array.isArray(x) ? x.length * 2 : 2),
      tone(p, freq, dur) {
        check(); p = P(p);
        self.tones.set(p, Number(freq) || 0);
        const pin = self.pins[p];
        pin.mode = 'OUTPUT'; pin.value = 1; pin.pwm = 128;
        io.changed(); io.toneChanged && io.toneChanged();
        if (dur) setTimeout(() => { if (gen === self.gen && self.tones.get(p) === freq) api.noTone(p); }, dur);
      },
      noTone(p) {
        check(); p = P(p);
        self.tones.delete(p);
        const pin = self.pins[p];
        pin.value = 0; pin.pwm = null;
        io.changed(); io.toneChanged && io.toneChanged();
      },
      Serial: {
        begin() { check(); self.serialReady = true; },
        end() {},
        print(v, f) { check(); io.serial(fmt(v, f)); },
        println(v = '', f) { check(); io.serial(fmt(v, f) + '\n'); },
        write(v) { check(); io.serial(typeof v === 'number' ? String.fromCharCode(v) : String(v)); },
        available: () => self.serialIn.length,
        read: () => (self.serialIn.length ? self.serialIn.shift() : -1),
        peek: () => (self.serialIn.length ? self.serialIn[0] : -1),
        readString() { const s = self.serialIn.join(''); self.serialIn = []; return s; },
        readStringUntil(c) {
          const idx = self.serialIn.indexOf(c);
          const n = idx < 0 ? self.serialIn.length : idx + 1;
          const s = self.serialIn.splice(0, n).join('');
          return idx < 0 ? s : s.slice(0, -1);
        },
        parseInt() {
          const s = self.serialIn.join('');
          const m = s.match(/-?\d+/);
          if (!m) { self.serialIn = []; return 0; }
          self.serialIn = [...s.slice(m.index + m[0].length)];
          return parseInt(m[0], 10);
        },
        parseFloat() {
          const s = self.serialIn.join('');
          const m = s.match(/-?\d+(\.\d+)?/);
          if (!m) { self.serialIn = []; return 0; }
          self.serialIn = [...s.slice(m.index + m[0].length)];
          return parseFloat(m[0]);
        },
        flush() {},
      },
      String: (v, f) => (f !== undefined ? fmt(v, f) : (typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(2) : String(v))),
    };

    let js;
    try {
      js = transpile(source);
    } catch (e) {
      io.error('Kod çevrilə bilmədi: ' + e.message);
      return;
    }
    const names = Object.keys(api);
    const body = `const __user = async () => {\n${js}\n;return { setup: typeof setup === 'function' ? setup : null, loop: typeof loop === 'function' ? loop : null };\n};\nreturn __user();`;
    let fn;
    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      fn = new AsyncFunction(...names, body);
    } catch (e) {
      io.error('Sintaksis xətası: ' + e.message);
      console.warn('[DövrəLab] transpiled code:\n' + js);
      return;
    }
    try {
      const { setup, loop } = await fn(...names.map(n => api[n]));
      if (setup) await setup();
      if (!loop) return;
      while (gen === this.gen) {
        await loop();
        await yieldNow();
      }
    } catch (e) {
      if (e === STOP) return;
      io.error('İcra xətası: ' + (e && e.message ? e.message : e));
      console.error(e);
    }
  }
}
