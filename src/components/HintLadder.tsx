import { HINT_PENALTY } from '../lib/scoring';

const LEVELS = ['Nudge', 'Direction', 'Near-solution'];

interface Props {
  hints: [string, string, string];
  used: number;
  onUse: () => void;
}

export default function HintLadder({ hints, used, onUse }: Props) {
  return (
    <aside className="hints panel" aria-label="Hints">
      <h3>Hints <span className="muted small">−{HINT_PENALTY} points each</span></h3>
      <ol>
        {hints.slice(0, used).map((h, i) => (
          <li key={i} className="hint">
            <span className="hint-level">{LEVELS[i]}</span>
            <p>{h}</p>
          </li>
        ))}
      </ol>
      {used < hints.length ? (
        <button
          className="btn small"
          onClick={() => {
            if (used > 0 || window.confirm('Have you been stuck for at least a few minutes? A hint costs points.')) onUse();
          }}
        >
          Show hint {used + 1}: {LEVELS[used]}
        </button>
      ) : (
        <p className="muted small">That's every hint. You can do this.</p>
      )}
    </aside>
  );
}
