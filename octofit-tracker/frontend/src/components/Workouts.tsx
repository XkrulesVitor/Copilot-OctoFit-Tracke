import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = { title: string; reason?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: WorkoutSuggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="route-view">
      <h2 className="route-title">Workout suggestions</h2>
      {loading && <p className="state-message state-loading" role="status">Loading workout suggestions...</p>}
      {error && <p className="state-message state-error" role="alert">{error}</p>}
      {!loading && !error && suggestions.length === 0 && <p className="state-message state-empty">No workout suggestions found.</p>}
      {!loading && !error && suggestions.length > 0 && (
        <ul className="list-group data-list">
          {suggestions.map((suggestion, index) => (
            <li className="list-group-item data-row" key={index}>
              <strong>{suggestion.title}</strong>{suggestion.reason ? ` - ${suggestion.reason}` : ''}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
