// Real vaxt gərginlik qrafiki
export class Graph {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.span = 10000;
    this.data = [];
    this.unit = 'V';
  }

  reset() { this.data = []; this.draw(); }

  push(t, v) {
    this.data.push([t, v]);
    while (this.data.length && t - this.data[0][0] > this.span) this.data.shift();
  }

  draw() {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    }
    const g = this.ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const L = 38, R = 8, T = 10, B = 22;
    const pw = W - L - R, ph = H - T - B;

    let vmin = 0, vmax = 5;
    for (const [, v] of this.data) { if (v > vmax) vmax = v; if (v < vmin) vmin = v; }
    vmax = Math.ceil(vmax * 1.1 * 10) / 10;
    if (vmin < 0) vmin = Math.floor(vmin * 1.1 * 10) / 10;

    g.font = '10px JetBrains Mono, monospace';
    g.strokeStyle = '#1f2833'; g.fillStyle = '#6b7785'; g.lineWidth = 1;
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const v = vmin + ((vmax - vmin) * i) / steps;
      const y = T + ph - (ph * i) / steps;
      g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke();
      g.textAlign = 'right'; g.fillText(v.toFixed(1), L - 5, y + 3);
    }
    for (let s = 0; s <= 10; s += 2) {
      const x = L + pw - (pw * s) / 10;
      g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + ph); g.stroke();
      g.textAlign = 'center'; g.fillText(s === 0 ? 'indi' : `-${s}s`, x, H - 6);
    }
    if (!this.data.length) {
      g.fillStyle = '#56616e'; g.textAlign = 'center';
      g.fillText('Simulyasiyanı başladın', L + pw / 2, T + ph / 2);
      return;
    }
    const now = this.data[this.data.length - 1][0];
    g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.beginPath();
    this.data.forEach(([t, v], i) => {
      const x = L + pw - (pw * (now - t)) / this.span;
      const y = T + ph - (ph * (v - vmin)) / (vmax - vmin || 1);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    });
    g.stroke();
  }
}
