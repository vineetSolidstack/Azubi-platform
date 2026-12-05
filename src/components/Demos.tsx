'use client';
// Interactive animations for the theory lessons. Each demo is a small simulation the learner can
// play with: change a value, see what happens. A theory section refers to a demo by its id.
import { useEffect, useRef, useState } from 'react';
import { FbType, runFb, Value } from '@/engine/plc';
import { useT } from '@/lib/progress';

type T = (x: { de: string; en: string }) => string;

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A phase that grows with `speed` units per second. Stands still when the user prefers reduced motion. */
function usePhase(speed: number): number {
  const [phase, setPhase] = useState(0);
  const ref = useRef({ phase: 0, speed, last: 0 });
  ref.current.speed = speed;
  useEffect(() => {
    if (reducedMotion()) return;
    let id = 0;
    const loop = (now: number) => {
      const s = ref.current;
      const dt = s.last ? Math.min((now - s.last) / 1000, 0.1) : 0;
      s.last = now;
      s.phase += s.speed * dt;
      setPhase(s.phase);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  return phase;
}

function Slider({ label, value, set, min, max, step = 1, unit }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step?: number; unit: string }) {
  return (
    <label className="slider">
      <span>
        {label}: <b>{value} {unit}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(parseFloat(e.target.value))} />
    </label>
  );
}
const fmt = (v: number, d: number, lang: string) => (lang === 'de' ? v.toFixed(d).replace('.', ',') : v.toFixed(d));

// ------------------------------------------------------------------ Ohm's law
function OhmDemo() {
  const { lang, t } = useT();
  const [u, setU] = useState(12);
  const [r, setR] = useState(48);
  const i = u / r;
  const phase = usePhase(i * 260);
  // electrons travel around the rectangle (40,30)-(300,150)
  const L = 760;
  const at = (d: number): [number, number] => {
    const p = ((d % L) + L) % L;
    if (p < 260) return [40 + p, 30];
    if (p < 380) return [300, 30 + (p - 260)];
    if (p < 640) return [300 - (p - 380), 150];
    return [40, 150 - (p - 640)];
  };
  return (
    <>
      <svg viewBox="0 0 340 180" className="demo-svg">
        <rect x="40" y="30" width="260" height="120" rx="6" className="d-wire" />
        {Array.from({ length: 16 }, (_, k) => {
          const [x, y] = at(phase + (k * L) / 16);
          return <circle key={k} cx={x} cy={y} r="4.5" className="d-dot" />;
        })}
        <rect x="26" y="66" width="28" height="48" rx="4" className="d-part" />
        <text x="40" y="95" textAnchor="middle" className="d-txt">{u} V</text>
        <rect x="284" y="60" width="32" height="60" rx="4" className="d-part warm" style={{ opacity: 0.55 + Math.min(u * i, 30) / 66 }} />
        <text x="300" y="95" textAnchor="middle" className="d-txt">R</text>
      </svg>
      <div className="demo-controls">
        <Slider label={t({ de: 'Spannung U', en: 'Voltage U' })} value={u} set={setU} min={1} max={24} unit="V" />
        <Slider label={t({ de: 'Widerstand R', en: 'Resistance R' })} value={r} set={setR} min={10} max={200} step={2} unit="Ω" />
      </div>
      <p className="demo-out">
        I = U / R = {u} V / {r} Ω = <b>{fmt(i, 3, lang)} A</b> · P = U · I = <b>{fmt(u * i, 2, lang)} W</b>
      </p>
      <p className="muted small">{t({ de: 'Die Punkte zeigen den Strom: Je schneller sie laufen, desto größer ist I. Mehr Spannung macht sie schneller, mehr Widerstand bremst sie.', en: 'The dots show the current: the faster they run, the larger I is. More voltage makes them faster, more resistance slows them down.' })}</p>
    </>
  );
}

// ---------------------------------------------------------------- logic gates
const GATES: Record<string, (a: boolean, b: boolean) => boolean> = {
  AND: (a, b) => a && b,
  OR: (a, b) => a || b,
  XOR: (a, b) => a !== b,
  NAND: (a, b) => !(a && b),
  NOR: (a, b) => !(a || b),
};
function LogicDemo() {
  const { t } = useT();
  const [gate, setGate] = useState('AND');
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const y = GATES[gate](a, b);
  return (
    <>
      <div className="seg">
        {Object.keys(GATES).map((g) => (
          <button key={g} className={g === gate ? 'on' : ''} onClick={() => setGate(g)}>
            {g}
          </button>
        ))}
      </div>
      <div className="logic-row">
        <div className="logic-in">
          <button className={a ? 'bit on' : 'bit'} aria-pressed={a} onClick={() => setA(!a)}>A = {a ? 1 : 0}</button>
          <button className={b ? 'bit on' : 'bit'} aria-pressed={b} onClick={() => setB(!b)}>B = {b ? 1 : 0}</button>
        </div>
        <div className="gate-box">{gate}</div>
        <div className={y ? 'lamp yellow on' : 'lamp yellow'} />
        <b>Y = {y ? 1 : 0}</b>
      </div>
      <table className="truth">
        <thead>
          <tr><th>A</th><th>B</th><th>Y</th></tr>
        </thead>
        <tbody>
          {[[false, false], [false, true], [true, false], [true, true]].map(([x, z], k) => (
            <tr key={k} className={x === a && z === b ? 'cur' : ''}>
              <td>{x ? 1 : 0}</td><td>{z ? 1 : 0}</td><td>{GATES[gate](x, z) ? 1 : 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">{t({ de: 'Klicke auf A und B. Die markierte Zeile der Wahrheitstabelle ist die Kombination, die gerade anliegt.', en: 'Click A and B. The highlighted row of the truth table is the combination that is applied right now.' })}</p>
    </>
  );
}

// ----------------------------------------------------------------- PLC cycle
function CycleDemo() {
  const { t } = useT();
  const [s, setS] = useState({ step: 0, button: false, pae: false, paa: false, out: false });
  useEffect(() => {
    const id = setInterval(
      () =>
        setS((x) => {
          const step = (x.step + 1) % 3;
          if (step === 0) return { ...x, step, pae: x.button };
          if (step === 1) return { ...x, step, paa: x.pae };
          return { ...x, step, out: x.paa };
        }),
      1100,
    );
    return () => clearInterval(id);
  }, []);
  const steps = [
    { de: '1. Eingänge lesen', en: '1. Read inputs', v: `S1 → ${s.pae ? 1 : 0}` },
    { de: '2. Programm bearbeiten', en: '2. Run program', v: `Q1 := S1 → ${s.paa ? 1 : 0}` },
    { de: '3. Ausgänge schreiben', en: '3. Write outputs', v: `Q1 → ${s.out ? 1 : 0}` },
  ];
  return (
    <>
      <div className="cycle">
        <button className={s.button ? 'bit on' : 'bit'} aria-pressed={s.button} onClick={() => setS((x) => ({ ...x, button: !x.button }))}>
          {t({ de: 'Taster S1', en: 'Button S1' })} = {s.button ? 1 : 0}
        </button>
        {steps.map((st, k) => (
          <div key={k} className={s.step === k ? 'cycle-step on' : 'cycle-step'}>
            <b>{t(st)}</b>
            <code>{st.v}</code>
          </div>
        ))}
        <div className="cycle-out">
          <div className={s.out ? 'lamp green on' : 'lamp green'} />
          <b>Q1</b>
        </div>
      </div>
      <p className="muted small">{t({ de: 'Der Zyklus läuft hier in Zeitlupe. Schalte S1 um und beobachte: Die Lampe reagiert erst, wenn Schritt 3 erreicht ist. Eine echte SPS schafft das viele Male pro Sekunde.', en: 'The cycle runs in slow motion here. Switch S1 and watch: the lamp only reacts when step 3 is reached. A real PLC does this many times per second.' })}</p>
    </>
  );
}

// -------------------------------------------------------------------- timers
function TimerDemo() {
  const { lang, t } = useT();
  const [type, setType] = useState<FbType>('TON');
  const [, redraw] = useState(0);
  const sim = useRef({ inst: {} as Record<string, Value>, pressed: false, hist: [] as { t: number; i: boolean; q: boolean }[], last: 0 });
  useEffect(() => {
    sim.current.inst = { IN: false, PT: 2000, Q: false, ET: 0 };
    sim.current.hist = [];
    let id = 0;
    const loop = (now: number) => {
      const s = sim.current;
      s.inst.IN = s.pressed;
      runFb(type, s.inst, now);
      if (now - s.last > 50) {
        s.last = now;
        s.hist.push({ t: now, i: s.pressed, q: !!s.inst.Q });
        while (s.hist.length && now - s.hist[0].t > 8000) s.hist.shift();
        redraw(now);
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [type]);
  const s = sim.current;
  const now = s.hist.length ? s.hist[s.hist.length - 1].t : 0;
  const line = (key: 'i' | 'q', y0: number) => s.hist.map((h) => `${320 - (now - h.t) / 25},${h[key] ? y0 - 26 : y0}`).join(' ');
  const press = (v: boolean) => () => void (s.pressed = v);
  const info: Record<string, { de: string; en: string }> = {
    TON: { de: 'TON, Einschaltverzögerung: Q kommt erst, wenn IN 2 s lang 1 war.', en: 'TON, on-delay: Q only comes when IN has been 1 for 2 s.' },
    TOF: { de: 'TOF, Ausschaltverzögerung: Q bleibt nach dem Loslassen noch 2 s an.', en: 'TOF, off-delay: Q stays on for 2 s after the release.' },
    TP: { de: 'TP, Impuls: Q ist nach dem Drücken genau 2 s an, egal wie lange du drückst.', en: 'TP, pulse: after the press Q is on for exactly 2 s, no matter how long you press.' },
  };
  return (
    <>
      <div className="seg">
        {(['TON', 'TOF', 'TP'] as FbType[]).map((g) => (
          <button key={g} className={g === type ? 'on' : ''} onClick={() => setType(g)}>
            {g}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 340 130" className="demo-svg">
        <text x="4" y="40" className="d-txt">IN</text>
        <text x="4" y="92" className="d-txt">Q</text>
        <line x1="30" y1="50" x2="320" y2="50" className="d-axis" />
        <line x1="30" y1="102" x2="320" y2="102" className="d-axis" />
        <polyline points={line('i', 50)} className="d-trace" />
        <polyline points={line('q', 102)} className="d-trace q" />
        <rect x="30" y="114" width="290" height="8" rx="4" className="d-axis-bar" />
        <rect x="30" y="114" width={(290 * (s.inst.ET as number || 0)) / 2000} height="8" rx="4" className="d-fill" />
      </svg>
      <div className="demo-controls">
        <button className="btn primary" onPointerDown={press(true)} onPointerUp={press(false)} onPointerLeave={press(false)} onKeyDown={(e) => e.key === ' ' && press(true)()} onKeyUp={press(false)} style={{ touchAction: 'none' }}>
          {t({ de: 'IN: gedrückt halten', en: 'IN: press and hold' })}
        </button>
        <span className="demo-out">
          ET = <b>{fmt(((s.inst.ET as number) || 0) / 1000, 1, lang)} s</b> / 2 s · Q = <b>{s.inst.Q ? 1 : 0}</b>
        </span>
      </div>
      <p className="muted small">{t(info[type])}</p>
    </>
  );
}

// --------------------------------------------------------- 4 to 20 mA signal
function AnalogDemo() {
  const { lang, t } = useT();
  const [h, setH] = useState(2);
  const [broken, setBroken] = useState(false);
  const mA = broken ? 0 : 4 + (h / 5) * 16;
  return (
    <>
      <svg viewBox="0 0 340 170" className="demo-svg">
        <rect x="40" y="20" width="90" height="130" rx="6" className="d-wire" />
        <rect x="42" y={148 - (h / 5) * 126} width="86" height={(h / 5) * 126} rx="4" className="d-water" style={{ transition: 'all .3s' }} />
        <text x="85" y="14" textAnchor="middle" className="d-txt">5 m</text>
        <line x1="130" y1="140" x2="200" y2="140" className={broken ? 'd-wire broken' : 'd-wire'} />
        <rect x="200" y="40" width="26" height="110" rx="5" className="d-axis-bar" />
        <rect x="200" y={150 - (mA / 20) * 110} width="26" height={(mA / 20) * 110} rx="5" className={broken ? 'd-fill bad' : 'd-fill'} style={{ transition: 'all .3s' }} />
        <line x1="194" y1={150 - (4 / 20) * 110} x2="232" y2={150 - (4 / 20) * 110} className="d-axis" />
        <text x="238" y={154 - (4 / 20) * 110} className="d-txt">4 mA</text>
        <text x="238" y="46" className="d-txt">20 mA</text>
      </svg>
      <div className="demo-controls">
        <Slider label={t({ de: 'Füllstand', en: 'Level' })} value={h} set={setH} min={0} max={5} step={0.25} unit="m" />
        <label className="check">
          <input type="checkbox" checked={broken} onChange={(e) => setBroken(e.target.checked)} /> {t({ de: 'Drahtbruch', en: 'Wire break' })}
        </label>
      </div>
      <p className="demo-out">
        I = <b>{fmt(mA, 1, lang)} mA</b>
        {broken ? <span className="bad-text"> · {t({ de: 'Weniger als 4 mA: Die Steuerung erkennt den Fehler.', en: 'Less than 4 mA: the controller detects the fault.' })}</span> : <> = 4 mA + {fmt(h, 2, lang)} m / 5 m · 16 mA</>}
      </p>
      <p className="muted small">{t({ de: 'Ein leerer Tank liefert 4 mA, nicht 0 mA. Deshalb kann die Steuerung einen leeren Tank von einer kaputten Leitung unterscheiden.', en: 'An empty tank delivers 4 mA, not 0 mA. That is why the controller can tell an empty tank from a broken cable.' })}</p>
    </>
  );
}

// ------------------------------------------------------------- piston force
function PistonDemo() {
  const { lang, t } = useT();
  const [p, setP] = useState(6);
  const [d, setD] = useState(50);
  const area = (Math.PI * (d / 10) ** 2) / 4;
  const force = p * 10 * area;
  const phase = usePhase(0.5);
  const pos = (Math.sin(phase * Math.PI * 2 - Math.PI / 2) + 1) / 2;
  const hgt = 24 + d * 0.5;
  const x = 60 + pos * 90;
  return (
    <>
      <svg viewBox="0 0 340 150" className="demo-svg">
        <rect x="50" y={75 - hgt / 2} width="130" height={hgt} rx="5" className="d-wire" />
        <rect x="52" y={77 - hgt / 2} width={x - 52} height={hgt - 4} className="d-air" style={{ opacity: 0.25 + p / 14 }} />
        <rect x={x} y={77 - hgt / 2} width="10" height={hgt - 4} className="d-part" />
        <rect x={x + 10} y="71" width="120" height="8" className="d-rod" />
        <line x1={x + 136} y1="75" x2={x + 136 + Math.min(force / 60, 70)} y2="75" className="d-arrow" markerEnd="url(#arr)" />
        <defs>
          <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0L8 4L0 8z" className="d-arrow-head" />
          </marker>
        </defs>
        <text x="115" y="140" textAnchor="middle" className="d-txt">D = {d} mm</text>
      </svg>
      <div className="demo-controls">
        <Slider label={t({ de: 'Druck pe', en: 'Pressure pe' })} value={p} set={setP} min={1} max={10} step={0.5} unit="bar" />
        <Slider label={t({ de: 'Kolbendurchmesser D', en: 'Piston diameter D' })} value={d} set={setD} min={20} max={100} step={5} unit="mm" />
      </div>
      <p className="demo-out">
        A = {fmt(area, 2, lang)} cm² · F = pe · A = {p * 10} N/cm² · {fmt(area, 2, lang)} cm² = <b>{Math.round(force)} N</b>
      </p>
      <p className="muted small">{t({ de: 'Verdopple den Durchmesser und vergleiche: Die Kraft wird viermal so groß, weil die Fläche mit dem Quadrat des Durchmessers wächst.', en: 'Double the diameter and compare: the force becomes four times as large because the area grows with the square of the diameter.' })}</p>
    </>
  );
}

// -------------------------------------------------- rotating field and slip
function MotorDemo() {
  const { lang, t } = useT();
  const [f, setF] = useState(50);
  const [pp, setPp] = useState(2);
  const [slip, setSlip] = useState(4);
  const ns = (f * 60) / pp;
  const n = ns * (1 - slip / 100);
  const field = usePhase(ns / 3000); // turns per second on screen, slowed down
  const rotor = usePhase(n / 3000);
  const arm = (ph: number, r: number): [number, number] => [170 + Math.cos(ph * 2 * Math.PI) * r, 85 + Math.sin(ph * 2 * Math.PI) * r];
  const [fx, fy] = arm(field, 68);
  const [rx, ry] = arm(rotor, 40);
  return (
    <>
      <svg viewBox="0 0 340 170" className="demo-svg">
        <circle cx="170" cy="85" r="68" className="d-wire" />
        <circle cx={fx} cy={fy} r="9" className="d-field" />
        <circle cx="170" cy="85" r="44" className="d-rotor" />
        <line x1="170" y1="85" x2={rx} y2={ry} className="d-arrow" />
        <circle cx="170" cy="85" r="5" className="d-part" />
        <text x="250" y="30" className="d-txt">{t({ de: 'Drehfeld', en: 'rotating field' })}</text>
        <text x="250" y="150" className="d-txt">{t({ de: 'Läufer', en: 'rotor' })}</text>
      </svg>
      <div className="demo-controls">
        <Slider label={t({ de: 'Frequenz f', en: 'Frequency f' })} value={f} set={setF} min={10} max={60} step={5} unit="Hz" />
        <Slider label={t({ de: 'Polpaare p', en: 'Pole pairs p' })} value={pp} set={setPp} min={1} max={4} unit="" />
        <Slider label={t({ de: 'Schlupf s (Last)', en: 'Slip s (load)' })} value={slip} set={setSlip} min={0} max={10} unit="%" />
      </div>
      <p className="demo-out">
        ns = f · 60 / p = <b>{Math.round(ns)} min⁻¹</b> · n = <b>{fmt(n, 0, lang)} min⁻¹</b>
      </p>
      <p className="muted small">{t({ de: 'Der Punkt außen ist das Drehfeld, der Zeiger innen der Läufer. Bei Schlupf fällt der Läufer langsam hinter das Drehfeld zurück. Die Drehung ist stark verlangsamt dargestellt.', en: 'The dot outside is the rotating field, the pointer inside is the rotor. With slip the rotor slowly falls behind the rotating field. The rotation is shown greatly slowed down.' })}</p>
    </>
  );
}

// ------------------------------------------------------- PT1 step response
function Pt1Demo() {
  const { lang, t } = useT();
  const [tc, setTc] = useState(50);
  const phase = usePhase(60); // simulated seconds per real second
  const time = phase % 330;
  const temp = (s: number) => 20 + 80 * (1 - Math.exp(-s / tc));
  const X = (s: number) => 40 + (s / 300) * 280;
  const Y = (c: number) => 150 - ((c - 20) / 80) * 120;
  const pts = Array.from({ length: 61 }, (_, k) => `${X(k * 5)},${Y(temp(k * 5))}`).join(' ');
  const cur = Math.min(time, 300);
  return (
    <>
      <svg viewBox="0 0 340 175" className="demo-svg">
        <line x1="40" y1="150" x2="325" y2="150" className="d-axis" />
        <line x1="40" y1="150" x2="40" y2="22" className="d-axis" />
        <line x1="40" y1={Y(100)} x2="325" y2={Y(100)} className="d-guide" />
        <line x1={X(tc)} y1="150" x2={X(tc)} y2={Y(temp(tc))} className="d-guide" />
        <line x1="40" y1={Y(temp(tc))} x2={X(tc)} y2={Y(temp(tc))} className="d-guide" />
        <polyline points={pts} className="d-trace q" />
        <circle cx={X(cur)} cy={Y(temp(cur))} r="6" className="d-dot" />
        <text x="6" y={Y(100) + 4} className="d-txt">100°</text>
        <text x="10" y="154" className="d-txt">20°</text>
        <text x={X(tc)} y="166" textAnchor="middle" className="d-txt">T</text>
        <text x="300" y="166" className="d-txt">300 s</text>
      </svg>
      <div className="demo-controls">
        <Slider label={t({ de: 'Zeitkonstante T', en: 'Time constant T' })} value={tc} set={setTc} min={10} max={100} step={5} unit="s" />
      </div>
      <p className="demo-out">
        {t({ de: 'Nach', en: 'After' })} {Math.round(cur)} s: <b>{fmt(temp(cur), 1, lang)} °C</b> · {t({ de: 'nach T', en: 'after T' })} = {tc} s: {fmt(temp(tc), 1, lang)} °C (63 %)
      </p>
      <p className="muted small">{t({ de: 'Die Heizung wird bei 0 s eingeschaltet. Eine kleine Zeitkonstante bedeutet: Die Strecke reagiert schnell. Nach etwa 5 T ist der Endwert erreicht.', en: 'The heating is switched on at 0 s. A small time constant means: the process reacts fast. After about 5 T the final value is reached.' })}</p>
    </>
  );
}

const DEMOS: Record<string, () => React.ReactNode> = { ohm: OhmDemo, logic: LogicDemo, cycle: CycleDemo, timer: TimerDemo, analog: AnalogDemo, piston: PistonDemo, motor: MotorDemo, pt1: Pt1Demo };
export const demoIds = Object.keys(DEMOS);

export function Demo({ id }: { id: string }) {
  const { t } = useT();
  const Comp = DEMOS[id];
  if (!Comp) return null;
  return (
    <div className="demo">
      <p className="demo-title">▶ {t({ de: 'Probier es aus', en: 'Try it out' })}</p>
      <Comp />
    </div>
  );
}
