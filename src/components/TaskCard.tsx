import { Link } from 'react-router-dom';
import { TRACKS, type Task } from '../content';
import { useProgress } from '../lib/ProgressContext';

export function DifficultyBadge({ level }: { level: Task['difficulty'] }) {
  return <span className={'badge diff-' + level.toLowerCase()}>{level}</span>;
}

export default function TaskCard({ task }: { task: Task }) {
  const { progress } = useProgress();
  const done = progress.completions[task.id];
  return (
    <Link to={`/task/${task.id}`} className={'task-card' + (done ? ' done' : '')}>
      <div className="task-card-top">
        <span className="track-tag">{TRACKS[task.track].icon} {TRACKS[task.track].name}</span>
        {done && <span className="best" title="Best score">✓ {done.bestScore}</span>}
      </div>
      <h3>{task.title}</h3>
      <div className="meta">
        <DifficultyBadge level={task.difficulty} />
        <span>~{task.minutes} min</span>
      </div>
    </Link>
  );
}
