import { useSearchParams } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import { ALL_TASKS, techLabel, TRACKS, type Track } from '../content';

const LANGS = ['JavaScript', 'React', 'Python'] as const;
const langOf = (label: string | null) => (label === 'HTML · CSS · JS' ? 'JavaScript' : label);

export default function TaskList() {
  const [params, setParams] = useSearchParams();
  const trackParam = params.get('track') as Track | null;
  const track = trackParam && trackParam in TRACKS ? trackParam : null;
  const langParam = params.get('lang');
  const lang = LANGS.find((l) => l === langParam) ?? null;

  const set = (key: 'track' | 'lang', value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const tasks = ALL_TASKS.filter((t) => (!track || t.track === track) && (!lang || langOf(techLabel(t)) === lang));

  return (
    <div>
      <h1>Tasks</h1>
      <div className="filters" role="group" aria-label="Filter by track">
        <button className={!track ? 'chip on' : 'chip'} onClick={() => set('track', null)}>All tracks</button>
        {(Object.keys(TRACKS) as Track[]).map((k) => (
          <button key={k} className={track === k ? 'chip on' : 'chip'} onClick={() => set('track', k)}>
            {TRACKS[k].icon} {TRACKS[k].name}
          </button>
        ))}
      </div>
      <div className="filters" role="group" aria-label="Filter by language">
        <button className={!lang ? 'chip small-chip on' : 'chip small-chip'} onClick={() => set('lang', null)}>Any language</button>
        {LANGS.map((l) => (
          <button key={l} className={lang === l ? 'chip small-chip on' : 'chip small-chip'} onClick={() => set('lang', l)}>{l}</button>
        ))}
      </div>
      {track && <p className="muted">{TRACKS[track].blurb}</p>}
      {tasks.length === 0 && <p className="muted">No tasks match both filters.</p>}
      <div className="task-grid">
        {tasks.map((t) => <TaskCard key={t.id} task={t} />)}
      </div>
    </div>
  );
}
