import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ALL_TASKS, TRACKS, tasksByTrack, type Track } from '../content';
import { useProgress } from '../lib/ProgressContext';
import { currentStreak, dayKey, emptyProgress, exportProgress, importProgress } from '../lib/progress';

const WEEKS = 12;

function ActivityGrid({ days }: { days: Set<string> }) {
  const today = new Date();
  // Columns are weeks (Sunday first); the last column is the current week.
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() - (WEEKS - 1) * 7);
  const cells: { key: string; on: boolean; future: boolean }[] = [];
  for (let i = 0; i < WEEKS * 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    cells.push({ key: dayKey(d), on: days.has(dayKey(d)), future: d > today });
  }
  return (
    <div className="activity" aria-label={`Active days in the last ${WEEKS} weeks`}>
      {cells.map((c) => <span key={c.key} title={c.key} className={'cell' + (c.on ? ' on' : '') + (c.future ? ' future' : '')} />)}
    </div>
  );
}

export default function ProgressPage() {
  const { progress, setProgress } = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const done = Object.entries(progress.completions);
  const avg = done.length ? Math.round(done.reduce((s, [, c]) => s + c.bestScore, 0) / done.length) : 0;

  const download = () => {
    const blob = new Blob([exportProgress(progress)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `brainboost-progress-${dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const upload = async (file: File) => {
    try {
      const p = importProgress(await file.text());
      setProgress(() => p);
      alert('Progress imported.');
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <div className="progress-page">
      <h1>Your progress</h1>
      <div className="stats">
        <div className="panel stat"><span className="big">🔥 {currentStreak(progress)}</span><span>day streak</span></div>
        <div className="panel stat"><span className="big">{done.length}/{ALL_TASKS.length}</span><span>tasks done</span></div>
        <div className="panel stat"><span className="big">{avg}</span><span>average best score</span></div>
      </div>

      <section className="panel">
        <h3>Activity: last {WEEKS} weeks</h3>
        <ActivityGrid days={new Set(progress.activeDays)} />
      </section>

      <section className="panel">
        <h3>By track</h3>
        {(Object.keys(TRACKS) as Track[]).map((k) => {
          const tasks = tasksByTrack(k);
          const n = tasks.filter((t) => progress.completions[t.id]).length;
          return (
            <div key={k} className="track-row">
              <span>{TRACKS[k].icon} {TRACKS[k].name}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(n / tasks.length) * 100}%` }} /></div>
              <span className="muted">{n}/{tasks.length}</span>
            </div>
          );
        })}
      </section>

      <section className="panel">
        <h3>Finished tasks</h3>
        {done.length === 0 ? (
          <p className="muted">Nothing yet. <Link to="/tasks">Pick your first task →</Link></p>
        ) : (
          <table className="done-table">
            <thead><tr><th>Task</th><th>Best</th><th>Tries</th><th>Last reflection</th></tr></thead>
            <tbody>
              {ALL_TASKS.filter((t) => progress.completions[t.id]).map((t) => {
                const c = progress.completions[t.id];
                return (
                  <tr key={t.id}>
                    <td><Link to={`/task/${t.id}`}>{t.title}</Link></td>
                    <td>{c.bestScore}</td>
                    <td>{c.attempts}</td>
                    <td className="muted">{c.reflection}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <section className="panel">
        <h3>Your data</h3>
        <p className="muted small">Progress lives only in this browser. Export it to keep a backup or move it to another device.</p>
        <div className="row">
          <button className="btn" onClick={download}>Export progress</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Import progress</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button className="btn ghost danger" onClick={() => {
            if (window.confirm('Delete all progress in this browser? This cannot be undone.')) setProgress(() => emptyProgress());
          }}>Reset progress</button>
        </div>
      </section>
    </div>
  );
}
