import { Link } from 'react-router-dom';
import { techLabel, TRACKS, type Task } from '../content';

export function DifficultyBadge({ level }: { level: Task['difficulty'] }) {
  return <span className={'badge diff-' + level.toLowerCase()}>{level}</span>;
}

export default function TaskCard({ task }: { task: Task }) {
  return (
    <Link to={`/task/${task.id}`} className="task-card">
      <div className="task-card-top">
        <span className="track-tag">{TRACKS[task.track].icon} {TRACKS[task.track].name}</span>
      </div>
      <h3>{task.title}</h3>
      <div className="meta">
        <DifficultyBadge level={task.difficulty} />
        {techLabel(task) && <span className="tech">{techLabel(task)}</span>}
        <span>~{task.minutes} min</span>
      </div>
    </Link>
  );
}
