import type { QuizTask } from '../content';

/** A deliberately "misleading" bar chart: bars start at axisMin, the way the original chart was drawn. */
export default function BarChart({ chart }: { chart: NonNullable<QuizTask['chart']> }) {
  const W = 360, H = 220, pad = 40;
  const max = Math.max(...chart.bars.map((b) => b.value));
  const top = Math.ceil(max * 10) / 10 + 0.1;
  const y = (v: number) => H - pad - ((v - chart.axisMin) / (top - chart.axisMin)) * (H - pad * 1.6);
  const bw = 80;
  const ticks = [chart.axisMin, (chart.axisMin + top) / 2, top];
  return (
    <figure className="chart">
      <figcaption>{chart.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={chart.bars.map((b) => `${b.label}: ${b.value}`).join(', ')}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad} x2={W - 10} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad - 6} y={y(t) + 4} textAnchor="end" className="tick">{t.toFixed(1)}</text>
          </g>
        ))}
        {chart.bars.map((b, i) => {
          const x = pad + 40 + i * (bw + 60);
          return (
            <g key={b.label}>
              <rect x={x} y={y(b.value)} width={bw} height={H - pad - y(b.value)} rx={4} className={'bar bar-' + i} />
              <text x={x + bw / 2} y={y(b.value) - 6} textAnchor="middle" className="val">{b.value}</text>
              <text x={x + bw / 2} y={H - pad + 18} textAnchor="middle" className="tick">{b.label}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
