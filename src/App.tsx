import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import TaskList from './pages/TaskList';
import TaskPage from './pages/TaskPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="logo">
        <span aria-hidden>🧠</span> Brain<b>Boost</b>
      </Link>
      <nav>
        <NavLink to="/tasks">Tasks</NavLink>
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Header />
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/task/:id" element={<TaskPage />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </main>
      <footer className="site-footer">No account, no tracking. Just you and your brain.</footer>
    </HashRouter>
  );
}
