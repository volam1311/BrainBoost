import { useState, type ReactNode } from 'react';
import { HINT_PENALTY, RETRY_PENALTY, MAX_RETRY_PENALTY, scoreLabel } from '../lib/scoring';
import { formatDuration } from './Timer';

interface Props {
  score: number;
  correctness: number;
  hintsUsed: number;
  failedAttempts: number;
  seconds: number;
  plan: string;
  takeaway: string;
  review: ReactNode;
  onSave: (reflection: string) => void;
}

const MIN_REFLECTION = 20;

export default function ReflectPanel(p: Props) {
  const [reflection, setReflection] = useState('');
  const ok = reflection.trim().length >= MIN_REFLECTION;
  return (
    <section className="reflect">
      <div className="panel score-card">
        <div className="score-ring" style={{ ['--pct' as string]: p.score }}>
          <span>{p.score}</span>
        </div>
        <div>
          <h2>{scoreLabel(p.score)}</h2>
          <ul className="breakdown">
            <li>Correct: {Math.round(p.correctness * 100)}%</li>
            {p.hintsUsed > 0 && <li>Hints: −{p.hintsUsed * HINT_PENALTY}</li>}
            {p.failedAttempts > 0 && <li>Retries: −{Math.min(MAX_RETRY_PENALTY, p.failedAttempts * RETRY_PENALTY)}</li>}
            <li>Time: {formatDuration(p.seconds)}</li>
          </ul>
        </div>
      </div>

      <div className="panel">
        <h3>Your plan at the start</h3>
        <blockquote>{p.plan}</blockquote>
        <p className="muted small">Did your first idea hold up? Spotting where it changed is the most useful part of the task.</p>
      </div>

      <div className="panel">
        <h3>Review</h3>
        {p.review}
      </div>

      <div className="panel takeaway">
        <h3>💡 Takeaway</h3>
        <p>{p.takeaway}</p>
      </div>

      <div className="panel">
        <label htmlFor="reflection"><h3>What would you do differently next time?</h3></label>
        <textarea id="reflection" rows={3} value={reflection} onChange={(e) => setReflection(e.target.value)}
          placeholder="One honest sentence is enough." />
        <div className="gate-foot">
          <span className={'counter' + (ok ? ' ok' : '')}>{ok ? '✓' : `${MIN_REFLECTION - reflection.trim().length} more characters`}</span>
          <button className="btn primary" disabled={!ok} onClick={() => p.onSave(reflection.trim())}>Save & finish</button>
        </div>
      </div>
    </section>
  );
}
