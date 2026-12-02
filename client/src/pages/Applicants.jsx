import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorText } from '../api';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['applied', 'shortlisted', 'rejected', 'hired'];

export default function Applicants() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/applications/job/${id}`).then((r) => setData(r.data)).catch((e) => setError(errorText(e)));
  }, [id]);

  const setStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setData((d) => ({ ...d, applications: d.applications.map((a) => (a._id === appId ? { ...a, status } : a)) }));
    } catch (err) {
      setError(errorText(err));
    }
  };

  if (error && !data) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  return (
    <>
      <Link to="/dashboard" className="muted">← Back to your jobs</Link>
      <h1>{data.job.title}</h1>
      {error && <p className="error">{error}</p>}
      {data.applications.length === 0 ? (
        <p className="muted">No applications yet.</p>
      ) : (
        <div className="rows">
          {data.applications.map((a) => (
            <div className="row" key={a._id}>
              <div>
                <h3>{a.candidate.name}</h3>
                <p className="muted">{a.candidate.email}</p>
                {a.coverLetter && <p className="cover">{a.coverLetter}</p>}
                <a href={a.resume} target="_blank" rel="noreferrer">View resume</a>
              </div>
              <div className="actions">
                <StatusBadge status={a.status} />
                <select value={a.status} onChange={(e) => setStatus(a._id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
