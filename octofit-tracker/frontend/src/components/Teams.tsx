import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; mascot?: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="route-view">
      <h2 className="route-title">Teams</h2>
      {loading && <p className="state-message state-loading" role="status">Loading teams...</p>}
      {error && <p className="state-message state-error" role="alert">{error}</p>}
      {!loading && !error && teams.length === 0 && <p className="state-message state-empty">No teams found.</p>}
      {!loading && !error && teams.length > 0 && (
        <ul className="list-group data-list">
          {teams.map((team, index) => (
            <li className="list-group-item data-row" key={index}>
              {team.name}{team.members?.length ? ` - ${team.members.join(', ')}` : ''}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
