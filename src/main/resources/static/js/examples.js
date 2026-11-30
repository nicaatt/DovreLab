// Hazır nümunə layihələr
import { bbX, bbY } from './components.js';
import { makeBlock } from './blocks.js';

const C = (id, type, x, y, props = {}, rot = 0) => ({ id, type, x, y, rot, props });
let wn = 0;
const W = (a, b, color) => {
  const [ac, ap] = a.split('.'), [bc, bp] = b.split('.');
  return { id: 'W' + (++wn), a: { c: ac, p: ap }, b: { c: bc, p: bp }, color };
};
const ORANGE = '#e07b39', RED = '#e5484d', GND = '#4b5563', BLUE = '#3b82f6', GREEN = '#22c55e', YELLOW = '#eab308';

const EMPTY_CODE = `void setup() {
  // Bu layihədə Arduino yoxdur — dövrə kodsuz işləyir
}

void loop() {
}
`;

export const EXAMPLES = [
  {
    key: 'blink', title: 'Yanıb-sönən LED', level: 'Başlanğıc',
    desc: 'Arduino 13-cü pinə qoşulmuş LED hər 0.5 saniyədən bir yanıb sönür.',
    build: () => ({
      name: 'Yanıb-sönən LED',
      components: [C('U1', 'arduino', 60, 220), C('R1', 'resistor', 260, 120, { resistance: 220 }), C('L1', 'led', 360, 80, { color: 'red' })],
      wires: [W('U1.D13', 'R1.a', ORANGE), W('R1.b', 'L1.anode', ORANGE), W('L1.cathode', 'U1.GND1', GND)],
      code: `// Yanıb-sönən LED (Blink)
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
`,
      blocks: {
        setup: [],
        loop: [makeBlock('dwrite', { pin: 13, val: 'HIGH' }), makeBlock('delay', { ms: 500 }), makeBlock('dwrite', { pin: 13, val: 'LOW' }), makeBlock('delay', { ms: 500 })],
      },
    }),
  },
  {
    key: 'button', title: 'Düymə ilə LED', level: 'Başlanğıc',
    desc: 'Düyməyə basanda LED yanır. Daxili pull-up rezistorundan istifadə olunur.',
    build: () => ({
      name: 'Düymə ilə LED',
      components: [C('U1', 'arduino', 60, 240), C('BTN1', 'button', 380, 150), C('R1', 'resistor', 250, 90, { resistance: 220 }), C('L1', 'led', 350, 50, { color: 'green' })],
      wires: [W('BTN1.a', 'U1.D2', BLUE), W('BTN1.b', 'U1.GND1', GND), W('U1.D13', 'R1.a', ORANGE), W('R1.b', 'L1.anode', ORANGE), W('L1.cathode', 'U1.GND1', GND)],
      code: `// Düymə basılanda LED yanır
const int buttonPin = 2;
const int ledPin = 13;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(buttonPin) == LOW) {
    digitalWrite(ledPin, HIGH);
  } else {
    digitalWrite(ledPin, LOW);
  }
}
`,
      blocks: {
        setup: [makeBlock('pinmode', { pin: 2, mode: 'INPUT_PULLUP' })],
        loop: [Object.assign(makeBlock('if_d', { pin: 2, val: 'LOW' }), {
          body: [makeBlock('dwrite', { pin: 13, val: 'HIGH' })],
          else: [makeBlock('dwrite', { pin: 13, val: 'LOW' })],
        })],
      },
    }),
  },
  {
    key: 'pot', title: 'Potensiometr ilə parlaqlıq', level: 'Orta',
    desc: 'A0 pinindən oxunan gərginlik PWM ilə LED-in parlaqlığını idarə edir.',
    build: () => ({
      name: 'Potensiometr ilə parlaqlıq',
      components: [C('U1', 'arduino', 60, 240), C('RV1', 'pot', 420, 300, { resistance: 10000, position: 0.5 }), C('R1', 'resistor', 250, 100, { resistance: 220 }), C('L1', 'led', 350, 60, { color: 'yellow' })],
      wires: [W('RV1.a', 'U1.5V', RED), W('RV1.b', 'U1.GND3', GND), W('RV1.w', 'U1.A0', BLUE), W('U1.D9', 'R1.a', ORANGE), W('R1.b', 'L1.anode', ORANGE), W('L1.cathode', 'U1.GND1', GND)],
      code: `// Potensiometr → LED parlaqlığı (PWM)
void setup() {
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int value = analogRead(A0);          // 0..1023
  int brightness = map(value, 0, 1023, 0, 255);
  analogWrite(9, brightness);
  Serial.print("A0 = ");
  Serial.print(value);
  Serial.print("  gərginlik = ");
  Serial.println(value * 5.0 / 1023.0);
  delay(200);
}
`,
      blocks: { setup: [], loop: [makeBlock('a2pwm', { ch: 0, pin: 9 }), makeBlock('serial_a', { ch: 0 }), makeBlock('delay', { ms: 200 })] },
    }),
  },
  {
    key: 'battery', title: 'Batareya + LED (kodsuz)', level: 'Başlanğıc',
    desc: 'Sadə dövrə: 9V batareya, 470Ω rezistor və LED. Voltmetr LED üzərindəki gərginliyi göstərir.',
    build: () => ({
      name: 'Batareya + LED',
      components: [C('B1', 'battery', 120, 200, { voltage: 9 }), C('R1', 'resistor', 240, 120, { resistance: 470 }), C('L1', 'led', 360, 90, { color: 'blue' }), C('VM1', 'voltmeter', 440, 220)],
      wires: [W('B1.plus', 'R1.a', RED), W('R1.b', 'L1.anode', ORANGE), W('L1.cathode', 'B1.minus', GND), W('VM1.plus', 'L1.anode', RED), W('VM1.minus', 'L1.cathode', GND)],
      code: EMPTY_CODE,
      blocks: { setup: [], loop: [] },
    }),
  },
  {
    key: 'traffic', title: 'Svetofor (breadboard)', level: 'Orta',
    desc: 'Breadboard üzərində 3 LED: qırmızı → yaşıl → sarı ardıcıllığı.',
    build: () => {
      const BX = 380, BY = 230;
      const comps = [C('U1', 'arduino', 40, 250), C('BB1', 'breadboard', BX, BY)];
      const wires = [W('U1.GND1', 'BB1.tn1', GND)];
      const cfg = [['red', 12, RED], ['yellow', 11, YELLOW], ['green', 10, GREEN]];
      cfg.forEach(([color, pin, wc], k) => {
        const c = 2 + 8 * k;
        comps.push(C('L' + (k + 1), 'led', BX + bbX(c) - 9, BY + bbY('a') - 48, { color }));
        comps.push(C('R' + (k + 1), 'resistor', BX + bbX(c + 1) - 6, BY + bbY('c') - 8, { resistance: 220 }));
        wires.push(W('BB1.e' + (c + 1), 'BB1.tn' + c, GND));
        wires.push(W('U1.D' + pin, 'BB1.e' + (c + 6), wc));
      });
      return {
        name: 'Svetofor',
        components: comps, wires,
        code: `// Svetofor: qırmızı → yaşıl → sarı
const int RED_PIN = 12;
const int YELLOW_PIN = 11;
const int GREEN_PIN = 10;

void setup() {
  pinMode(RED_PIN, OUTPUT);
  pinMode(YELLOW_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
}

void light(int pin, int ms) {
  digitalWrite(pin, HIGH);
  delay(ms);
  digitalWrite(pin, LOW);
}

void loop() {
  light(RED_PIN, 2000);
  light(GREEN_PIN, 2000);
  for (int i = 0; i < 3; i++) {
    light(YELLOW_PIN, 300);
    delay(300);
  }
}
`,
        blocks: { setup: [], loop: [] },
      };
    },
  },
  {
    key: 'night', title: 'Gecə lampası (işıq sensoru)', level: 'Orta',
    desc: 'İşıq azalanda LED avtomatik yanır. İşıq səviyyəsini sensorun xassələrindən dəyişin.',
    build: () => ({
      name: 'Gecə lampası',
      components: [C('U1', 'arduino', 60, 250), C('LDR1', 'ldr', 400, 170, { light: 60 }), C('R2', 'resistor', 470, 290, { resistance: 10000 }),
        C('R1', 'resistor', 250, 110, { resistance: 220 }), C('L1', 'led', 350, 70, { color: 'white' })],
      wires: [W('LDR1.a', 'U1.5V', RED), W('LDR1.b', 'U1.A0', BLUE), W('LDR1.b', 'R2.a', BLUE), W('R2.b', 'U1.GND3', GND),
        W('U1.D13', 'R1.a', ORANGE), W('R1.b', 'L1.anode', ORANGE), W('L1.cathode', 'U1.GND1', GND)],
      code: `// Qaranlıqda LED yanır
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(A0);
  Serial.print("İşıq: ");
  Serial.println(light);
  if (light < 400) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(250);
}
`,
      blocks: {
        setup: [],
        loop: [makeBlock('serial_a', { ch: 0 }), Object.assign(makeBlock('if_a', { ch: 0, op: '<', val: 400 }), {
          body: [makeBlock('dwrite', { pin: 13, val: 'HIGH' })], else: [makeBlock('dwrite', { pin: 13, val: 'LOW' })],
        }), makeBlock('delay', { ms: 250 })],
      },
    }),
  },
  {
    key: 'melody', title: 'Melodiya (buzzer)', level: 'Orta',
    desc: 'tone() funksiyası ilə 8 notdan ibarət qamma çalınır.',
    build: () => ({
      name: 'Melodiya',
      components: [C('U1', 'arduino', 60, 220), C('BZ1', 'buzzer', 330, 100)],
      wires: [W('BZ1.plus', 'U1.D8', ORANGE), W('BZ1.minus', 'U1.GND1', GND)],
      code: `// Do-re-mi qamması
int melody[] = {262, 294, 330, 349, 392, 440, 494, 523};

void setup() {
}

void loop() {
  for (int i = 0; i < 8; i++) {
    tone(8, melody[i], 250);
    delay(300);
  }
  noTone(8);
  delay(1000);
}
`,
      blocks: { setup: [], loop: [] },
    }),
  },
  {
    key: 'motor', title: 'Açar ilə mühərrik (kodsuz)', level: 'Başlanğıc',
    desc: 'Açarı çevirin — mühərrik fırlanır. Voltmetr mühərrik üzərindəki gərginliyi göstərir.',
    build: () => ({
      name: 'Açar ilə mühərrik',
      components: [C('B1', 'battery', 100, 180, { voltage: 9 }), C('SW1', 'switch', 220, 90, { on: false }), C('M1', 'motor', 360, 160), C('VM1', 'voltmeter', 460, 150)],
      wires: [W('B1.plus', 'SW1.a', RED), W('SW1.b', 'M1.a', ORANGE), W('M1.b', 'B1.minus', GND), W('VM1.plus', 'M1.a', RED), W('VM1.minus', 'M1.b', GND)],
      code: EMPTY_CODE,
      blocks: { setup: [], loop: [] },
    }),
  },
];
