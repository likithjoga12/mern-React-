import { Link } from 'react-router-dom';

export default function JobCard({ job }) {
  return (
    <Link to={`/jobs/${job._id}`} className="card job">
      <h3>{job.title}</h3>
      <p className="company">{job.company}</p>
      <p className="muted">
        {job.location} · {job.type}
        {job.salary ? ` · ${job.salary}` : ''}
      </p>
      <div className="chips">
        {job.skills?.slice(0, 4).map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
      </div>
    </Link>
  );
}
