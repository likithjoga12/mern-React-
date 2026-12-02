import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorText } from '../api';

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', location: '', type: 'Full-time', salary: '', skills: '', description: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', form);
      navigate('/dashboard');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>Post a job</h1>
      <label>Job title<input required value={form.title} onChange={set('title')} /></label>
      <label>Location<input required value={form.location} onChange={set('location')} /></label>
      <label>Type
        <select value={form.type} onChange={set('type')}>
          <option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option>
        </select>
      </label>
      <label>Salary (optional)<input placeholder="₹6–8 LPA" value={form.salary} onChange={set('salary')} /></label>
      <label>Skills, separated by commas<input placeholder="React, Node.js, MongoDB" value={form.skills} onChange={set('skills')} /></label>
      <label>Description<textarea rows="7" required value={form.description} onChange={set('description')} /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn">Publish job</button>
    </form>
  );
}
