import { useEffect, useState } from 'react';
import type { DesignTask } from '../content';
import PasteNudge, { isBigPaste } from './PasteNudge';
import type { OnComplete } from './workspace';

const draftKey = (id: string) => `brainboost.draft.${id}`;

export default function DesignWorkspace({ task, onComplete }: { task: DesignTask; onComplete: OnComplete }) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem(draftKey(task.id)) ?? '{}'); } catch { return {}; }
  });
  const [submitted, setSubmitted] = useState(false);
  const [ticks, setTicks] = useState<boolean[]>(() => task.rubric.map(() => false));
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    localStorage.setItem(draftKey(task.id), JSON.stringify(values));
  }, [values, task.id]);

  const len = (id: string) => (values[id] ?? '').trim().length;
  const ready = task.fields.every((f) => len(f.id) >= f.minChars);

  if (!submitted) {
    return (
      <section className="design-ws">
        {task.fields.map((f) => (
          <div key={f.id} className="panel field">
            <label htmlFor={f.id}><b>{f.label}</b></label>
            <textarea
              id={f.id}
              rows={5}
              placeholder={f.placeholder}
              value={values[f.id] ?? ''}
              onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
              onPaste={(e) => isBigPaste(e.clipboardData.getData('text')) && setNudge(true)}
            />
            <span className={'counter' + (len(f.id) >= f.minChars ? ' ok' : '')}>
              {len(f.id) >= f.minChars ? '✓' : `${f.minChars - len(f.id)} more characters`}
            </span>
          </div>
        ))}
        <PasteNudge show={nudge} onClose={() => setNudge(false)} />
        <div className="quiz-actions panel">
          <span className="muted">After you submit, you will compare your design with a reference and grade yourself honestly.</span>
          <button className="btn primary" disabled={!ready} onClick={() => setSubmitted(true)}>Submit design</button>
        </div>
      </section>
    );
  }

  const ticked = ticks.filter(Boolean).length;
  const comparison = (
    <div className="design-compare">
      {task.fields.map((f) => (
        <div key={f.id} className="compare">
          <div><h4>{f.label}: yours</h4><pre className="prose">{values[f.id]}</pre></div>
          <div><h4>Reference</h4><pre className="prose ref">{task.reference[f.id]}</pre></div>
        </div>
      ))}
    </div>
  );

  return (
    <section className="design-ws">
      <p className="muted">Compare your design with the reference. Real designs differ, so the reference is one good answer, not the only one.</p>
      {comparison}
      <div className="panel rubric">
        <h3>Grade yourself honestly</h3>
        <p className="muted small">Tick only what your design really covered before you saw the reference.</p>
        {task.rubric.map((r, i) => (
          <label key={i} className={'option' + (ticks[i] ? ' on' : '')}>
            <input type="checkbox" checked={ticks[i]} onChange={() => setTicks((t) => t.map((x, j) => (j === i ? !x : x)))} />
            {r}
          </label>
        ))}
        <div className="quiz-actions">
          <span><b>{ticked}/{task.rubric.length}</b> covered</span>
          <div className="row">
            <button className="btn" onClick={() => setSubmitted(false)}>← Edit my design</button>
            <button
              className="btn primary"
              onClick={() =>
                onComplete({
                  correctness: ticked / task.rubric.length,
                  failedAttempts: 0,
                  review: (
                    <ul className="rubric-review">
                      {task.rubric.map((r, i) => <li key={i} className={ticks[i] ? 'pass' : 'fail'}>{ticks[i] ? '✓' : '✗'} {r}</li>)}
                    </ul>
                  ),
                })
              }
            >
              Finish & reflect →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
