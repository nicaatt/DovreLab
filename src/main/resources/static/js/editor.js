// Sadə kod redaktoru: sintaksis rəngləmə + sətir nömrələri
const KW = new Set(['void', 'int', 'long', 'unsigned', 'float', 'double', 'bool', 'boolean', 'byte', 'char', 'String', 'const',
  'if', 'else', 'for', 'while', 'do', 'return', 'switch', 'case', 'break', 'continue', 'default', 'static', 'word', 'short']);
const CONST = new Set(['HIGH', 'LOW', 'INPUT', 'OUTPUT', 'INPUT_PULLUP', 'LED_BUILTIN', 'true', 'false', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5']);
const FN = new Set(['pinMode', 'digitalWrite', 'digitalRead', 'analogRead', 'analogWrite', 'delay', 'delayMicroseconds', 'millis',
  'micros', 'map', 'constrain', 'random', 'tone', 'noTone', 'Serial', 'setup', 'loop', 'abs', 'min', 'max']);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function highlight(code) {
  const re = /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(#\s*\w+)|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)\b/gm;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const t = esc(m[0]);
    if (m[1]) out += `<span class="t-com">${t}</span>`;
    else if (m[2]) out += `<span class="t-str">${t}</span>`;
    else if (m[3]) out += `<span class="t-pre">${t}</span>`;
    else if (m[4]) out += `<span class="t-num">${t}</span>`;
    else if (KW.has(m[5])) out += `<span class="t-kw">${t}</span>`;
    else if (CONST.has(m[5])) out += `<span class="t-const">${t}</span>`;
    else if (FN.has(m[5])) out += `<span class="t-fn">${t}</span>`;
    else out += t;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last)) + '\n';
}

export class CodeEditor {
  constructor(root, onChange) {
    this.onChange = onChange;
    root.classList.add('ce');
    root.innerHTML = `<div class="ce-gutter"></div><div class="ce-main"><pre class="ce-hl" aria-hidden="true"></pre><textarea class="ce-input" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div>`;
    this.gutter = root.querySelector('.ce-gutter');
    this.hl = root.querySelector('.ce-hl');
    this.ta = root.querySelector('.ce-input');
    this.ta.addEventListener('input', () => { this.refresh(); this.onChange && this.onChange(); });
    this.ta.addEventListener('scroll', () => this.syncScroll());
    this.ta.addEventListener('keydown', (e) => this.onKey(e));
  }

  get value() { return this.ta.value; }
  set value(v) { this.ta.value = v; this.refresh(); }

  refresh() {
    this.hl.innerHTML = highlight(this.ta.value);
    const lines = this.ta.value.split('\n').length;
    let g = '';
    for (let i = 1; i <= lines; i++) g += i + '\n';
    this.gutter.textContent = g;
    this.syncScroll();
  }

  syncScroll() {
    this.hl.scrollTop = this.ta.scrollTop;
    this.hl.scrollLeft = this.ta.scrollLeft;
    this.gutter.scrollTop = this.ta.scrollTop;
  }

  insert(text) {
    const ta = this.ta;
    ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
    this.refresh();
    this.onChange && this.onChange();
  }

  onKey(e) {
    const ta = this.ta;
    if (e.key === 'Tab') {
      e.preventDefault();
      this.insert('  ');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      let indent = line.match(/^\s*/)[0];
      if (/\{\s*$/.test(line)) indent += '  ';
      this.insert('\n' + indent);
    } else if (e.key === '}') {
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      if (/^\s+$/.test(line) && line.length >= 2) {
        e.preventDefault();
        ta.setRangeText('', ta.selectionStart - 2, ta.selectionStart, 'end');
        this.insert('}');
      }
    }
  }
}
