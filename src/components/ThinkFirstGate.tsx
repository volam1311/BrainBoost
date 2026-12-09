import { useState } from 'react';
import PasteNudge, { isBigPaste } from './PasteNudge';

export const MIN_PLAN_CHARS = 50;

interface Props {
  prompt: string;
  onUnlock: (plan: string, pasted: boolean) => void;
}

export default function ThinkFirstGate({ prompt, onUnlock }: Props) {
  const [plan, setPlan] = useState('');
  const [pasted, setPasted] = useState(false);
  const [nudge, setNudge] = useState(false);
  const len = plan.trim().length;
  const ready = len >= MIN_PLAN_CHARS;

  return (
    <section className="gate panel">
      <div className="gate-head">
        <span className="lock" aria-hidden>🔒</span>
        <div>
          <h2>Think first</h2>
          <p className="muted">The workspace unlocks after you write down your own thinking. Rough notes are fine.</p>
        </div>
      </div>
      <label className="gate-prompt" htmlFor="plan">{prompt}</label>
      <textarea
        id="plan"
        rows={6}
        value={plan}
        placeholder="Write your plan, prediction or first idea here…"
        onChange={(e) => setPlan(e.target.value)}
        onPaste={(e) => {
          if (isBigPaste(e.clipboardData.getData('text'))) {
            setPasted(true);
            setNudge(true);
          }
        }}
      />
      <PasteNudge show={nudge} onClose={() => setNudge(false)} />
      <div className="gate-foot">
        <span className={'counter' + (ready ? ' ok' : '')}>
          {ready ? '✓ Enough to start' : `${MIN_PLAN_CHARS - len} more characters`}
        </span>
        <button className="btn primary" disabled={!ready} onClick={() => onUnlock(plan.trim(), pasted)}>
          Unlock workspace
        </button>
      </div>
    </section>
  );
}
