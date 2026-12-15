import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Activities from './components/Activities.js';
import Teams from './components/Teams.js';
import Leaderboard from './components/Leaderboard.js';
import Workouts from './components/Workouts.js';

export default function App() {
  return (
    <div className="container app-shell">
      <header className="app-header">
        <Link className="brand-lockup" to="/activities" aria-label="OctoFit Tracker home">
          <img className="brand-mark" src="/favicon.svg" alt="" aria-hidden="true" />
          <span className="brand-copy">
            <span className="brand-kicker">Move together</span>
            <span className="brand-title">OctoFit Tracker</span>
            <span className="brand-subtitle">A little progress adds up.</span>
          </span>
        </Link>
        <nav aria-label="OctoFit sections" className="app-nav">
          <NavLink className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`} to="/activities">Activities</NavLink>
          <NavLink className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`} to="/teams">Teams</NavLink>
          <NavLink className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`} to="/leaderboard">Leaderboard</NavLink>
          <NavLink className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`} to="/workouts">Workouts</NavLink>
        </nav>
      </header>
      <main className="dashboard-panel">
        <Routes>
          <Route path="/" element={<Navigate to="/activities" replace />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/workouts" element={<Workouts />} />
        </Routes>
      </main>
      <footer className="app-footer">Show up. Cheer each other on. Keep going.</footer>
    </div>
  );
}
