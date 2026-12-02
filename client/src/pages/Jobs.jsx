import { useEffect, useState } from 'react';
import api, { errorText } from '../api';
import JobCard from '../components/JobCard';

export default function Jobs() {
  const [filters, setFilters] = useState({ q: '', location: '', type: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ jobs: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get('/jobs', { params: { ...filters, page } })
        .then((res) => {
          setData(res.data);
          setError('');
        })
        .catch((e) => setError(errorText(e)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page]);

  const change = (e) => {
    setPage(1);
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <>
      <h1>Find your next role</h1>
      <div className="filters">
        <input name="q" placeholder="Job title, company, or skill" value={filters.q} onChange={change} />
        <input name="location" placeholder="Location" value={filters.location} onChange={change} />
        <select name="type" value={filters.type} onChange={change}>
          <option value="">All types</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Internship</option>
          <option>Contract</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading jobs…</p>
      ) : data.jobs.length === 0 ? (
        <p className="muted">No jobs match those filters. Try a broader search.</p>
      ) : (
        <>
          <p className="muted">{data.total} open {data.total === 1 ? 'job' : 'jobs'}</p>
          <div className="grid">{data.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span className="muted">Page {data.page} of {data.pages}</span>
              <button className="btn ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
