// =====================================================================
//  DövrəLab — komponent kitabxanası
//  Hər komponent: ölçü, pinlər, SVG görünüşü, elektrik modeli (stamp)
//  və ölçmə (measure) funksiyalarından ibarətdir.
// =====================================================================

export const PITCH = 12;

export const LED_COLORS = {
  red:    { name: 'Qırmızı', on: '#ff3b3b', off: '#7a1f1f', vf: 1.8 },
  green:  { name: 'Yaşıl',   on: '#3dff6e', off: '#1f6b33', vf: 2.1 },
  yellow: { name: 'Sarı',    on: '#ffe14a', off: '#7a6a1f', vf: 2.0 },
  blue:   { name: 'Mavi',    on: '#3d8bff', off: '#1f3a7a', vf: 3.0 },
  white:  { name: 'Ağ',      on: '#ffffff', off: '#70757e', vf: 3.0 },
};

export const WIRE_COLORS = ['#e07b39', '#e5484d', '#4b5563', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#e5e7eb'];

export const RESISTOR_VALUES = [10, 47, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000];

const LED_RS = 15;          // LED-in daxili ardıcıl müqaviməti (Ω)
const LED_BURN_I = 0.05;    // 50 mA-dən çox — LED yanır

// ---------------------------------------------------------------- format
export function fmtV(v) {
  if (v == null || Number.isNaN(v)) return '—';
  if (Math.abs(v) < 0.005) v = 0;
  return v.toFixed(2) + ' V';
}
export function fmtI(i) {
  if (i == null || Number.isNaN(i)) return '—';
  const a = Math.abs(i);
  if (a < 1e-6) return '0 mA';
  if (a < 1) return (i * 1000).toFixed(a < 0.01 ? 2 : 1) + ' mA';
  return i.toFixed(2) + ' A';
}
export function fmtR(r) {
  if (r >= 1e6) return +(r / 1e6).toFixed(2) + ' MΩ';
  if (r >= 1e3) return +(r / 1e3).toFixed(2) + ' kΩ';
  return +r.toFixed(1) + ' Ω';
}
export function fmtP(p) {
  if (p == null || Number.isNaN(p)) return '—';
  const a = Math.abs(p);
  if (a < 1) return (p * 1000).toFixed(1) + ' mW';
  return p.toFixed(2) + ' W';
}

export function mixColor(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

// ---------------------------------------------------------------- icons
const ic = (p) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ICONS = {
  chip: ic('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>'),
  grid: ic('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'),
  bulb: ic('<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>'),
  resistor: ic('<path d="M2 12h4l2-5 3 10 3-10 3 10 2-5h3"/>'),
  zap: ic('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>'),
  button: ic('<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="8" cy="12" r="2"/>'),
  toggle: ic('<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>'),
  knob: ic('<circle cx="12" cy="12" r="9"/><path d="M12 12l4-4"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  speaker: ic('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
  fan: ic('<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7s2 5-4 7M14 12c4 0 7 1 7 4s-5 2-7-4M12 14c0 4-1 7-4 7s-2-5 4-7M10 12c-4 0-7-1-7-4s5-2 7 4"/>'),
  gauge: ic('<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>'),
};

// ---------------------------------------------------------------- helpers
const leg = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a7b0ba" stroke-width="2" stroke-linecap="round"/>`;

function resistorBands(R) {
  const BAND = ['#111111', '#8b4513', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#9e9e9e', '#fafafa'];
  let exp = Math.floor(Math.log10(R)) - 1;
  let digits = Math.round(R / Math.pow(10, exp));
  if (digits >= 100) { digits = Math.round(digits / 10); exp++; }
  const d1 = Math.floor(digits / 10), d2 = digits % 10;
  const mult = exp >= 0 ? BAND[Math.min(exp, 9)] : (exp === -1 ? '#d4af37' : '#c0c0c0');
  return [BAND[d1], BAND[d2], mult, '#d4af37'];
}

// ---------------------------------------------------------------- Arduino UNO
export const UNO_PIN_INDEX = {};
for (let i = 0; i <= 13; i++) UNO_PIN_INDEX['D' + i] = i;
for (let i = 0; i <= 5; i++) UNO_PIN_INDEX['A' + i] = 14 + i;
export const UNO_PIN_NAMES = Object.keys(UNO_PIN_INDEX); // index sırası ilə: D0..D13, A0..A5

const UNO_TOP = ['GND1', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'];
const UNO_TOP_LBL = ['GND', '13', '12', '~11', '~10', '~9', '8', '7', '~6', '~5', '4', '~3', '2', 'TX1', 'RX0'];
const UNO_BOT = ['3V3', '5V', 'GND2', 'GND3', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const UNO_BOT_LBL = ['3.3V', '5V', 'GND', 'GND', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const UNO_PINS = [
  ...UNO_TOP.map((n, i) => ({ name: n, x: 44 + i * 13, y: 14, label: UNO_TOP_LBL[i] })),
  ...UNO_BOT.map((n, i) => ({ name: n, x: 92 + i * 13, y: 166, label: UNO_BOT_LBL[i] })),
];

// ---------------------------------------------------------------- Breadboard
const BB_ROWS = { tp: 16, tn: 28, a: 50, b: 62, c: 74, d: 86, e: 98, f: 126, g: 138, h: 150, i: 162, j: 174, bp: 198, bn: 210 };
const BB_COLS = 30;
export const bbX = (col) => 20 + col * PITCH;          // col: 0..29
export const bbY = (row) => BB_ROWS[row];
const BB_PINS = [];
for (const row of Object.keys(BB_ROWS)) {
  for (let col = 0; col < BB_COLS; col++) BB_PINS.push({ name: row + (col + 1), x: bbX(col), y: BB_ROWS[row], label: row + (col + 1) });
}
export const BB_GROUPS = [];
for (const r of ['tp', 'tn', 'bp', 'bn']) BB_GROUPS.push(Array.from({ length: BB_COLS }, (_, c) => r + (c + 1)));
for (let c = 1; c <= BB_COLS; c++) {
  BB_GROUPS.push(['a', 'b', 'c', 'd', 'e'].map(r => r + c));
  BB_GROUPS.push(['f', 'g', 'h', 'i', 'j'].map(r => r + c));
}
let BB_SVG = null;
function breadboardSvg() {
  if (BB_SVG) return BB_SVG;
  let s = `<rect x="0" y="0" width="388" height="224" rx="6" fill="#efebe2" stroke="#cbc5b6" stroke-width="1.5"/>`;
  s += `<rect x="4" y="110" width="380" height="8" fill="#ddd7c9"/>`;
  s += `<line x1="14" y1="7" x2="374" y2="7" stroke="#e5484d" stroke-width="1.5"/><line x1="14" y1="37" x2="374" y2="37" stroke="#3b82f6" stroke-width="1.5"/>`;
  s += `<line x1="14" y1="189" x2="374" y2="189" stroke="#e5484d" stroke-width="1.5"/><line x1="14" y1="219" x2="374" y2="219" stroke="#3b82f6" stroke-width="1.5"/>`;
  s += `<text x="8" y="19" class="bb-txt" fill="#e5484d">+</text><text x="8" y="31" class="bb-txt" fill="#3b82f6">−</text>`;
  s += `<text x="8" y="201" class="bb-txt" fill="#e5484d">+</text><text x="8" y="213" class="bb-txt" fill="#3b82f6">−</text>`;
  for (const r of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) {
    s += `<text x="8" y="${BB_ROWS[r] + 2.5}" class="bb-txt">${r}</text><text x="376" y="${BB_ROWS[r] + 2.5}" class="bb-txt">${r}</text>`;
  }
  for (let c = 0; c < BB_COLS; c++) {
    if (c === 0 || (c + 1) % 5 === 0) {
      s += `<text x="${bbX(c)}" y="42.5" class="bb-txt" text-anchor="middle">${c + 1}</text>`;
      s += `<text x="${bbX(c)}" y="186" class="bb-txt" text-anchor="middle">${c + 1}</text>`;
    }
  }
  for (const p of BB_PINS) s += `<rect x="${p.x - 2.5}" y="${p.y - 2.5}" width="5" height="5" rx="1" fill="#3d3a35"/>`;
  BB_SVG = s;
  return s;
}

// ---------------------------------------------------------------- definitions
export const DEFS = {
  arduino: {
    name: 'Arduino Uno', desc: 'Mikrokontroller', prefix: 'U', icon: ICONS.chip,
    w: 260, h: 180, pins: UNO_PINS, layer: 'board',
    defaults: () => ({}),
    render() {
      let s = `<rect x="0" y="0" width="260" height="180" rx="10" fill="#0e6d8a" stroke="#0a5168" stroke-width="2"/>`;
      s += `<rect x="-16" y="34" width="38" height="32" rx="2" fill="#b9c0c8" stroke="#8a929b"/><rect x="-16" y="40" width="10" height="20" fill="#9aa2ab"/>`;
      s += `<rect x="-8" y="118" width="30" height="36" rx="3" fill="#1a1a1a"/><circle cx="7" cy="136" r="7" fill="#333"/>`;
      s += `<circle cx="14" cy="14" r="4" fill="#0a5168"/><circle cx="246" cy="166" r="4" fill="#0a5168"/><circle cx="246" cy="14" r="4" fill="#0a5168"/>`;
      // headers
      s += `<rect x="36" y="7" width="${15 * 13 + 3}" height="14" rx="1.5" fill="#1b1b1b"/>`;
      s += `<rect x="84" y="159" width="${11 * 13 + 3}" height="14" rx="1.5" fill="#1b1b1b"/>`;
      for (const p of UNO_PINS) {
        s += `<rect x="${p.x - 3.5}" y="${p.y - 3.5}" width="7" height="7" fill="#3a3a3a"/><rect x="${p.x - 1.5}" y="${p.y - 1.5}" width="3" height="3" fill="#0b0b0b"/>`;
        if (p.y < 90) s += `<text class="uno-lbl" transform="translate(${p.x + 2.5},25) rotate(90)">${p.label}</text>`;
        else s += `<text class="uno-lbl" transform="translate(${p.x + 2.5},155) rotate(-90)">${p.label}</text>`;
      }
      s += `<text x="58" y="44" class="uno-lbl" font-size="6">DIGITAL (PWM ~)</text>`;
      s += `<text x="150" y="150" class="uno-lbl" font-size="6">ANALOG IN</text><text x="96" y="150" class="uno-lbl" font-size="6">POWER</text>`;
      // reset
      s += `<rect x="20" y="78" width="14" height="14" rx="2" fill="#ccc"/><circle cx="27" cy="85" r="4" fill="#c0392b"/>`;
      // LEDs
      s += `<rect class="uno-led13" x="44" y="54" width="8" height="5" rx="1" fill="#5a4200"/><text x="55" y="59" class="uno-lbl">L</text>`;
      s += `<rect class="uno-ledon" x="44" y="66" width="8" height="5" rx="1" fill="#14451f"/><text x="55" y="71" class="uno-lbl">ON</text>`;
      // chip
      s += `<rect x="110" y="104" width="120" height="26" rx="2" fill="#1d1d1f"/>`;
      for (let i = 0; i < 14; i++) s += `<rect x="${114 + i * 8.3}" y="100" width="3" height="4" fill="#9aa"/><rect x="${114 + i * 8.3}" y="130" width="3" height="4" fill="#9aa"/>`;
      s += `<text x="170" y="120" text-anchor="middle" fill="#9aa3ad" font-size="8" font-family="JetBrains Mono, monospace">ATMEGA328P</text>`;
      s += `<text x="170" y="80" text-anchor="middle" fill="#fff" font-size="17" font-weight="700" font-family="Space Grotesk, sans-serif" letter-spacing="1">ARDUINO UNO</text>`;
      s += `<circle cx="96" cy="68" r="0" />`;
      return s;
    },
    update(c, el, sim) {
      const on = sim.running;
      const p13 = sim.runtime && sim.isMainArduino(c) ? sim.runtime.pins[13] : null;
      const lit = on && p13 && p13.mode === 'OUTPUT' && (p13.pwm != null ? p13.pwm > 0 : p13.value);
      el.querySelector('.uno-led13').setAttribute('fill', lit ? '#ffb300' : '#5a4200');
      el.querySelector('.uno-ledon').setAttribute('fill', on ? '#3dff6e' : '#14451f');
    },
    stamp(ctx, c) {
      const g = ctx.n(c, 'GND1');
      ctx.src(ctx.n(c, '5V'), g, 5, 0.1);
      ctx.src(ctx.n(c, '3V3'), g, 3.3, 0.5);
      const rt = ctx.runtime;
      if (!rt || !ctx.isMainArduino(c)) return;
      for (let i = 0; i < 20; i++) {
        const pin = rt.pins[i];
        const node = ctx.n(c, UNO_PIN_NAMES[i]);
        if (pin.mode === 'OUTPUT') {
          const high = pin.pwm != null ? ctx.pwmHigh(pin.pwm) : pin.value;
          ctx.src(node, g, high ? 5 : 0, 25);
        } else if (pin.mode === 'INPUT_PULLUP') {
          ctx.src(node, g, 5, 35000);
        }
      }
    },
    measure(ctx, c) {
      const rt = ctx.runtime;
      if (!rt || !ctx.isMainArduino(c)) return null;
      let imax = 0;
      const vg = ctx.v(c, 'GND1');
      for (let i = 0; i < 20; i++) {
        const pin = rt.pins[i];
        if (pin.mode !== 'OUTPUT') continue;
        const high = pin.pwm != null ? ctx.pwmHigh(pin.pwm) : pin.value;
        const iOut = Math.abs(((high ? 5 : 0) - (ctx.v(c, UNO_PIN_NAMES[i]) - vg)) / 25);
        if (iOut > imax) imax = iOut;
      }
      if (imax > 0.04) ctx.warn('Arduino pinindən çox cərəyan çəkilir (>40 mA). Rezistor əlavə edin.');
      return { imax };
    },
  },

  breadboard: {
    name: 'Breadboard', desc: 'Lehimsiz plata', prefix: 'BB', icon: ICONS.grid,
    w: 388, h: 224, pins: BB_PINS, layer: 'board', isBreadboard: true,
    defaults: () => ({}),
    render: breadboardSvg,
  },

  led: {
    name: 'LED', desc: 'İşıq diodu', prefix: 'L', icon: ICONS.bulb,
    w: 30, h: 50,
    pins: [{ name: 'cathode', x: 9, y: 48, label: 'Katod (−)' }, { name: 'anode', x: 21, y: 48, label: 'Anod (+)' }],
    defaults: () => ({ color: 'red' }),
    render(c) {
      const col = LED_COLORS[c.props.color] || LED_COLORS.red;
      return `<circle class="led-glow" cx="15" cy="13" r="22" fill="${col.on}" opacity="0" filter="url(#glow)" pointer-events="none"/>
        ${leg(9, 26, 9, 48)}
        <path d="M21 26 V32 L24 35 L21 38 V48" stroke="#a7b0ba" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path class="led-body" d="M5 24 V13 A10 10 0 0 1 25 13 V24 Z" fill="${col.off}" stroke="rgba(0,0,0,.35)"/>
        <rect class="led-rim" x="3" y="22" width="24" height="4" rx="1.5" fill="${col.off}" stroke="rgba(0,0,0,.35)"/>
        <path d="M9 11 A6 6 0 0 1 14 6" stroke="rgba(255,255,255,.5)" stroke-width="2" fill="none" stroke-linecap="round"/>
        <g class="led-burn" visibility="hidden"><path d="M10 9 L20 19 M20 9 L10 19" stroke="#ff6b00" stroke-width="2.5" stroke-linecap="round"/></g>`;
    },
    update(c, el) {
      const col = LED_COLORS[c.props.color] || LED_COLORS.red;
      const m = c._m;
      const b = m && !c._burned ? Math.min(1, m.i / 0.012) : 0;
      const fill = c._burned ? '#2a2a2a' : (b > 0.01 ? mixColor(col.off, col.on, 0.35 + 0.65 * b) : col.off);
      el.querySelector('.led-body').setAttribute('fill', fill);
      el.querySelector('.led-rim').setAttribute('fill', fill);
      el.querySelector('.led-glow').setAttribute('opacity', (b * 0.85).toFixed(3));
      el.querySelector('.led-burn').setAttribute('visibility', c._burned ? 'visible' : 'hidden');
    },
    stamp(ctx, c) {
      if (c._burned) return;
      if (c._on) {
        const vf = (LED_COLORS[c.props.color] || LED_COLORS.red).vf;
        const a = ctx.n(c, 'anode'), k = ctx.n(c, 'cathode');
        ctx.G(a, k, 1 / LED_RS);
        ctx.I(a, vf / LED_RS);
        ctx.I(k, -vf / LED_RS);
      }
    },
    // diod vəziyyətini yoxla; dəyişibsə true qaytar
    iterate(ctx, c) {
      if (c._burned) return false;
      const vf = (LED_COLORS[c.props.color] || LED_COLORS.red).vf;
      const vd = ctx.v(c, 'anode') - ctx.v(c, 'cathode');
      if (!c._on && vd > vf + 1e-6) { c._on = true; return true; }
      if (c._on && vd < vf - 1e-6) { c._on = false; return true; }
      return false;
    },
    measure(ctx, c) {
      const vf = (LED_COLORS[c.props.color] || LED_COLORS.red).vf;
      const v = ctx.v(c, 'anode') - ctx.v(c, 'cathode');
      const i = !c._burned && c._on ? Math.max(0, (v - vf) / LED_RS) : 0;
      if (i > LED_BURN_I) { c._burned = true; c._on = false; ctx.warn(`${c.id} yandı! Cərəyan çox yüksək idi — ardıcıl rezistor qoşun.`); }
      if (c._burned) ctx.warn(`${c.id} yanıb. Simulyasiyanı yenidən başladın.`);
      return { v, i, p: v * i };
    },
    props: [{ key: 'color', label: 'Rəng', type: 'swatch' }],
  },

  resistor: {
    name: 'Rezistor', desc: 'Cərəyanı məhdudlaşdırır', prefix: 'R', icon: ICONS.resistor,
    w: 60, h: 16,
    pins: [{ name: 'a', x: 6, y: 8, label: 'Uc 1' }, { name: 'b', x: 54, y: 8, label: 'Uc 2' }],
    defaults: () => ({ resistance: 220 }),
    render(c) {
      const [b1, b2, b3, b4] = resistorBands(c.props.resistance);
      return `${leg(5, 8, 55, 8)}
        <rect x="15" y="2.5" width="30" height="11" rx="4.5" fill="#d8b48a" stroke="#a88660" stroke-width=".8"/>
        <rect x="19" y="2.5" width="2.6" height="11" fill="${b1}"/><rect x="24" y="2.5" width="2.6" height="11" fill="${b2}"/>
        <rect x="29" y="2.5" width="2.6" height="11" fill="${b3}"/><rect x="38" y="2.5" width="2.6" height="11" fill="${b4}"/>
        <text x="30" y="25" text-anchor="middle" class="comp-lbl">${fmtR(c.props.resistance)}</text>`;
    },
    stamp(ctx, c) { ctx.G(ctx.n(c, 'a'), ctx.n(c, 'b'), 1 / Math.max(0.01, c.props.resistance)); },
    measure(ctx, c) {
      const v = Math.abs(ctx.v(c, 'a') - ctx.v(c, 'b'));
      const i = v / c.props.resistance;
      return { v, i, p: v * i };
    },
    props: [{ key: 'resistance', label: 'Müqavimət', type: 'resistance' }],
  },

  battery: {
    name: 'Batareya', desc: 'Enerji mənbəyi', prefix: 'B', icon: ICONS.zap,
    w: 44, h: 72,
    pins: [{ name: 'plus', x: 10, y: 4, label: 'Müsbət (+)' }, { name: 'minus', x: 34, y: 4, label: 'Mənfi (−)' }],
    defaults: () => ({ voltage: 9 }),
    render(c) {
      return `<rect x="2" y="12" width="40" height="58" rx="4" fill="#1f2227" stroke="#0d0f12"/>
        <rect x="2" y="12" width="40" height="16" rx="4" fill="#c9952f"/><rect x="2" y="22" width="40" height="6" fill="#c9952f"/>
        <rect x="5" y="4" width="10" height="9" rx="1.5" fill="#b9c0c8" stroke="#8a929b"/>
        <circle cx="34" cy="8" r="5" fill="#b9c0c8" stroke="#8a929b"/>
        <text x="10" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="#1f2227">+</text>
        <text x="34" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#1f2227">−</text>
        <text x="22" y="52" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Space Grotesk, sans-serif">${c.props.voltage}V</text>`;
    },
    stamp(ctx, c) { ctx.src(ctx.n(c, 'plus'), ctx.n(c, 'minus'), c.props.voltage, 0.3); },
    measure(ctx, c) {
      const v = ctx.v(c, 'plus') - ctx.v(c, 'minus');
      const i = (c.props.voltage - v) / 0.3;
      if (i > 3) ctx.warn(`${c.id}: qısa qapanma! Batareyanın qütbləri birbaşa birləşib.`);
      return { v, i, p: v * i };
    },
    props: [{ key: 'voltage', label: 'Gərginlik', type: 'select', options: [[1.5, '1.5 V'], [3, '3 V'], [3.7, '3.7 V'], [5, '5 V'], [9, '9 V'], [12, '12 V']] }],
  },

  button: {
    name: 'Düymə', desc: 'Basıb saxla', prefix: 'BTN', icon: ICONS.button,
    w: 36, h: 36,
    pins: [{ name: 'a', x: 6, y: 34, label: 'Uc 1' }, { name: 'b', x: 30, y: 34, label: 'Uc 2' }],
    defaults: () => ({}),
    render() {
      return `${leg(6, 26, 6, 34)}${leg(30, 26, 30, 34)}
        <rect x="2" y="2" width="32" height="26" rx="3" fill="#2b2f36" stroke="#15181c"/>
        <circle cx="5.5" cy="5.5" r="1.5" fill="#555"/><circle cx="30.5" cy="5.5" r="1.5" fill="#555"/><circle cx="5.5" cy="24.5" r="1.5" fill="#555"/><circle cx="30.5" cy="24.5" r="1.5" fill="#555"/>
        <g class="interactive"><circle class="btn-cap" cx="18" cy="15" r="9" fill="#e5484d" stroke="#9b2c2f" stroke-width="1.5"/></g>`;
    },
    update(c, el) {
      const cap = el.querySelector('.btn-cap');
      cap.setAttribute('r', c._pressed ? 7.5 : 9);
      cap.setAttribute('fill', c._pressed ? '#a8282c' : '#e5484d');
    },
    stamp(ctx, c) { if (c._pressed) ctx.G(ctx.n(c, 'a'), ctx.n(c, 'b'), 20); },
    measure(ctx, c) { return { v: ctx.v(c, 'a') - ctx.v(c, 'b') }; },
    props: [],
    hint: 'Simulyasiya zamanı düymənin üzərinə basıb saxlayın.',
  },

  switch: {
    name: 'Açar', desc: 'Aç / bağla', prefix: 'SW', icon: ICONS.toggle,
    w: 48, h: 30,
    pins: [{ name: 'a', x: 12, y: 28, label: 'Uc 1' }, { name: 'b', x: 36, y: 28, label: 'Uc 2' }],
    defaults: () => ({ on: false }),
    render(c) {
      const on = c.props.on;
      return `${leg(12, 20, 12, 28)}${leg(36, 20, 36, 28)}
        <g class="interactive"><rect x="2" y="4" width="44" height="18" rx="9" fill="${on ? '#1f6b33' : '#2b2f36'}" stroke="#15181c"/>
        <circle cx="${on ? 36 : 12}" cy="13" r="7" fill="${on ? '#4ade80' : '#9aa3ad'}"/>
        <text x="${on ? 15 : 33}" y="16" text-anchor="middle" font-size="7" font-weight="700" fill="#e5e7eb">${on ? 'ON' : 'OFF'}</text></g>`;
    },
    stamp(ctx, c) { if (c.props.on) ctx.G(ctx.n(c, 'a'), ctx.n(c, 'b'), 20); },
    measure(ctx, c) { return { v: ctx.v(c, 'a') - ctx.v(c, 'b') }; },
    props: [{ key: 'on', label: 'Vəziyyət', type: 'toggle' }],
    hint: 'Açarın üzərinə klikləyərək aç / bağla.',
  },

  pot: {
    name: 'Potensiometr', desc: 'Dəyişən müqavimət', prefix: 'RV', icon: ICONS.knob,
    w: 48, h: 50,
    pins: [{ name: 'a', x: 12, y: 46, label: 'Uc 1' }, { name: 'w', x: 24, y: 46, label: 'Sürüngəc (orta)' }, { name: 'b', x: 36, y: 46, label: 'Uc 2' }],
    defaults: () => ({ resistance: 10000, position: 0.5 }),
    render(c) {
      return `${leg(12, 34, 12, 46)}${leg(24, 34, 24, 46)}${leg(36, 34, 36, 46)}
        <rect x="4" y="2" width="40" height="34" rx="4" fill="#1e5aa8" stroke="#123a70"/>
        <g class="interactive"><circle cx="24" cy="19" r="13" fill="#d9dde3" stroke="#8a929b"/>
        <g class="pot-knob" transform="rotate(${-135 + 270 * c.props.position} 24 19)"><line x1="24" y1="19" x2="24" y2="9" stroke="#1f2227" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
    },
    update(c, el) {
      el.querySelector('.pot-knob').setAttribute('transform', `rotate(${-135 + 270 * c.props.position} 24 19)`);
    },
    stamp(ctx, c) {
      const R = c.props.resistance, p = c.props.position;
      ctx.G(ctx.n(c, 'a'), ctx.n(c, 'w'), 1 / Math.max(1, R * p));
      ctx.G(ctx.n(c, 'w'), ctx.n(c, 'b'), 1 / Math.max(1, R * (1 - p)));
    },
    measure(ctx, c) { return { v: ctx.v(c, 'w') - ctx.v(c, 'b'), vab: ctx.v(c, 'a') - ctx.v(c, 'b') }; },
    props: [
      { key: 'position', label: 'Mövqe', type: 'range', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%' },
      { key: 'resistance', label: 'Müqavimət', type: 'select', options: [[1000, '1 kΩ'], [10000, '10 kΩ'], [50000, '50 kΩ'], [100000, '100 kΩ']] },
    ],
    hint: 'Simulyasiya zamanı üzərində mouse təkərini fırladın.',
    wheel: { key: 'position', step: 0.03, min: 0, max: 1 },
  },

  ldr: {
    name: 'İşıq sensoru', desc: 'İşığa həssas', prefix: 'LDR', icon: ICONS.sun,
    w: 36, h: 44,
    pins: [{ name: 'a', x: 6, y: 40, label: 'Uc 1' }, { name: 'b', x: 30, y: 40, label: 'Uc 2' }],
    defaults: () => ({ light: 60 }),
    render(c) {
      return `${leg(6, 26, 6, 40)}${leg(30, 26, 30, 40)}
        <g class="interactive"><circle cx="18" cy="16" r="14" fill="#e8d6a8" stroke="#a8946a"/>
        <path d="M9 10 H27 V13 H9 V16 H27 V19 H9 V22 H25" stroke="#b5452c" stroke-width="1.6" fill="none"/></g>
        <circle class="ldr-sun" cx="31" cy="3" r="4" fill="#ffd54a" opacity="${0.15 + c.props.light / 120}"/>`;
    },
    update(c, el) { el.querySelector('.ldr-sun').setAttribute('opacity', (0.15 + c.props.light / 120).toFixed(2)); },
    resistance: (c) => 1000 * Math.pow(100, 1 - c.props.light / 100),
    stamp(ctx, c) { ctx.G(ctx.n(c, 'a'), ctx.n(c, 'b'), 1 / DEFS.ldr.resistance(c)); },
    measure(ctx, c) {
      const v = ctx.v(c, 'a') - ctx.v(c, 'b');
      const R = DEFS.ldr.resistance(c);
      return { v, i: v / R, r: R };
    },
    props: [{ key: 'light', label: 'İşıq səviyyəsi', type: 'range', min: 0, max: 100, step: 1, fmt: v => v + '%' }],
    hint: 'İşıq çox olduqca müqavimət azalır (1 kΩ – 100 kΩ).',
    wheel: { key: 'light', step: 4, min: 0, max: 100 },
  },

  buzzer: {
    name: 'Buzzer', desc: 'Səs siqnalı', prefix: 'BZ', icon: ICONS.speaker,
    w: 40, h: 46,
    pins: [{ name: 'plus', x: 8, y: 42, label: 'Müsbət (+)' }, { name: 'minus', x: 32, y: 42, label: 'Mənfi (−)' }],
    defaults: () => ({}),
    render() {
      return `${leg(8, 30, 8, 42)}${leg(32, 30, 32, 42)}
        <circle cx="20" cy="18" r="16" fill="#1a1c20" stroke="#000"/><circle cx="20" cy="18" r="4" fill="#000" stroke="#333"/>
        <text x="7" y="9" font-size="8" fill="#e5e7eb" font-weight="700">+</text>
        <g class="bz-waves" visibility="hidden" stroke="#facc15" stroke-width="1.5" fill="none"><path d="M38 8 a10 10 0 0 1 0 20"/><path d="M42 4 a14 14 0 0 1 0 28"/></g>`;
    },
    update(c, el) { el.querySelector('.bz-waves').setAttribute('visibility', c._m && c._m.v > 1.5 ? 'visible' : 'hidden'); },
    stamp(ctx, c) { ctx.G(ctx.n(c, 'plus'), ctx.n(c, 'minus'), 1 / 150); },
    measure(ctx, c) {
      const v = ctx.v(c, 'plus') - ctx.v(c, 'minus');
      return { v, i: v / 150 };
    },
  },

  motor: {
    name: 'DC mühərrik', desc: 'Fırlanan motor', prefix: 'M', icon: ICONS.fan,
    w: 50, h: 56,
    pins: [{ name: 'a', x: 13, y: 52, label: 'Uc 1' }, { name: 'b', x: 37, y: 52, label: 'Uc 2' }],
    defaults: () => ({}),
    render() {
      return `${leg(13, 40, 13, 52)}${leg(37, 40, 37, 52)}
        <circle cx="25" cy="22" r="19" fill="#b9c0c8" stroke="#6b737c" stroke-width="1.5"/>
        <circle cx="25" cy="22" r="13" fill="#8a929b"/>
        <g class="rotor"><path d="M25 22 L25 6 Q31 12 25 22 M25 22 L39 30 Q31 31 25 22 M25 22 L11 30 Q14 23 25 22" fill="#e07b39" stroke="#9a4f1f"/></g>
        <circle cx="25" cy="22" r="3" fill="#333"/>`;
    },
    update(c, el, sim) {
      const v = c._m ? c._m.v : 0;
      c._angle = ((c._angle || 0) + v * 6) % 360;
      el.querySelector('.rotor').setAttribute('transform', `rotate(${c._angle.toFixed(1)} 25 22)`);
    },
    stamp(ctx, c) { ctx.G(ctx.n(c, 'a'), ctx.n(c, 'b'), 1 / 30); },
    measure(ctx, c) {
      const v = ctx.v(c, 'a') - ctx.v(c, 'b');
      return { v, i: v / 30, p: v * v / 30 };
    },
  },

  voltmeter: {
    name: 'Voltmetr', desc: 'Gərginliyi ölçür', prefix: 'VM', icon: ICONS.gauge,
    w: 72, h: 64,
    pins: [{ name: 'plus', x: 24, y: 60, label: 'Qırmızı zond (+)' }, { name: 'minus', x: 48, y: 60, label: 'Qara zond (−)' }],
    defaults: () => ({}),
    render() {
      return `<line x1="24" y1="46" x2="24" y2="60" stroke="#e5484d" stroke-width="2.5"/><line x1="48" y1="46" x2="48" y2="60" stroke="#222" stroke-width="2.5"/>
        <rect x="2" y="2" width="68" height="46" rx="6" fill="#f5c518" stroke="#b38f0d"/>
        <rect x="8" y="8" width="56" height="22" rx="2" fill="#a9c29b" stroke="#6f8463"/>
        <text class="vm-text" x="60" y="24" text-anchor="end" font-size="13" font-family="JetBrains Mono, monospace" font-weight="700" fill="#1f2a1a">-.--</text>
        <text x="36" y="42" text-anchor="middle" font-size="8" font-weight="700" fill="#5a4700">VOLTMETR</text>`;
    },
    update(c, el, sim) {
      el.querySelector('.vm-text').textContent = sim.running && c._m ? c._m.v.toFixed(2) + 'V' : '-.--';
    },
    stamp(ctx, c) { ctx.G(ctx.n(c, 'plus'), ctx.n(c, 'minus'), 1e-7); },
    measure(ctx, c) { return { v: ctx.v(c, 'plus') - ctx.v(c, 'minus') }; },
  },
};

export const CATALOG = ['arduino', 'breadboard', 'led', 'resistor', 'battery', 'button', 'switch', 'pot', 'ldr', 'buzzer', 'motor', 'voltmeter'];

// pin xəritələri
for (const d of Object.values(DEFS)) {
  d.pinMap = {};
  for (const p of d.pins) d.pinMap[p.name] = p;
}

/** Komponentin pininin dünya (workspace) koordinatı. */
export function pinWorld(c, pinName) {
  const d = DEFS[c.type];
  const p = d.pinMap[pinName];
  if (!p) return { x: c.x, y: c.y };
  return localToWorld(c, p.x, p.y);
}

export function localToWorld(c, lx, ly) {
  const d = DEFS[c.type];
  const cx = d.w / 2, cy = d.h / 2;
  const a = ((c.rot || 0) * Math.PI) / 180;
  const cos = Math.round(Math.cos(a)), sin = Math.round(Math.sin(a));
  const dx = lx - cx, dy = ly - cy;
  return { x: c.x + cx + dx * cos - dy * sin, y: c.y + cy + dx * sin + dy * cos };
}
