import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes?: number; points?: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="route-view">
      <h2 className="route-title">Activities</h2>
      {loading && <p className="state-message state-loading" role="status">Loading activities...</p>}
      {error && <p className="state-message state-error" role="alert">{error}</p>}
      {!loading && !error && activities.length === 0 && <p className="state-message state-empty">No activities found.</p>}
      {!loading && !error && activities.length > 0 && (
        <ul className="list-group data-list">
          {activities.map((activity, index) => (
            <li className="list-group-item data-row" key={index}>
              {activity.type}{activity.minutes ? ` - ${activity.minutes} minutes` : ''}{activity.points ? ` - ${activity.points} points` : ''}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
