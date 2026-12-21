import { useId, useState } from 'react';
import './infsight-demo.css';

// ILLUSTRATIVE DATA. Angka contoh, bukan data BRI. Lihat docs/03-data-sensitif.md.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PORTFOLIOS = {
  CAPEX: {
    actual: [4, 9, 15, 21, 28, 35, 41, 47, 52, 58, 66, 78],
    plan: [5, 10, 15, 22, 30, 38, 46, 55, 64, 74, 86, 100],
  },
  OPEX: {
    actual: [8, 16, 24, 31, 39, 47, 55, 63, 71, 79, 88, 96],
    plan: [8, 17, 25, 33, 42, 50, 58, 67, 75, 83, 92, 100],
  },
  Satellite: {
    actual: [0, 3, 8, 15, 22, 28, 30, 36, 45, 55, 66, 74],
    plan: [0, 5, 10, 18, 26, 34, 42, 52, 62, 74, 86, 100],
  },
} as const;

type Key = keyof typeof PORTFOLIOS;
const KEYS = Object.keys(PORTFOLIOS) as Key[];

const W = 640;
const H = 260;
const PAD = { l: 36, r: 8, t: 12, b: 28 };
const iw = W - PAD.l - PAD.r;
const ih = H - PAD.t - PAD.b;
const slot = iw / 12;
const y = (v: number) => PAD.t + ih - (v / 100) * ih;

export default function InfsightDemo() {
  const [key, setKey] = useState<Key>('CAPEX');
  const base = useId();
  const { actual, plan } = PORTFOLIOS[key];
  const gap = plan[11] - actual[11];
  const behindMonth = actual.findIndex((a, i) => plan[i] - a >= 10);

  const planPath = plan
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${PAD.l + i * slot} ${y(p)} H${PAD.l + (i + 1) * slot}`)
    .join(' ');

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === 'ArrowRight') next = (i + 1) % KEYS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + KEYS.length) % KEYS.length;
    else return;
    e.preventDefault();
    setKey(KEYS[next]);
    document.getElementById(`${base}-tab-${KEYS[next]}`)?.focus();
  };

  return (
    <figure className="demo">
      <div className="demo-head">
        <figcaption>
          <span className="demo-q">How much of the yearly plan has each portfolio spent?</span>
          <span className="demo-note">Illustrative data. Real BRI figures stay inside BRI.</span>
        </figcaption>
        <div className="demo-tabs" role="tablist" aria-label="Budget portfolio">
          {KEYS.map((k, i) => (
            <button
              key={k}
              id={`${base}-tab-${k}`}
              role="tab"
              type="button"
              aria-selected={k === key}
              aria-controls={`${base}-panel`}
              tabIndex={k === key ? 0 : -1}
              onClick={() => setKey(k)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${key}`} className="demo-panel">
        <p className="demo-read" aria-live="polite">
          <strong>{actual[11]}%</strong> of plan realized by December,{' '}
          {gap > 0 ? `${gap} points short.` : 'on plan.'}
          {behindMonth >= 0 && gap > 0 ? ` The gap opened in ${MONTHS[behindMonth]}.` : ''}
        </p>

        <svg viewBox={`0 0 ${W} ${H}`} className="demo-chart" role="img" aria-label={`${key} realization by month against plan, illustrative`}>
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="grid" />
              <text x={PAD.l - 8} y={y(v) + 4} className="axis" textAnchor="end">{v}</text>
            </g>
          ))}
          {actual.map((a, i) => (
            <rect
              key={i}
              className={plan[i] - a >= 10 ? 'bar is-behind' : 'bar'}
              x={PAD.l + i * slot + slot * 0.18}
              width={slot * 0.64}
              y={y(a)}
              height={Math.max(0, y(0) - y(a))}
              rx={3}
            />
          ))}
          <path d={planPath} className="plan" />
          {MONTHS.map((m, i) => (
            <text key={m} x={PAD.l + i * slot + slot / 2} y={H - 8} className="axis" textAnchor="middle">
              {m}
            </text>
          ))}
        </svg>

        <div className="demo-legend" aria-hidden="true">
          <span className="lg-bar">Realized, % of yearly plan</span>
          <span className="lg-behind">10+ points behind plan</span>
          <span className="lg-plan">Plan</span>
        </div>

        <div className="visually-hidden">
        <table>
          <caption>{key} budget realization by month, illustrative data</caption>
          <thead>
            <tr><th scope="col">Month</th><th scope="col">Realized %</th><th scope="col">Plan %</th></tr>
          </thead>
          <tbody>
            {MONTHS.map((m, i) => (
              <tr key={m}><th scope="row">{m}</th><td>{actual[i]}</td><td>{plan[i]}</td></tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </figure>
  );
}
