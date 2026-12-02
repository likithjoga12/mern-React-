import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/jobs/mine').then((r) => setJobs(r.data)).catch((e) => setError(errorText(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggle = async (job) => {
    await api.put(`/jobs/${job._id}`, { isOpen: !job.isOpen });
    load();
  };
  const remove = async (job) => {
    if (!window.confirm(`Delete "${job.title}" and its applications?`)) return;
    await api.delete(`/jobs/${job._id}`);
    load();
  };

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <>
      <h1>Your jobs</h1>
      {error && <p className="error">{error}</p>}
      {jobs.length === 0 ? (
        <p className="muted">You haven't posted anything yet. <Link to="/post-job">Post your first job</Link></p>
      ) : (
        <div className="rows">
          {jobs.map((j) => (
            <div className="row" key={j._id}>
              <div>
                <h3>{j.title}</h3>
                <p className="muted">{j.location} · {j.type} · {j.isOpen ? 'Open' : 'Closed'}</p>
              </div>
              <div className="actions">
                <Link className="btn" to={`/dashboard/jobs/${j._id}/applicants`}>{j.applicantCount} applicants</Link>
                <button className="btn ghost" onClick={() => toggle(j)}>{j.isOpen ? 'Close' : 'Reopen'}</button>
                <button className="btn danger" onClick={() => remove(j)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
