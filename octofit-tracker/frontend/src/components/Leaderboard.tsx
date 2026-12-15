import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="route-view">
      <h2 className="route-title">Leaderboard</h2>
      {loading && <p className="state-message state-loading" role="status">Loading leaderboard...</p>}
      {error && <p className="state-message state-error" role="alert">{error}</p>}
      {!loading && !error && leaderboard.length === 0 && <p className="state-message state-empty">No leaderboard rankings found.</p>}
      {!loading && !error && leaderboard.length > 0 && (
        <ol className="list-group list-group-numbered data-list">
          {leaderboard.map((entry) => (
            <li className="list-group-item data-row" key={entry.teamName}>
              {entry.teamName}: {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
