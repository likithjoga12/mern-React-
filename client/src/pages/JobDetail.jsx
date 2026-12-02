import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorText } from '../api';
import { useAuth } from '../context/AuthContext';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [message, setMessage] = useState('');
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((r) => setJob(r.data)).catch((e) => setError(errorText(e)));
  }, [id]);

  const apply = async (e) => {
    e.preventDefault();
    setError('');
    if (!resume) return setError('Choose your resume file first');
    const form = new FormData();
    form.append('resume', resume);
    form.append('coverLetter', coverLetter);
    try {
      await api.post(`/applications/job/${id}`, form);
      setApplied(true);
      setMessage('Application sent. Track it under My applications.');
    } catch (err) {
      setError(errorText(err));
    }
  };

  if (error && !job) return <p className="error">{error}</p>;
  if (!job) return <p className="muted">Loading…</p>;

  return (
    <div className="detail">
      <h1>{job.title}</h1>
      <p className="company">{job.company}</p>
      <p className="muted">
        {job.location} · {job.type}
        {job.salary ? ` · ${job.salary}` : ''}
      </p>
      <div className="chips">{job.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      <p className="desc">{job.description}</p>

      <section className="panel">
        {!user && <p>Sign in as a candidate to apply. <Link to="/login">Sign in</Link></p>}
        {user?.role === 'recruiter' && <p className="muted">Recruiter accounts can't apply to jobs.</p>}
        {user?.role === 'candidate' && !job.isOpen && <p className="muted">This job is closed.</p>}
        {user?.role === 'candidate' && job.isOpen && (
          applied ? (
            <p className="success">{message}</p>
          ) : (
            <form onSubmit={apply}>
              <h3>Apply for this job</h3>
              <label>Resume (PDF or Word, max 2 MB)
                <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResume(e.target.files[0])} />
              </label>
              <label>Cover letter (optional)
                <textarea rows="4" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
              </label>
              {error && <p className="error">{error}</p>}
              <button className="btn">Send application</button>
            </form>
          )
        )}
      </section>
    </div>
  );
}
