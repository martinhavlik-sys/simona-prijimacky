/** Jednoduché SVG grafy bez externých knižníc. */
import type { DayStat } from '../lib/stats';

export function Progress({ value, color, lg }: { value: number; color?: string; lg?: boolean }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={`progress ${lg ? 'lg' : ''}`} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

/** Stĺpcový graf úspešnosti po dňoch, výška stĺpca = úspešnosť, číslo nad = počet odpovedí. */
export function DailyChart({ data }: { data: DayStat[] }) {
  if (!data.length) return <p className="muted">Zatiaľ žiadne údaje.</p>;
  const W = 640, H = 200, padL = 46, padB = 28, padT = 16;
  const innerW = W - padL - 8, innerH = H - padB - padT;
  const bw = Math.min(36, innerW / data.length - 6);
  const step = innerW / data.length;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Úspešnosť podľa dní">
      {[0, 50, 100].map((p) => {
        const y = padT + innerH - (p / 100) * innerH;
        return (
          <g key={p}>
            <line className="grid-line" x1={padL} x2={W - 8} y1={y} y2={y} />
            <text x={padL - 6} y={y + 4} textAnchor="end">{p} %</text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = d.accuracy * innerH;
        const x = padL + i * step + (step - bw) / 2;
        const y = padT + innerH - h;
        const color = d.accuracy >= 0.8 ? '#2b8a3e' : d.accuracy >= 0.6 ? '#3b5bdb' : '#e8590c';
        const [, m, day] = d.day.split('-');
        const showLabel = data.length <= 14 || i % Math.ceil(data.length / 10) === 0 || i === data.length - 1;
        return (
          <g key={d.day}>
            <rect x={x} y={y} width={bw} height={Math.max(h, 2)} rx={4} fill={color}>
              <title>{`${Number(day)}. ${Number(m)}.: ${Math.round(d.accuracy * 100)} % (${d.correct}/${d.attempts})`}</title>
            </rect>
            <text x={x + bw / 2} y={y - 4} textAnchor="middle">{d.attempts}</text>
            {showLabel && <text x={x + bw / 2} y={H - 8} textAnchor="middle">{`${Number(day)}.${Number(m)}.`}</text>}
          </g>
        );
      })}
    </svg>
  );
}

/** Čiarový graf výsledkov simulácií (percentá). */
export function LineChart({ points }: { points: { label: string; value: number }[] }) {
  if (points.length < 2) return null;
  const W = 640, H = 180, padL = 46, padB = 26, padT = 14;
  const innerW = W - padL - 16, innerH = H - padB - padT;
  const xy = points.map((p, i) => [padL + (i / (points.length - 1)) * innerW, padT + innerH - (p.value / 100) * innerH] as const);
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vývoj výsledkov simulácií">
      {[0, 50, 100].map((p) => {
        const y = padT + innerH - (p / 100) * innerH;
        return (
          <g key={p}>
            <line className="grid-line" x1={padL} x2={W - 16} y1={y} y2={y} />
            <text x={padL - 6} y={y + 4} textAnchor="end">{p} %</text>
          </g>
        );
      })}
      <polyline fill="none" stroke="#3b5bdb" strokeWidth={3} points={xy.map(([x, y]) => `${x},${y}`).join(' ')} />
      {xy.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={5} fill="#fff" stroke="#3b5bdb" strokeWidth={3}>
            <title>{`${points[i].label}: ${points[i].value} %`}</title>
          </circle>
          <text x={x} y={H - 8} textAnchor="middle">{points[i].label}</text>
        </g>
      ))}
    </svg>
  );
}

/** Kruhový ukazovateľ (napr. denný cieľ). */
export function Ring({ value, label, done, color = '#fff', track = 'rgba(255,255,255,0.25)' }: { value: number; label: string; done?: boolean; color?: string; track?: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="ring" role="img" aria-label={label}>
      <svg viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} fill="none" stroke={track} strokeWidth="8" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} />
      </svg>
      <div className="ring-label" style={{ color }}>
        {done ? (
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'none' }} aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
        ) : (
          label
        )}
      </div>
    </div>
  );
}
