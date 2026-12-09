import { useSearchParams } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import { ALL_TASKS, TRACKS, type Track } from '../content';

export default function TaskList() {
  const [params, setParams] = useSearchParams();
  const track = params.get('track') as Track | null;
  const active = track && track in TRACKS ? track : null;
  const tasks = active ? ALL_TASKS.filter((t) => t.track === active) : ALL_TASKS;

  return (
    <div>
      <h1>Tasks</h1>
      <div className="filters" role="group" aria-label="Filter by track">
        <button className={!active ? 'chip on' : 'chip'} onClick={() => setParams({})}>All</button>
        {(Object.keys(TRACKS) as Track[]).map((k) => (
          <button key={k} className={active === k ? 'chip on' : 'chip'} onClick={() => setParams({ track: k })}>
            {TRACKS[k].icon} {TRACKS[k].name}
          </button>
        ))}
      </div>
      {active && <p className="muted">{TRACKS[active].blurb}</p>}
      <div className="task-grid">
        {tasks.map((t) => <TaskCard key={t.id} task={t} />)}
      </div>
    </div>
  );
}
