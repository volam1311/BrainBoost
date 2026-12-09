import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ProgressProvider, useProgress } from './lib/ProgressContext';
import { currentStreak } from './lib/progress';
import Home from './pages/Home';
import TaskList from './pages/TaskList';
import TaskPage from './pages/TaskPage';
import ProgressPage from './pages/Progress';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Header() {
  const { progress } = useProgress();
  const streak = currentStreak(progress);
  return (
    <header className="site-header">
      <Link to="/" className="logo">
        <span aria-hidden>🧠</span> Brain<b>Boost</b>
      </Link>
      <nav>
        <NavLink to="/tasks">Tasks</NavLink>
        <NavLink to="/progress">Progress</NavLink>
        <span className={'streak' + (streak > 0 ? ' on' : '')} title="Days in a row with a finished task">
          🔥 {streak}
        </span>
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <ScrollToTop />
        <Header />
        <main className="page">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tasks" element={<TaskList />} />
            <Route path="/task/:id" element={<TaskPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
          </Routes>
        </main>
        <footer className="site-footer">
          No account, no tracking. Your progress is saved only in this browser.
        </footer>
      </HashRouter>
    </ProgressProvider>
  );
}
