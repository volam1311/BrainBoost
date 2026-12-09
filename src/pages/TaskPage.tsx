import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DesignWorkspace from '../components/DesignWorkspace';
import HintLadder from '../components/HintLadder';
import QuizWorkspace from '../components/QuizWorkspace';
import ReflectPanel from '../components/ReflectPanel';
import { DifficultyBadge } from '../components/TaskCard';
import ThinkFirstGate from '../components/ThinkFirstGate';
import Timer from '../components/Timer';
import type { WorkResult } from '../components/workspace';
import { ALL_TASKS, getTask, TRACKS, type Task } from '../content';
import { useProgress } from '../lib/ProgressContext';
import { recordCompletion } from '../lib/progress';
import { computeScore, scoreLabel } from '../lib/scoring';

// The code editor is large, so it is only downloaded for code tasks.
const CodeWorkspace = lazy(() => import('../components/CodeWorkspace'));

type Phase = 'think' | 'work' | 'reflect' | 'done';

export default function TaskPage() {
  const { id = '' } = useParams();
  const task = getTask(id);
  if (!task) return <p>Task not found. <Link to="/tasks">See all tasks</Link></p>;
  // A key makes each task start with fresh state.
  return <TaskRun key={task.id} task={task} />;
}

function TaskRun({ task }: { task: Task }) {
  const { progress, setProgress } = useProgress();
  const previous = progress.completions[task.id];
  const [phase, setPhase] = useState<Phase>('think');
  const [plan, setPlan] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [result, setResult] = useState<WorkResult | null>(null);

  const seconds = stoppedAt ? Math.round((stoppedAt - startedAt) / 1000) : 0;
  const score = result ? computeScore(result.correctness, hintsUsed, result.failedAttempts) : 0;
  const idx = ALL_TASKS.findIndex((t) => t.id === task.id);
  const next = [...ALL_TASKS.slice(idx + 1), ...ALL_TASKS.slice(0, idx)].find((t) => !progress.completions[t.id]) ?? ALL_TASKS[(idx + 1) % ALL_TASKS.length];

  const complete = (r: WorkResult) => {
    setResult(r);
    setStoppedAt(Date.now());
    setPhase('reflect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const giveUp = () => {
    if (task.kind !== 'code') return;
    if (!window.confirm('Show the model solution? This attempt will score 0, but you can try again later.')) return;
    complete({
      correctness: 0,
      failedAttempts: 0,
      review: <pre className="code">{task.solution.js}</pre>,
    });
  };

  const save = (reflection: string) => {
    setProgress((p) => recordCompletion(p, task.id, { score, seconds, hintsUsed, plan, reflection }));
    setPhase('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article className={`task-page kind-${task.kind}`}>
      <header className="task-head">
        <Link to={`/tasks?track=${task.track}`} className="crumb">{TRACKS[task.track].icon} {TRACKS[task.track].name}</Link>
        <h1>{task.title}</h1>
        <div className="meta">
          <DifficultyBadge level={task.difficulty} />
          <span>~{task.minutes} min</span>
          {previous && <span className="muted">Best so far: {previous.bestScore}</span>}
          {phase !== 'think' && <Timer startedAt={startedAt} stoppedAt={stoppedAt} />}
        </div>
        <ol className="phase-bar" aria-label="Progress through this task">
          {(['think', 'work', 'reflect'] as const).map((p, i) => {
            const order = ['think', 'work', 'reflect', 'done'];
            const state = order.indexOf(phase) > i ? 'done' : phase === p ? 'on' : '';
            return <li key={p} className={state}>{['Think', 'Work', 'Reflect'][i]}</li>;
          })}
        </ol>
      </header>

      {phase !== 'done' && (
        <section className="brief panel">
          {task.brief.map((para, i) => <p key={i} dangerouslySetInnerHTML={{ __html: para }} />)}
        </section>
      )}

      {phase === 'think' && (
        <ThinkFirstGate
          prompt={task.thinkPrompt}
          onUnlock={(text) => {
            setPlan(text);
            setStartedAt(Date.now());
            setPhase('work');
          }}
        />
      )}

      {phase === 'work' && (
        <div className="work-layout">
          <div className="work-main">
            <details className="plan-recall">
              <summary>Your plan</summary>
              <p>{plan}</p>
            </details>
            {task.kind === 'code' && (
              <Suspense fallback={<div className="panel muted">Loading the editor…</div>}>
                <CodeWorkspace task={task} onComplete={complete} />
              </Suspense>
            )}
            {task.kind === 'quiz' && <QuizWorkspace task={task} onComplete={complete} />}
            {task.kind === 'design' && <DesignWorkspace task={task} onComplete={complete} />}
          </div>
          <div className="work-side">
            <HintLadder hints={task.hints} used={hintsUsed} onUse={() => setHintsUsed((n) => n + 1)} />
            {task.kind === 'code' && (
              <button className="btn ghost small give-up" onClick={giveUp}>I give up, show the solution</button>
            )}
          </div>
        </div>
      )}

      {phase === 'reflect' && result && (
        <ReflectPanel
          score={score}
          correctness={result.correctness}
          hintsUsed={hintsUsed}
          failedAttempts={result.failedAttempts}
          seconds={seconds}
          plan={plan}
          takeaway={task.takeaway}
          review={result.review}
          onSave={save}
        />
      )}

      {phase === 'done' && (
        <section className="panel done-card">
          <h2>Saved. {scoreLabel(score)}</h2>
          <p>You scored <b>{score}</b>{previous && score > previous.bestScore ? ', a new personal best!' : '.'} Thinking it through yourself is a win, whatever the score.</p>
          <div className="row">
            <Link className="btn primary" to={`/task/${next.id}`}>Next: {next.title} →</Link>
            <button className="btn" onClick={() => window.location.reload()}>Try this one again</button>
            <Link className="btn ghost" to="/progress">See my progress</Link>
          </div>
        </section>
      )}
    </article>
  );
}
