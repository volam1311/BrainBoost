import { useState } from 'react';
import type { Question, QuizTask } from '../content';
import { parseNumberInput } from '../lib/numbers';
import BarChart from './BarChart';
import type { OnComplete } from './workspace';

type Answer = number[] | string;

function isCorrect(q: Question, a: Answer | undefined): boolean {
  if (a === undefined) return false;
  if (q.type === 'choice') {
    const picked = [...(a as number[])].sort();
    return picked.length === q.correct.length && [...q.correct].sort().every((c, i) => c === picked[i]);
  }
  const n = parseNumberInput(a as string);
  return !isNaN(n) && n >= q.min && n <= q.max;
}

const formatRange = (q: Extract<Question, { type: 'number' }>) =>
  (q.min === q.max ? q.min.toLocaleString() : `${q.min.toLocaleString()} – ${q.max.toLocaleString()}`) + (q.unit ? ' ' + q.unit : '');

function answerText(q: Question, a: Answer | undefined): string {
  if (a === undefined || (Array.isArray(a) && a.length === 0) || a === '') return '(no answer)';
  if (q.type === 'choice') return (a as number[]).map((i) => q.options[i]).join('; ');
  return String(a) + (q.unit ? ' ' + q.unit : '');
}

export default function QuizWorkspace({ task, onComplete }: { task: QuizTask; onComplete: OnComplete }) {
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [failedChecks, setFailedChecks] = useState(0);

  const setAnswer = (i: number, a: Answer) => {
    setAnswers((prev) => ({ ...prev, [i]: a }));
    setChecked(null);
  };

  const answeredAll = task.questions.every((q, i) => {
    const a = answers[i];
    return q.type === 'choice' ? Array.isArray(a) && a.length > 0 : typeof a === 'string' && a.trim() !== '';
  });

  const check = () => {
    const res = task.questions.map((q, i) => isCorrect(q, answers[i]));
    setChecked(res);
    if (res.some((r) => !r)) setFailedChecks((n) => n + 1);
  };

  const score = checked ? checked.filter(Boolean).length : 0;

  const finish = () => {
    const res = task.questions.map((q, i) => isCorrect(q, answers[i]));
    onComplete({
      correctness: res.filter(Boolean).length / task.questions.length,
      // A retry only costs points if it ended up all correct; otherwise the wrong answers already cost points.
      failedAttempts: res.every(Boolean) ? failedChecks : 0,
      review: (
        <ol className="quiz-review">
          {task.questions.map((q, i) => (
            <li key={i} className={res[i] ? 'pass' : 'fail'}>
              <p className="q">{q.prompt}</p>
              <p><b>You:</b> {answerText(q, answers[i])} {res[i] ? '✓' : '✗'}</p>
              <p><b>Answer:</b> {q.type === 'choice' ? q.correct.map((c) => q.options[c]).join('; ') : formatRange(q)}</p>
              <p className="explain">{q.explain}</p>
            </li>
          ))}
        </ol>
      ),
    });
  };

  return (
    <section className="quiz-ws">
      {(task.material || task.chart) && (
        <div className="panel material">
          {task.material && <pre>{task.material}</pre>}
          {task.chart && <BarChart chart={task.chart} />}
        </div>
      )}
      <ol className="questions">
        {task.questions.map((q, i) => {
          const state = checked ? (checked[i] ? 'pass' : 'fail') : '';
          const multi = q.type === 'choice' && q.correct.length > 1;
          return (
            <li key={i} className={'panel question ' + state}>
              <fieldset>
                <legend>
                  {q.prompt}
                  {multi && <span className="muted small"> (select all that apply)</span>}
                </legend>
                {q.type === 'choice' ? (
                  <div className="options">
                    {q.options.map((opt, oi) => {
                      const cur = (answers[i] as number[] | undefined) ?? [];
                      const on = cur.includes(oi);
                      return (
                        <label key={oi} className={'option' + (on ? ' on' : '')}>
                          <input
                            type={multi ? 'checkbox' : 'radio'}
                            name={`q${i}`}
                            checked={on}
                            onChange={() => setAnswer(i, multi ? (on ? cur.filter((x) => x !== oi) : [...cur, oi]) : [oi])}
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="num-answer">
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label="Your answer"
                      value={(answers[i] as string | undefined) ?? ''}
                      onChange={(e) => setAnswer(i, e.target.value)}
                      placeholder="Your estimate"
                    />
                    {q.unit && <span className="unit">{q.unit}</span>}
                    {typeof answers[i] === 'string' && answers[i] !== '' && isNaN(parseNumberInput(answers[i] as string)) && (
                      <span className="warn small">Can't read that number</span>
                    )}
                  </div>
                )}
              </fieldset>
              {state && <span className="q-state">{state === 'pass' ? '✓ Correct' : '✗ Not quite'}</span>}
            </li>
          );
        })}
      </ol>
      <div className="quiz-actions panel">
        {checked ? (
          <span><b>{score}/{task.questions.length}</b> correct. {score < task.questions.length ? 'Rethink the ones marked ✗ and check again, or finish now.' : 'All correct!'}</span>
        ) : (
          <span className="muted">{answeredAll ? 'Ready when you are.' : 'Answer every question to check.'}</span>
        )}
        <div className="row">
          <button className="btn" onClick={check} disabled={!answeredAll}>Check answers</button>
          <button className="btn primary" onClick={finish} disabled={!checked}>Finish & reflect →</button>
        </div>
      </div>
    </section>
  );
}
