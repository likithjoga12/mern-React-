import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import StatusBadge from '../components/StatusBadge';

export default function MyApplications() {
  const [apps, setApps] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/applications/mine').then((r) => setApps(r.data)).catch((e) => setError(errorText(e)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!apps) return <p className="muted">Loading…</p>;

  return (
    <>
      <h1>My applications</h1>
      {apps.length === 0 ? (
        <p className="muted">You haven't applied yet. <Link to="/">Browse jobs</Link></p>
      ) : (
        <div className="rows">
          {apps.map((a) => (
            <div className="row" key={a._id}>
              <div>
                {a.job ? (
                  <Link to={`/jobs/${a.job._id}`}><h3>{a.job.title}</h3></Link>
                ) : (
                  <h3>Job removed</h3>
                )}
                <p className="muted">{a.job?.company} · applied {new Date(a.createdAt).toLocaleDateString()}</p>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
