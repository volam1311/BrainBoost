import { Link, useNavigate } from 'react-router-dom';
import { ALL_TASKS, TRACKS, tasksByTrack, type Track } from '../content';

const STEPS = [
  { n: 1, title: 'Read the brief', text: 'A small, real-world job: build, fix, judge or design something.' },
  { n: 2, title: 'Think first', text: 'Write your own plan or prediction. The workspace stays locked until you do.' },
  { n: 3, title: 'Do the work', text: 'Hints come in three levels, and each one costs points. Struggle a little first: that is where learning happens.' },
  { n: 4, title: 'Reflect', text: 'Compare your work with a model answer and write down what you would do differently.' },
];

export default function Home() {
  const first = ALL_TASKS[0];
  const random = () => ALL_TASKS[Math.floor(Math.random() * ALL_TASKS.length)];
  const navigate = useNavigate();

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
          practical tasks (build apps in JavaScript, React and Python, train ML models from scratch, fix bugs, catch
          misleading claims, design systems) and makes you think before you get any help.
        </p>
        <div className="hero-actions">
          <Link className="btn primary" to={`/task/${first.id}`}>
            Start → <span className="muted-inline">{first.title}</span>
          </Link>
          <button className="btn" onClick={() => navigate(`/task/${random().id}`)}>🎲 Surprise me</button>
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
        <h2 className="section-title">Five tracks</h2>
        <div className="tracks">
          {(Object.keys(TRACKS) as Track[]).map((k) => {
            const tasks = tasksByTrack(k);
            return (
              <Link key={k} to={`/tasks?track=${k}`} className={`track-card track-${k}`}>
                <span className="track-icon" aria-hidden>{TRACKS[k].icon}</span>
                <h3>{TRACKS[k].name}</h3>
                <p>{TRACKS[k].blurb}</p>
                <span className="track-count">{tasks.length} tasks</span>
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
