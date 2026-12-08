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
    <section>
      <h2 className="h4">Activities</h2>
      {loading && <p role="status">Loading activities...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && activities.length === 0 && <p>No activities found.</p>}
      {!loading && !error && activities.length > 0 && (
        <ul className="list-group">
          {activities.map((activity, index) => (
            <li className="list-group-item" key={index}>
              {activity.type}{activity.minutes ? ` - ${activity.minutes} minutes` : ''}{activity.points ? ` - ${activity.points} points` : ''}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
