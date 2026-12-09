import { Link } from 'react-router-dom';
import { ALL_TASKS, TRACKS, tasksByTrack, type Track } from '../content';
import { useProgress } from '../lib/ProgressContext';

const STEPS = [
  { n: 1, title: 'Read the brief', text: 'A small, real-world job: build, fix, judge or design something.' },
  { n: 2, title: 'Think first', text: 'Write your own plan or prediction. The workspace stays locked until you do.' },
  { n: 3, title: 'Do the work', text: 'Hints come in three levels, and each one costs points. Struggle a little first: that is where learning happens.' },
  { n: 4, title: 'Reflect', text: 'Compare your work with a model answer and write down what you would do differently.' },
];

export default function Home() {
  const { progress } = useProgress();
  const next = ALL_TASKS.find((t) => !progress.completions[t.id]) ?? ALL_TASKS[0];
  const doneCount = Object.keys(progress.completions).length;

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">A gym for the thinking you used to do yourself</p>
        <h1>
          Your brain,<br />
          <em>not the bot's.</em>
        </h1>
        <p className="lead">
          AI can answer almost anything, but if it does all your thinking, your own skills fade. BrainBoost gives you
          practical tasks (build an app, fix a bug, catch a misleading claim, design a system) and makes you think
          before you get any help.
        </p>
        <div className="hero-actions">
          <Link className="btn primary" to={`/task/${next.id}`}>
            {doneCount === 0 ? 'Start your first task' : 'Next task'} → <span className="muted-inline">{next.title}</span>
          </Link>
          <Link className="btn" to="/tasks">Browse all {ALL_TASKS.length} tasks</Link>
        </div>
      </section>

      <section>
        <h2 className="section-title">How every task works</h2>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="section-title">Four tracks</h2>
        <div className="tracks">
          {(Object.keys(TRACKS) as Track[]).map((k) => {
            const tasks = tasksByTrack(k);
            const done = tasks.filter((t) => progress.completions[t.id]).length;
            return (
              <Link key={k} to={`/tasks?track=${k}`} className={`track-card track-${k}`}>
                <span className="track-icon" aria-hidden>{TRACKS[k].icon}</span>
                <h3>{TRACKS[k].name}</h3>
                <p>{TRACKS[k].blurb}</p>
                <span className="track-count">{done}/{tasks.length} done</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rules">
        <h2 className="section-title">House rules</h2>
        <ul>
          <li><b>No pasting into a chatbot.</b> Nobody can stop you, but you would only be cheating your own brain.</li>
          <li><b>Pen and paper are allowed</b> and encouraged.</li>
          <li><b>Being stuck is the workout.</b> Give it five honest minutes before opening a hint.</li>
        </ul>
      </section>
    </div>
  );
}
